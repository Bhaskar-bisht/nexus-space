import { promises as fs } from "fs";
import path from "path";
import { defaultPortfolioData } from "./default-data";
import { isMongoConfigured } from "./db/mongodb";
import {
  normalizePortfolioData,
  readPortfolioFromDb,
  writePortfolioToDb,
} from "./db/portfolio-repository";
import type { PortfolioData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");

async function readLocalFallbackFile(): Promise<PortfolioData> {
  try {
    await fs.access(DATA_FILE);
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return normalizePortfolioData(parsed);
  } catch {
    return defaultPortfolioData;
  }
}

async function ensureLocalDataFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(defaultPortfolioData, null, 2),
      "utf-8"
    );
  }
}

export async function readPortfolioData(): Promise<PortfolioData> {
  if (isMongoConfigured()) {
    try {
      const localSeed = await readLocalFallbackFile();
      return await readPortfolioFromDb(localSeed);
    } catch (err) {
      console.error("MongoDB read failed, falling back to local store:", err);
    }
  }

  await ensureLocalDataFile();
  return readLocalFallbackFile();
}

export async function writePortfolioData(
  data: PortfolioData
): Promise<PortfolioData> {
  if (isMongoConfigured()) {
    try {
      return await writePortfolioToDb(data);
    } catch (err) {
      console.error("MongoDB write failed, falling back to local store:", err);
    }
  }

  const normalized = normalizePortfolioData(data);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(normalized, null, 2), "utf-8");
  return normalized;
}
