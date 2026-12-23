"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { COPY, type Language } from "./copy";
import { LanguageContext, rememberLanguage } from "./language";
import { Projection } from "./Projection";
import type { SavedProjection } from "./store";

const LANGUAGES: [Language, string][] = [["en", "English"], ["id", "Indonesia"]];

export function ProjectionPage({ saved, canEdit, initialLanguage }: {
  saved: SavedProjection;
  canEdit: boolean;
  initialLanguage: Language;
}) {
  const [language, setLanguage] = useState(initialLanguage);
  const t = COPY[language];
  const choose = (next: Language) => {
    setLanguage(next);
    rememberLanguage(next);
  };

  return (
    <LanguageContext.Provider value={language}>
      <main className="fp" lang={language}>
        <header className="fp-head">
          <div className="fp-bar">
            <Link href="/mapalus" className="fp-logo">
              <Image src="/mapalus/logo.svg" alt={t.home} width={121} height={40} priority />
            </Link>
            <div className="fp-buttons" role="group" aria-label="Language / Bahasa">
              {LANGUAGES.map(([code, name]) => (
                <button key={code} type="button" lang={code} aria-pressed={code === language} onClick={() => choose(code)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <h1>{t.heading}</h1>
          <p>{t.intro}</p>
        </header>
        <Projection saved={saved} canEdit={canEdit} />
      </main>
    </LanguageContext.Provider>
  );
}
