import "server-only";

import { getAdminDb } from "@/lib/firebase-admin";
import { DEFAULTS, parseSettings, type Settings } from "./model";

export interface SavedProjection {
  settings: Settings;
  /** ISO time of the last save, or null while nothing has been saved. */
  savedAt: string | null;
  /** The saved numbers could not be read, so `settings` are only the starting ones. */
  failed: boolean;
}

const doc = () => getAdminDb().collection("mapalusProjection").doc("current");

export async function loadProjection(): Promise<SavedProjection> {
  try {
    const data = (await doc().get()).data();
    if (!data) return { settings: DEFAULTS, savedAt: null, failed: false };
    const settings = parseSettings(data.settings);
    if (settings && typeof data.savedAt === "string") return { settings, savedAt: data.savedAt, failed: false };
    console.error("Mapalus projection: the saved settings do not match the current model.");
  } catch (error) {
    console.error("Mapalus projection: could not load the saved settings.", error);
  }
  return { settings: DEFAULTS, savedAt: null, failed: true };
}

export async function storeProjection(settings: Settings): Promise<void> {
  await doc().set({ settings, savedAt: new Date().toISOString() });
}
