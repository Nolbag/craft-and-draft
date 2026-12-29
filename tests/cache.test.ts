import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => new Map<string, unknown>());
vi.mock("#lib/server/store.js", () => ({
  readSaved: async (key: string) => saved.get(key) ?? null,
  save: async (key: string, value: unknown) => void saved.set(key, value)
}));

const failing = async () => {
  throw new Error("FPL is down");
};

describe("cache", () => {
  beforeEach(() => {
    saved.clear();
    vi.resetModules();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("shares one request between simultaneous visitors", async () => {
    const { live } = await import("#lib/server/cache.js");
    const load = vi.fn(async () => 1);
    await Promise.all([live("a", 1000, load), live("a", 1000, load)]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("serves the last good copy, marked stale, when FPL is down", async () => {
    const { live } = await import("#lib/server/cache.js");
    await live("a", 0, async () => "good");
    expect(await live("a", 0, failing)).toMatchObject({ data: "good", stale: true });
  });

  it("recovers the saved copy after a restart", async () => {
    saved.set("a", { data: "saved", fetchedAt: 1 });
    const { live } = await import("#lib/server/cache.js");
    expect(await live("a", 0, failing)).toMatchObject({ data: "saved", stale: true });
  });

  it("fails rather than inventing data when there is no copy", async () => {
    const { live } = await import("#lib/server/cache.js");
    await expect(live("a", 0, failing)).rejects.toThrow("FPL is down");
  });

  it("fetches permanent data once", async () => {
    const { permanent } = await import("#lib/server/cache.js");
    await permanent("a", async () => "first");
    expect((await permanent("a", async () => "second")).data).toBe("first");
  });
});
