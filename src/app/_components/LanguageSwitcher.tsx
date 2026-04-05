"use client";

import type { Lang } from "@/lib/useLanguage";

export default function LanguageSwitcher({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
}) {
  return (
    <div className="langSwitch" aria-label="Language switcher">
      <button className={lang === "de" ? "active" : ""} onClick={() => setLang("de")} type="button">
        DE
      </button>
      <button className={lang === "hr" ? "active" : ""} onClick={() => setLang("hr")} type="button">
        HR
      </button>
    </div>
  );
}
