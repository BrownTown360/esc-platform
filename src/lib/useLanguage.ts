"use client";

import { useEffect, useState } from "react";

export type Lang = "de" | "hr";
const KEY = "esc_lang";

export function useLanguage() {
  const [lang, setLangState] = useState<Lang>("de");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "de" || saved === "hr") {
      setLangState(saved);
    }
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    localStorage.setItem(KEY, next);
  }

  return { lang, setLang };
}
