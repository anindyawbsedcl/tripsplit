import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { hashPassword, verifyPassword, type SessionUser } from "./auth";
import type { Trip } from "./types";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface SyncedWorkspace {
  trips: Trip[];
  activeTripId: string;
  updatedAt: string;
}

interface StoreData {
  users: Record<string, StoredUser>;
  workspaces: Record<string, SyncedWorkspace>;
}

function getStorePath(): string {
  const dir =
    process.env.TRIPSPLIT_DATA_DIR ||
    (process.env.VERCEL
      ? path.join(os.tmpdir(), "tripsplit-data")
      : path.join(process.cwd(), ".data"));
  return path.join(dir, "store.json");
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function readStore(): Promise<StoreData> {
  const storePath = getStorePath();
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      users: parsed.users ?? {},
      workspaces: parsed.workspaces ?? {},
    };
  } catch {
    return { users: {}, workspaces: {} };
  }
}

async function writeStore(data: StoreData): Promise<void> {
  const storePath = getStorePath();
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(data, null, 2), "utf8");
}

function withStoreLock<T>(fn: (store: StoreData) => Promise<T>): Promise<T> {
  const next = writeQueue.then(async () => {
    const store = await readStore();
    return fn(store);
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();

  return withStoreLock(async (store) => {
    if (store.users[normalizedEmail]) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const user: StoredUser = {
      id: `user-${randomUUID()}`,
      name: cleanName,
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };

    store.users[normalizedEmail] = user;
    await writeStore(store);

    return {
      ok: true,
      user: { userId: user.id, email: user.email, name: user.name },
    };
  });
}

export async function authenticateUser(input: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const store = await readStore();
  const user = store.users[normalizedEmail];

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  return {
    ok: true,
    user: { userId: user.id, email: user.email, name: user.name },
  };
}

export async function getUserWorkspace(
  userId: string,
): Promise<SyncedWorkspace | null> {
  const store = await readStore();
  return store.workspaces[userId] ?? null;
}

export async function saveUserWorkspace(
  userId: string,
  workspace: { trips: Trip[]; activeTripId: string },
): Promise<SyncedWorkspace> {
  return withStoreLock(async (store) => {
    const saved: SyncedWorkspace = {
      trips: workspace.trips,
      activeTripId: workspace.activeTripId,
      updatedAt: new Date().toISOString(),
    };
    store.workspaces[userId] = saved;
    await writeStore(store);
    return saved;
  });
}
