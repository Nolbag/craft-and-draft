import { readSaved, save } from "#lib/server/store.js";

export interface Cached<T> {
  data: T;
  fetchedAt: number;
}

export interface Result<T> extends Cached<T> {
  /** True when FPL could not be reached and this is the last good copy. */
  stale: boolean;
}

const BACKUP_INTERVAL = 5 * 60_000;
const RETRY_AFTER_FAILURE = 15_000;

const memory = new Map<string, Cached<unknown>>();
const inFlight = new Map<string, Promise<Result<unknown>>>();
const lastBackup = new Map<string, number>();
const lastFailure = new Map<string, number>();

function once<T>(key: string, work: () => Promise<Result<T>>): Promise<Result<T>> {
  const running = inFlight.get(key) as Promise<Result<T>> | undefined;
  if (running) return running;
  const started = work().finally(() => inFlight.delete(key));
  inFlight.set(key, started);
  return started;
}

/** Data that changes: reused for `ttl` ms, falling back to the last good copy if FPL is down. */
export function live<T>(key: string, ttl: number, load: () => Promise<T>): Promise<Result<T>> {
  return once(key, async () => {
    const held = memory.get(key) as Cached<T> | undefined;
    if (held && Date.now() - held.fetchedAt < ttl) return { ...held, stale: false };

    // Don't make every visitor wait for a timeout while FPL is down.
    if (held && Date.now() - (lastFailure.get(key) ?? 0) < RETRY_AFTER_FAILURE) {
      return { ...held, stale: true };
    }

    try {
      const fresh: Cached<T> = { data: await load(), fetchedAt: Date.now() };
      memory.set(key, fresh);
      lastFailure.delete(key);
      if (fresh.fetchedAt - (lastBackup.get(key) ?? 0) > BACKUP_INTERVAL) {
        lastBackup.set(key, fresh.fetchedAt);
        await save(key, fresh);
      }
      return { ...fresh, stale: false };
    } catch (cause) {
      console.error(`FPL request failed for ${key}`, cause);
      const fallback = held ?? (await readSaved<Cached<T>>(key));
      if (!fallback) throw cause;
      memory.set(key, fallback);
      lastFailure.set(key, Date.now());
      return { ...fallback, stale: true };
    }
  });
}

/** Data that can no longer change: fetched once, then always read from storage. */
export function permanent<T>(key: string, load: () => Promise<T>): Promise<Result<T>> {
  return once(key, async () => {
    const held =
      (memory.get(key) as Cached<T> | undefined) ?? (await readSaved<Cached<T>>(key)) ?? undefined;
    if (held) {
      memory.set(key, held);
      return { ...held, stale: false };
    }
    const fresh: Cached<T> = { data: await load(), fetchedAt: Date.now() };
    memory.set(key, fresh);
    await save(key, fresh);
    return { ...fresh, stale: false };
  });
}
