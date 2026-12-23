"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { lockProjection, saveProjection, unlockProjection, type ActionResult } from "./actions";
import { jt, savedDate } from "./format";
import { useCopy } from "./language";
import { YEARS, sameSettings, type Settings } from "./model";
import type { SavedProjection } from "./store";

export function SaveBar({ saved, settings, cash, canEdit, onUndo }: {
  saved: SavedProjection;
  settings: Settings;
  /** Cash after the last month, repeated here so a change shows wherever the reader is. */
  cash: number;
  canEdit: boolean;
  onUndo: () => void;
}) {
  const t = useCopy();
  const [asking, setAsking] = useState(false);
  const [login, unlock, unlocking] = useActionState<ActionResult, FormData>(unlockProjection, {});
  const [result, setResult] = useState<ActionResult>({});
  const [busy, startTransition] = useTransition();
  const changed = !sameSettings(settings, saved.settings);

  useEffect(() => {
    if (!canEdit || !changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [canEdit, changed]);

  const save = () =>
    startTransition(async () => {
      try {
        setResult(await saveProjection(settings));
      } catch {
        setResult({ error: "failed" }); // The server could not be reached.
      }
    });

  const error = result.error ?? (canEdit ? undefined : login.error);
  const status = saved.failed
    ? t.loadFailed
    : changed
      ? canEdit ? t.unsaved : t.trial
      : result.ok ? t.savedNow : canEdit ? t.unlocked : saved.savedAt ? t.showingSaved(savedDate(t, saved.savedAt)) : t.neverSaved;

  return (
    <section className="fp-save" data-active={changed || canEdit || asking || undefined} aria-label={t.saving}>
      <div>
        {changed && <p>{t.cashAfter(YEARS)}: <b>Rp {jt(cash)} jt</b></p>}
        <p role="status">
          {status}
          {error && <b className="neg">{t.errors[error]}</b>}
        </p>
      </div>
      {asking && !canEdit ? (
        <form action={unlock} className="fp-buttons">
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            aria-label={t.password}
            placeholder={t.password}
            required
            autoFocus
          />
          <button type="submit" className="fp-primary" disabled={unlocking}>{t.unlock}</button>
          <button type="button" onClick={() => setAsking(false)}>{t.cancel}</button>
        </form>
      ) : (
        <div className="fp-buttons">
          {changed && <button type="button" onClick={onUndo} disabled={busy}>{t.undo}</button>}
          {canEdit ? (
            <>
              {/* Saving over numbers that could not be read would lose them. */}
              <button type="button" className="fp-primary" onClick={save} disabled={busy || saved.failed || (!changed && saved.savedAt !== null)}>
                {busy ? t.savingNow : t.save}
              </button>
              <button type="button" onClick={() => { setAsking(false); startTransition(() => lockProjection()); }} disabled={busy}>
                {t.lock}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => { setResult({}); setAsking(true); }}>{t.unlockToSave}</button>
          )}
        </div>
      )}
    </section>
  );
}
