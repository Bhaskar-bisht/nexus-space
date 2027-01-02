import { promises as fs } from "fs";
import path from "path";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";
import { getMongoDb, isMongoConfigured } from "./mongodb";

const COLLECTION_NAME = "admin_users";
const ADMIN_DOC_ID = "primary_admin";
const LOCAL_AUTH_FILE = path.join(process.cwd(), "data", "admin-user.json");

const DEFAULT_ADMIN_EMAIL = "bhaskar@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "bhaskar123";

export interface AdminUserRecord {
  _id: string;
  email: string;
  passwordHash: string;
  updatedAt: string;
}

function createDefaultAdminRecord(): AdminUserRecord {
  return {
    _id: ADMIN_DOC_ID,
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
    updatedAt: new Date().toISOString(),
  };
}

async function readLocalAdminUser(): Promise<AdminUserRecord> {
  try {
    const raw = await fs.readFile(LOCAL_AUTH_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AdminUserRecord;
    if (parsed.email && parsed.passwordHash) return parsed;
  } catch {
    // Seed local fallback file
  }
  const seeded = createDefaultAdminRecord();
  await fs.mkdir(path.dirname(LOCAL_AUTH_FILE), { recursive: true });
  await fs.writeFile(LOCAL_AUTH_FILE, JSON.stringify(seeded, null, 2), "utf-8");
  return seeded;
}

async function writeLocalAdminUser(record: AdminUserRecord): Promise<AdminUserRecord> {
  await fs.mkdir(path.dirname(LOCAL_AUTH_FILE), { recursive: true });
  await fs.writeFile(LOCAL_AUTH_FILE, JSON.stringify(record, null, 2), "utf-8");
  return record;
}

export async function getOrSeedAdminUser(): Promise<AdminUserRecord> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const collection = db.collection<AdminUserRecord>(COLLECTION_NAME);
      const existing = await collection.findOne({ _id: ADMIN_DOC_ID });
      if (existing) return existing;

      const seeded = createDefaultAdminRecord();
      await collection.updateOne(
        { _id: ADMIN_DOC_ID },
        { $set: seeded },
        { upsert: true }
      );
      return seeded;
    } catch (err) {
      console.error("MongoDB admin_users read failed, using local fallback:", err);
    }
  }
  return readLocalAdminUser();
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<AdminUserRecord | null> {
  const user = await getOrSeedAdminUser();
  const normalizedInput = email.trim().toLowerCase();
  if (user.email.trim().toLowerCase() !== normalizedInput) {
    return null;
  }
  if (!verifyPassword(password, user.passwordHash)) {
    return null;
  }
  return user;
}

export async function updateAdminCredentials(params: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
}): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const user = await getOrSeedAdminUser();

  if (!verifyPassword(params.currentPassword, user.passwordHash)) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const nextEmail = params.newEmail?.trim().toLowerCase() || user.email;
  if (!nextEmail.includes("@")) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const nextPasswordHash =
    params.newPassword && params.newPassword.trim().length > 0
      ? hashPassword(params.newPassword.trim())
      : user.passwordHash;

  if (params.newPassword && params.newPassword.trim().length < 6) {
    return { ok: false, error: "New password must be at least 6 characters." };
  }

  const updated: AdminUserRecord = {
    _id: ADMIN_DOC_ID,
    email: nextEmail,
    passwordHash: nextPasswordHash,
    updatedAt: new Date().toISOString(),
  };

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const collection = db.collection<AdminUserRecord>(COLLECTION_NAME);
      await collection.updateOne(
        { _id: ADMIN_DOC_ID },
        { $set: updated },
        { upsert: true }
      );
      return { ok: true, email: updated.email };
    } catch (err) {
      console.error("MongoDB admin_users update failed:", err);
      return { ok: false, error: "Failed to update credentials in MongoDB." };
    }
  }

  await writeLocalAdminUser(updated);
  return { ok: true, email: updated.email };
}
