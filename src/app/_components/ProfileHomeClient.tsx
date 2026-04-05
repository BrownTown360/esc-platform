"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/useLanguage";
import { t } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

type EventRow = { id: string; name: string };
type Participant = { id: string; display_name: string; emoji: string };

const LS_PARTICIPANT = "esc_participant_id";

export default function ProfileHomeClient() {
  const [event, setEvent] = useState<EventRow | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [msg, setMsg] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const { lang, setLang } = useLanguage();

  useEffect(() => {
    (async () => {
      const evRes = await fetch("/api/event");
      const evJson = await evRes.json();
      if (evJson.error) {
        setMsg(evJson.error);
        return;
      }
      setEvent(evJson.event);

      const { data, error } = await supabase
        .from("participants")
        .select("id,display_name,emoji")
        .eq("event_id", evJson.event.id)
        .order("display_name", { ascending: true });

      if (error) {
        setMsg(error.message);
        return;
      }

      setParticipants(data ?? []);
    })();
  }, []);

  function selectParticipant(id: string) {
    if (isNavigating) return;
    setSelectedId(id);
    setIsNavigating(true);
    localStorage.setItem(LS_PARTICIPANT, id);
    window.setTimeout(() => {
      window.location.href = "/vote";
    }, 220);
  }

  return (
    <main className="container">
      <div className="card escCard">
        <style>{`
          .escCard {
            position: relative;
            overflow: hidden;
            background:
              radial-gradient(1200px 500px at 10% 0%, rgba(255, 0, 153, 0.08), transparent 50%),
              radial-gradient(900px 500px at 90% 10%, rgba(0, 190, 255, 0.10), transparent 55%),
              radial-gradient(900px 500px at 40% 100%, rgba(255, 195, 0, 0.10), transparent 60%),
              #ffffff;
          }
          .escCard::before {
            content: "";
            position: absolute;
            inset: -2px;
            background: linear-gradient(135deg,
              rgba(255,0,153,0.18),
              rgba(0,190,255,0.14),
              rgba(255,195,0,0.14)
            );
            filter: blur(18px);
            opacity: 0.55;
            pointer-events: none;
          }
          .escCard > * { position: relative; z-index: 1; }

          .subTitle { margin-top: 6px; color: #444; font-weight: 700; }

          .profileGrid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 14px;
            margin-top: 16px;
          }

          .profileCard {
            border: 1px solid rgba(0,0,0,0.08);
            border-radius: 18px;
            padding: 18px 10px;
            text-align: center;
            cursor: pointer;
            background: rgba(255,255,255,0.85);
            backdrop-filter: blur(6px);
            transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
            will-change: transform;
            user-select: none;
            position: relative;
            overflow: hidden;
          }
          .profileCard:hover {
            transform: translateY(-2px) scale(1.01);
            box-shadow: 0 10px 24px rgba(0,0,0,0.10);
            border-color: rgba(0,0,0,0.16);
          }
          .profileCard::after {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: 18px;
            border: 2px solid transparent;
            opacity: 0;
            transform: scale(0.98);
            transition: opacity 0.15s ease, transform 0.15s ease;
            pointer-events: none;
          }
          .profileCard:hover::after {
            opacity: 1;
            transform: scale(1.00);
            border-color: rgba(255,0,153,0.28);
          }
          .profileCard.selected {
            border-color: rgba(0,0,0,0.22);
            box-shadow: 0 12px 30px rgba(0,0,0,0.14);
            transform: translateY(-1px) scale(1.015);
          }
          .profileCard.selected::after {
            opacity: 1;
            border-color: rgba(0,190,255,0.38);
          }

          .profileEmoji {
            font-size: 56px;
            line-height: 1;
            display: block;
            margin-bottom: 8px;
            transition: transform 0.18s ease;
          }
          .profileCard:hover .profileEmoji {
            transform: scale(1.08) rotate(-2deg);
          }
          .profileCard.selected .profileEmoji {
            transform: scale(1.12) rotate(1deg);
          }

          .profileName { font-weight: 900; font-size: 15px; }

          .selectedHint {
            margin-top: 6px;
            font-size: 12px;
            font-weight: 800;
            color: #1f7a3f;
            opacity: 0;
            transform: translateY(2px);
            transition: opacity 0.15s ease, transform 0.15s ease;
          }
          .profileCard.selected .selectedHint {
            opacity: 1;
            transform: translateY(0);
          }

          @media (max-width: 600px) {
            .profileEmoji { font-size: 64px; }
            .profileGrid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
          }
        `}</style>

        <div className="headerRow">
          <div>
            <h1 className="h1" style={{ marginBottom: 0 }}>{t(lang, "common.profileSelection")}</h1>
            {event && <div className="subTitle">{event.name}</div>}
          </div>

          <div className="btnRow">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <a className="btnBlue" href="/admin">{t(lang, "common.admin")}</a>
            <a className="btnPrimary" href="/overview">{t(lang, "common.overview")}</a>
          </div>
        </div>

        {msg && <p className="error">{msg}</p>}

        <div className="profileGrid">
          {participants.map((p) => {
            const isSelected = selectedId === p.id;
            return (
              <div
                key={p.id}
                className={`profileCard ${isSelected ? "selected" : ""}`}
                onClick={() => selectParticipant(p.id)}
                role="button"
              >
                <span className="profileEmoji">{p.emoji}</span>
                <div className="profileName">{p.display_name}</div>
                <div className="selectedHint">{isSelected ? "✅" : "\u00A0"}</div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
