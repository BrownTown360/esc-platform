"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/useLanguage";
import { t } from "@/lib/i18n";
import LanguageSwitcher from "../_components/LanguageSwitcher";

type EventRow = { id: string; name: string };
type Country = { id: number; name: string; start_order: number | null };
type Participant = { id: string; display_name: string; emoji: string };

const LS_PARTICIPANT = "esc_participant_id";

export default function VotePage() {
  const [event, setEvent] = useState<EventRow | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [points, setPoints] = useState<Record<number, number>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [msg, setMsg] = useState<string>("");

  const { lang, setLang } = useLanguage();

  const isHydratedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const lastChangeRef = useRef<{ countryId: number; value: 1 | 2 | 3 } | null>(null);

  const finals = useMemo(
    () => countries.filter((c) => c.start_order !== null).sort((a, b) => a.start_order! - b.start_order!),
    [countries]
  );

  const canVote = finals.length === 26;

  const counters = useMemo(() => {
    const c = { one: 0, two: 0, three: 0 };
    for (const country of finals) {
      const v = points[country.id] ?? 1;
      if (v === 1) c.one++;
      else if (v === 2) c.two++;
      else if (v === 3) c.three++;
    }
    return c;
  }, [finals, points]);

  useEffect(() => {
    (async () => {
      const participantId = localStorage.getItem(LS_PARTICIPANT);
      if (!participantId) {
        window.location.href = "/";
        return;
      }

      const evRes = await fetch("/api/event");
      const evJson = await evRes.json();
      if (evJson.error) {
        setMsg(evJson.error);
        setStatus("error");
        return;
      }
      setEvent(evJson.event);

      const { data: p, error: pErr } = await supabase
        .from("participants")
        .select("id,display_name,emoji")
        .eq("event_id", evJson.event.id)
        .eq("id", participantId)
        .single();

      if (pErr || !p) {
        localStorage.removeItem(LS_PARTICIPANT);
        window.location.href = "/";
        return;
      }
      setParticipant(p);

      const { data: cts, error: cErr } = await supabase
        .from("countries")
        .select("id,name,start_order")
        .eq("event_id", evJson.event.id);

      if (cErr) {
        setMsg(cErr.message);
        setStatus("error");
        return;
      }
      setCountries(cts ?? []);

      const { data: vts, error: vErr } = await supabase
        .from("participant_votes")
        .select("country_id,points")
        .eq("event_id", evJson.event.id)
        .eq("participant_id", participantId);

      if (vErr) {
        setMsg(vErr.message);
        setStatus("error");
        return;
      }

      const m: Record<number, number> = {};
      (vts ?? []).forEach((v) => (m[v.country_id] = v.points));
      setPoints(m);

      setStatus("idle");
      setMsg("");

      setTimeout(() => {
        isHydratedRef.current = true;
      }, 0);
    })();

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  async function persistSingle(countryId: number, value: 1 | 2 | 3) {
    if (!event || !participant || !canVote) return;

    const payload = {
      event_id: event.id,
      participant_id: participant.id,
      country_id: countryId,
      points: value,
    };

    const { error } = await supabase
      .from("participant_votes")
      .upsert(payload, { onConflict: "event_id,participant_id,country_id" });

    if (error) {
      setStatus("error");
      setMsg(error.message);
      return;
    }

    setStatus("saved");
    setMsg(t(lang, "vote.autosaved"));
  }

  function scheduleAutosave(countryId: number, value: 1 | 2 | 3) {
    if (!isHydratedRef.current || !canVote) return;
    lastChangeRef.current = { countryId, value };

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    setStatus("saving");
    setMsg(t(lang, "vote.autosaving"));

    saveTimerRef.current = window.setTimeout(() => {
      const last = lastChangeRef.current;
      if (!last) return;
      persistSingle(last.countryId, last.value);
    }, 600);
  }

  function setPoint(countryId: number, value: 1 | 2 | 3) {
    setPoints((prev) => ({ ...prev, [countryId]: value }));
    scheduleAutosave(countryId, value);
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

          .btnSecondary {
            padding: 10px 12px;
            border-radius: 12px;
            background: rgba(255,255,255,0.9);
            border: 1px solid rgba(0,0,0,0.12);
            cursor: pointer;
            font-weight: 900;
            transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
          }
          .btnSecondary:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.10);
            border-color: rgba(0,0,0,0.18);
          }

          .seg {
            display: inline-flex;
            border: 1px solid rgba(0,0,0,0.16);
            border-radius: 14px;
            overflow: hidden;
            background: rgba(255,255,255,0.92);
            backdrop-filter: blur(6px);
          }
          .seg input { position: absolute; opacity: 0; pointer-events: none; }
          .seg label {
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 46px;
            height: 40px;
            padding: 0 12px;
            cursor: pointer;
            user-select: none;
            font-weight: 900;
          }
          .seg label + label { border-left: 1px solid rgba(0,0,0,0.10); }
          .seg span {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            width: 100%;
            padding: 0 10px;
          }
          .seg input:checked + span {
            background: #111;
            color: #fff;
          }
          .seg label:hover { background: rgba(0,0,0,0.04); }

          @media (max-width: 700px) {
            table, thead, tbody, th, td, tr { display: block; width: 100%; }
            thead { display: none; }

            tr {
              background: rgba(255,255,255,0.88);
              border: 1px solid rgba(0,0,0,0.08);
              border-radius: 18px;
              padding: 12px;
              margin-bottom: 10px;
              backdrop-filter: blur(6px);
              transition: transform .15s ease, box-shadow .15s ease;
            }
            tr:active { transform: scale(0.995); }
            td { border: none !important; padding: 0 !important; }

            .rowTop {
              display: flex;
              justify-content: space-between;
              align-items: baseline;
              gap: 12px;
              margin-bottom: 8px;
            }
            .countryName {
              font-weight: 900;
              font-size: 16px;
              line-height: 1.2;
            }
            .startNo {
              font-weight: 900;
              color: #555;
              white-space: nowrap;
            }
            .pointsWrap {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
            }
            .pointsLabel { color: #555; font-weight: 900; }

            .bottomSpacer { height: 92px; }
          }

          .stickyBar {
            position: sticky;
            bottom: 0;
            margin-top: 14px;
            padding-top: 10px;
            background: linear-gradient(to top, rgba(255,255,255,1), rgba(255,255,255,0.86));
            border-top: 1px solid rgba(0,0,0,0.08);
          }
          .stickyInner {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 10px 0 2px 0;
            flex-wrap: wrap;
          }

          .pill {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 8px 10px;
            border: 1px solid rgba(0,0,0,0.12);
            border-radius: 999px;
            background: rgba(255,255,255,0.92);
            backdrop-filter: blur(6px);
            font-weight: 900;
            color: #111;
            white-space: nowrap;
          }
          .hint { color: #555; font-weight: 900; font-size: 13px; }

          .statusOk { color: #1f7a3f; font-weight: 900; }
          .statusWarn { color: #b35c00; font-weight: 900; }
          .statusErr { color: crimson; font-weight: 900; }

          .titleRow {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 12px;
          }
        `}</style>

        <div className="titleRow">
          <h1 className="h1" style={{ margin: 0 }}>{event?.name ?? t(lang, "common.voting")}</h1>
          <div className="btnRow">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <button onClick={() => (window.location.href = "/")} className="btnSecondary">
              {t(lang, "common.back")}
            </button>
          </div>
        </div>

        {participant && (
          <p className="p">
            {t(lang, "common.profile")}: <span style={{ fontSize: 24 }}>{participant.emoji}</span> <b>{participant.display_name}</b>
          </p>
        )}

        {!canVote ? (
          <p className="statusErr" style={{ marginTop: 12 }}>
            {t(lang, "vote.noStartOrder")}
          </p>
        ) : (
          <table className="table" style={{ background: "transparent" }}>
            <thead>
              <tr>
                <th className="th">{t(lang, "common.points")}</th>
              </tr>
            </thead>

            <tbody>
              {finals.map((c) => (
                <tr key={c.id}>
                  <td className="td" style={{ padding: 8 }}>
                    <div className="rowTop">
                      <div className="countryName">{c.name}</div>
                      <div className="startNo">#{c.start_order}</div>
                    </div>

                    <div className="pointsWrap">
                      <div className="pointsLabel">{t(lang, "common.points")}</div>

                      <div className="seg" role="radiogroup" aria-label={`Punkte für ${c.name}`}>
                        {[1, 2, 3].map((v) => (
                          <label key={v} style={{ margin: 0 }}>
                            <input
                              type="radio"
                              name={`points_${c.id}`}
                              checked={(points[c.id] ?? 1) === v}
                              onChange={() => setPoint(c.id, v as 1 | 2 | 3)}
                            />
                            <span>{v}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="bottomSpacer" />

        <div className="stickyBar">
          <div className="stickyInner">
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <span className="pill">1={counters.one}×</span>
              <span className="pill">2={counters.two}×</span>
              <span className="pill">3={counters.three}×</span>
              <span className="hint">{t(lang, "common.ideal")}: 1=8×, 2=8×, 3=9×</span>
            </div>

            <div>
              {status === "saved" && <span className="statusOk">{msg || t(lang, "vote.autosaved")}</span>}
              {status === "saving" && <span className="statusWarn">{msg || t(lang, "vote.autosaving")}</span>}
              {status === "error" && <span className="statusErr">{msg || t(lang, "vote.saveError")}</span>}
              {status === "idle" && <span className="hint">{t(lang, "common.autosaveActive")}</span>}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
