import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULTS } from "./model";

const { session, set, get } = vi.hoisted(() => ({ session: { editor: false }, set: vi.fn(), get: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/mapalus-projection-session", () => ({
  isProjectionEditor: async () => session.editor,
  setProjectionSession: vi.fn(),
  clearProjectionSession: vi.fn(),
}));
vi.mock("@/lib/firebase-admin", () => ({
  getAdminDb: () => ({ collection: () => ({ doc: () => ({ set, get }) }) }),
}));

import { saveProjection } from "./actions";
import { loadProjection } from "./store";

beforeEach(() => {
  session.editor = false;
  set.mockReset();
  get.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("saving the projection", () => {
  it("writes nothing without the password", async () => {
    expect(await saveProjection(DEFAULTS)).toEqual({ error: "expired" });
    expect(set).not.toHaveBeenCalled();
  });

  it("writes only complete settings, without extra fields", async () => {
    session.editor = true;
    expect(await saveProjection({ ...DEFAULTS, years: {} })).toEqual({ error: "invalid" });
    expect(set).not.toHaveBeenCalled();
    expect(await saveProjection({ ...DEFAULTS, admin: true })).toEqual({ ok: true });
    expect(set).toHaveBeenCalledWith({ settings: DEFAULTS, savedAt: expect.any(String) });
  });

  it("reports a failed write", async () => {
    session.editor = true;
    set.mockRejectedValue(new Error("offline"));
    expect(await saveProjection(DEFAULTS)).toEqual({ error: "failed" });
  });
});

describe("loading the projection", () => {
  it("tells never saved, saved, unreadable and unreachable apart", async () => {
    const savedAt = "2026-12-23T06:00:00.000Z";
    get.mockResolvedValueOnce({ data: () => undefined });
    expect(await loadProjection()).toEqual({ settings: DEFAULTS, savedAt: null, failed: false });
    get.mockResolvedValueOnce({ data: () => ({ settings: DEFAULTS, savedAt }) });
    expect(await loadProjection()).toEqual({ settings: DEFAULTS, savedAt, failed: false });
    get.mockResolvedValueOnce({ data: () => ({ settings: { aov: 1 }, savedAt }) });
    expect(await loadProjection()).toMatchObject({ failed: true });
    get.mockRejectedValueOnce(new Error("offline"));
    expect(await loadProjection()).toMatchObject({ failed: true });
  });
});
