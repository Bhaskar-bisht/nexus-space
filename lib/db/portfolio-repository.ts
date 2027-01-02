import { defaultPortfolioData } from "@/lib/default-data";
import type { PortfolioData } from "@/lib/types";
import { getMongoDb } from "./mongodb";

const COLLECTION_NAME = "portfolio_state";
const DOCUMENT_ID = "primary";

interface PortfolioDocument extends PortfolioData {
  _id: string;
  updatedAt: string;
}

export function normalizePortfolioData(
  parsed: Partial<PortfolioData> | null | undefined
): PortfolioData {
  if (!parsed) return defaultPortfolioData;

  return {
    settings: {
      ...defaultPortfolioData.settings,
      ...(parsed.settings ?? {}),
      spaceFx: {
        ...defaultPortfolioData.settings.spaceFx,
        ...(parsed.settings?.spaceFx ?? {}),
      },
    },
    profile: {
      ...defaultPortfolioData.profile,
      ...(parsed.profile ?? {}),
      socials: {
        ...defaultPortfolioData.profile.socials,
        ...(parsed.profile?.socials ?? {}),
      },
      capabilities:
        parsed.profile?.capabilities ?? defaultPortfolioData.profile.capabilities,
      mascotMessages:
        parsed.profile?.mascotMessages ??
        defaultPortfolioData.profile.mascotMessages,
    },
    projects: parsed.projects ?? defaultPortfolioData.projects,
    experiences: parsed.experiences ?? defaultPortfolioData.experiences,
    education: parsed.education ?? defaultPortfolioData.education,
    skills: parsed.skills ?? defaultPortfolioData.skills,
    messages: parsed.messages ?? defaultPortfolioData.messages,
    media: parsed.media ?? defaultPortfolioData.media,
  };
}

export async function readPortfolioFromDb(
  seedFallback?: PortfolioData
): Promise<PortfolioData> {
  const db = await getMongoDb();
  const collection = db.collection<PortfolioDocument>(COLLECTION_NAME);

  const existing = await collection.findOne({ _id: DOCUMENT_ID });
  if (existing) {
    return normalizePortfolioData(existing);
  }

  // First-time auto-seed into MongoDB
  const initial = normalizePortfolioData(seedFallback ?? defaultPortfolioData);
  await collection.updateOne(
    { _id: DOCUMENT_ID },
    {
      $set: {
        ...initial,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  return initial;
}

export async function writePortfolioToDb(
  data: PortfolioData
): Promise<PortfolioData> {
  const db = await getMongoDb();
  const collection = db.collection<PortfolioDocument>(COLLECTION_NAME);
  const normalized = normalizePortfolioData(data);

  await collection.updateOne(
    { _id: DOCUMENT_ID },
    {
      $set: {
        ...normalized,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  return normalized;
}
