"use server";

import { revalidatePath } from "next/cache";
import { getAdminPassword, matchesAdminPassword } from "@/lib/admin-password";
import { clearProjectionSession, isProjectionEditor, setProjectionSession } from "@/lib/mapalus-projection-session";
import { getSessionSecret } from "@/lib/session-secret";
import { parseSettings } from "./model";
import { storeProjection } from "./store";

const PATH = "/mapalus/financial-projection";

/** `error` is a key of `Copy["errors"]`, so the page can show it in the reader's language. */
export type ActionResult = { ok?: true; error?: "config" | "password" | "expired" | "invalid" | "failed" };

export async function unlockProjection(_previous: ActionResult, formData: FormData): Promise<ActionResult> {
  if (!getAdminPassword() || !getSessionSecret()) return { error: "config" };
  if (!matchesAdminPassword(formData.get("password"))) return { error: "password" };
  await setProjectionSession();
  return { ok: true };
}

export async function lockProjection(): Promise<void> {
  await clearProjectionSession();
}

export async function saveProjection(input: unknown): Promise<ActionResult> {
  if (!(await isProjectionEditor())) return { error: "expired" };
  const settings = parseSettings(input);
  if (!settings) return { error: "invalid" };
  try {
    await storeProjection(settings);
  } catch (error) {
    console.error("Mapalus projection: could not save.", error);
    return { error: "failed" };
  }
  revalidatePath(PATH);
  return { ok: true };
}
