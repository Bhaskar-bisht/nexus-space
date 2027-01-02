import { promises as fs } from "fs";
import path from "path";
import { defaultPortfolioData } from "./default-data";
import type { PortfolioData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");

async function ensureDataFile(): Promise<void> {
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
  await ensureDataFile();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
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
          parsed.profile?.mascotMessages ?? defaultPortfolioData.profile.mascotMessages,
      },
      projects: parsed.projects ?? defaultPortfolioData.projects,
      experiences: parsed.experiences ?? defaultPortfolioData.experiences,
      education: parsed.education ?? defaultPortfolioData.education,
      skills: parsed.skills ?? defaultPortfolioData.skills,
      messages: parsed.messages ?? defaultPortfolioData.messages,
      media: parsed.media ?? defaultPortfolioData.media,
    };
  } catch {
    return defaultPortfolioData;
  }
}

export async function writePortfolioData(data: PortfolioData): Promise<PortfolioData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  return data;
}
