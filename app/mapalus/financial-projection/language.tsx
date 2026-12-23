"use client";

import { createContext, useContext } from "react";
import { COPY, LANGUAGE_COOKIE, type Language } from "./copy";

/** The reader's language for this page only. */
export const LanguageContext = createContext<Language>("en");

export const useCopy = () => COPY[useContext(LanguageContext)];

/** A cookie, so the server already sends the page in this language next time. */
export function rememberLanguage(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/mapalus/financial-projection; max-age=31536000; samesite=lax`;
}
