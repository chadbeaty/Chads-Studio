import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

// Where enquiries, prospects and reports are kept. Everything goes through this small set of calls, so moving to a database later means
// writing one more of these and changing nothing else.
export type Stored = { body: Buffer; type: string };
export interface Store {
  put(key: string, body: string | Buffer, type: string): Promise<void>;
  get(key: string): Promise<Stored | null>;
  /** Keys under a prefix, newest first. */
  list(prefix: string): Promise<string[]>;
  remove(keys: string[]): Promise<void>;
}

export class StoreNotConnected extends Error {
  constructor() {
    super("No storage is connected, so nothing can be saved.");
  }
}

const KEY = /^(leads|files|reports|opens)\/[A-Za-z0-9._\-/]+$/;
export const safeKey = (key: string) => KEY.test(key) && !key.includes("..");

function blobStore(): Store {
  const lib = import("@vercel/blob");
  return {
    async put(key, body, type) {
      await (await lib).put(key, body, { access: "private", contentType: type, allowOverwrite: true, addRandomSuffix: false });
    },
    async get(key) {
      // useCache: false, so a status change shows up straight away.
      const found = await (await lib).get(key, { access: "private", useCache: false });
      if (!found || found.statusCode !== 200 || !found.stream) return null;
      return { body: Buffer.from(await new Response(found.stream).arrayBuffer()), type: found.blob.contentType ?? "application/octet-stream" };
    },
    async list(prefix) {
      const keys: string[] = [];
      let cursor: string | undefined;
      do {
        const page = await (await lib).list({ prefix, cursor, limit: 1000 });
        keys.push(...page.blobs.map((b) => b.pathname));
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      return keys.sort().reverse();
    },
    async remove(keys) {
      if (keys.length) await (await lib).del(keys);
    },
  };
}

/** Plain files in a folder. For development and tests. */
export function folderStore(root: string): Store {
  const at = (key: string) => path.join(/* turbopackIgnore: true */ root, key);
  return {
    async put(key, body, type) {
      await fs.mkdir(path.dirname(at(key)), { recursive: true });
      await fs.writeFile(at(key) + ".type", type);
      // Written beside it, then swapped in, so nobody ever reads half a file. Blob storage already works this way.
      const half = `${at(key)}.${randomUUID()}.half`;
      await fs.writeFile(half, body);
      await fs.rename(half, at(key));
    },
    async get(key) {
      try {
        return { body: await fs.readFile(at(key)), type: await fs.readFile(at(key) + ".type", "utf8") };
      } catch {
        return null;
      }
    },
    async list(prefix) {
      const folder = at(prefix.slice(0, prefix.lastIndexOf("/") + 1));
      const found = await fs.readdir(folder, { withFileTypes: true }).catch(() => []);
      const names = found.filter((f) => f.isFile()).map((f) => f.name);
      const base = prefix.slice(0, prefix.lastIndexOf("/") + 1);
      return names.filter((n) => !/\.(type|half)$/.test(n)).map((n) => base + n).filter((k) => k.startsWith(prefix)).sort().reverse();
    },
    async remove(keys) {
      for (const key of keys) for (const f of [at(key), at(key) + ".type"]) await fs.rm(f, { force: true });
    },
  };
}

export function getStore(): Store {
  const raw = process.env.LEADS_DIR ? folderStore(process.env.LEADS_DIR) : process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN ? blobStore() : null;
  if (!raw) throw new StoreNotConnected();
  const check = (key: string) => {
    if (!safeKey(key)) throw new Error("Bad key");
  };
  return {
    put: (key, body, type) => (check(key), raw.put(key, body, type)),
    get: (key) => (check(key), raw.get(key)),
    list: (prefix) => raw.list(prefix),
    remove: (keys) => (keys.forEach(check), raw.remove(keys)),
  };
}
