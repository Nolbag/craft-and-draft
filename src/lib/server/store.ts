import { getStore } from "@netlify/blobs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { season } from "#lib/season.js";

/**
 * Saved FPL responses. On Netlify these go to Netlify Blobs, shared by every visitor; anywhere
 * else they go to a temporary folder. Storage problems are logged and never break a page.
 */
interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
}

const NAME = `fpl-${season.label}`;

function fileStore(): Store {
  const folder = join(tmpdir(), "craft-and-draft", NAME);
  const path = (key: string) => join(folder, `${key.replaceAll("/", "_")}.json`);
  return {
    async get(key) {
      try {
        return await readFile(path(key), "utf8");
      } catch {
        return null;
      }
    },
    async set(key, value) {
      await mkdir(folder, { recursive: true });
      // Write then rename, so a reader never sees half a file.
      const temporary = `${path(key)}.${crypto.randomUUID()}`;
      await writeFile(temporary, value);
      await rename(temporary, path(key));
    }
  };
}

function openStore(): Store {
  try {
    return getStore(NAME);
  } catch {
    return fileStore();
  }
}

export async function readSaved<T>(key: string): Promise<T | null> {
  try {
    const text = await openStore().get(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch (cause) {
    console.error(`Could not read saved ${key}`, cause);
    return null;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try {
    await openStore().set(key, JSON.stringify(value));
  } catch (cause) {
    console.error(`Could not save ${key}`, cause);
  }
}
