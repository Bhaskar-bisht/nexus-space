import dns from "dns";
import { MongoClient, type Db } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

/**
 * Resolves a mongodb+srv:// URI to a direct mongodb:// shard URI via DNS-over-HTTPS (port 443)
 * when local/ISP DNS refuses UDP SRV queries (querySrv ECONNREFUSED on Windows).
 */
async function resolveSrvViaDoh(srvUri: string): Promise<string | null> {
  try {
    const match = srvUri.match(/^mongodb\+srv:\/\/(?:([^@]+)@)?([^/?]+)(\/[^?]*)?(\?.*)?$/);
    if (!match) return null;
    const [, auth, host, pathPart = "/", queryPart = ""] = match;

    const [srvRes, txtRes] = await Promise.all([
      fetch(`https://dns.google/resolve?name=_mongodb._tcp.${host}&type=SRV`),
      fetch(`https://dns.google/resolve?name=${host}&type=TXT`),
    ]);
    if (!srvRes.ok) return null;

    const srvJson = (await srvRes.json()) as { Answer?: { data: string }[] };
    const hosts = (srvJson.Answer ?? [])
      .map((a) => {
        const parts = a.data.trim().split(/\s+/);
        const port = parts[2] || "27017";
        const target = (parts[3] || "").replace(/\.$/, "");
        return target ? `${target}:${port}` : "";
      })
      .filter(Boolean);

    if (hosts.length === 0) return null;

    let txtParams = "";
    if (txtRes.ok) {
      const txtJson = (await txtRes.json()) as { Answer?: { data: string }[] };
      txtParams = (txtJson.Answer ?? [])
        .map((a) => a.data.replace(/^"|"$/g, ""))
        .join("&");
    }

    const params = new URLSearchParams(queryPart.replace(/^\?/, ""));
    if (!params.has("tls") && !params.has("ssl")) {
      params.set("tls", "true");
    }
    if (txtParams) {
      new URLSearchParams(txtParams).forEach((v, k) => {
        if (!params.has(k)) params.set(k, v);
      });
    }

    const authPrefix = auth ? `${auth}@` : "";
    const qs = params.toString();
    return `mongodb://${authPrefix}${hosts.join(",")}${pathPart}${qs ? `?${qs}` : ""}`;
  } catch {
    return null;
  }
}

async function connectWithFallback(uri: string): Promise<MongoClient> {
  if (uri.startsWith("mongodb+srv://")) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // Ignore if environment disallows custom DNS servers
    }
  }

  try {
    const client = new MongoClient(uri);
    return await client.connect();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (uri.startsWith("mongodb+srv://") && (msg.includes("querySrv") || msg.includes("ECONNREFUSED"))) {
      const directUri = await resolveSrvViaDoh(uri);
      if (directUri) {
        const fallbackClient = new MongoClient(directUri);
        return await fallbackClient.connect();
      }
    }
    throw err;
  }
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set.");
  }

  if (!global._mongoClientPromise) {
    global._mongoClientPromise = connectWithFallback(uri).catch((err) => {
      // Reset cached promise on failure so next request can retry cleanly
      global._mongoClientPromise = undefined;
      throw err;
    });
  }
  return global._mongoClientPromise;
}

export async function getMongoDb(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB?.trim() || "nexus_space";
  return client.db(dbName);
}
