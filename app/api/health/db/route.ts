import { NextResponse } from "next/server";
import { getMongoDb, isMongoConfigured } from "@/lib/db/mongodb";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: true,
        connected: false,
        mode: "local-json-fallback",
        message:
          "MONGODB_URI is not set. Currently using local data/portfolio.json fallback.",
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const startedAt = Date.now();
  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
    const pingMs = Date.now() - startedAt;

    return NextResponse.json(
      {
        ok: true,
        connected: true,
        mode: "mongodb",
        database: db.databaseName,
        pingMs,
        message: "MongoDB connected successfully!",
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        connected: false,
        mode: "mongodb-error",
        error: err instanceof Error ? err.message : "Failed to connect to MongoDB",
      },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
