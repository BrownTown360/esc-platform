"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { escPointsFromRank } from "@/lib/esc";
import { useLanguage } from "@/lib/useLanguage";
import { t } from "@/lib/i18n";
import LanguageSwitcher from "../_components/LanguageSwitcher";

type EventRow = { id: string; name: string };
type Country = { id: number; name: string; start_order: number | null; esc_rank: number | null };
type Participant = { id: string; display_name: string; emoji: string };
type Vote = { participant_id: string; country_id: number; points: number };

export default function OverviewPage() {
  const [event, setEvent] = useState<EventRow | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [msg, setMsg] = useState("");
  const { lang, setLang } = useLanguage();

  const finals = useMemo(
    () =>
      countries
        .filter((c) => c.start_order !== null)
        .sort((a, b) => a.start_order! - b.start_order!),
    [countries]
  );

  const hasStartOrder = finals.length === 25;
  const hasRanks = finals.filter((c) => c.esc_rank !== null).length === 25;

  const escPoints = useMemo(() => {
    const map: Record<number, 1 | 2 | 3> = {};
    for (const c of finals) {
      if (c.esc_rank) map[c.id] = escPointsFromRank(c.esc_rank);
    }
    return map;
  }, [finals]);

  const ranking = useMemo(() => {
    const vmap = new Map<string, Map<number, number>>();
    for (const v of votes) {
      if (!vmap.has(v.participant_id)) vmap.set(v.participant_id, new Map());
      vmap.get(v.participant_id)!.set(v.country_id, v.points);
    }

    const rows = participants.map((p) => {
      let score = 0;
      for (const c of finals) {
        const actual = escPoints[c.id];
        const guess = vmap.get(p.id)?.get(c.id);
        if (actual && guess) score += Math.abs(actual - guess);
      }
      return { id: p.id, name: p.display_name, emoji: p.emoji, score };
    });

    rows.sort((a, b) => a.score - b.score);
    return rows;
  }, [participants, votes, finals, escPoints]);

  const winner = ranking[0];
  const second = ranking[1];
  const third = ranking[2];

  useEffect(() => {
    (async () => {
      const evRes = await fetch("/api/event");
      const evJson = await evRes.json();
      if (evJson.error) {
        setMsg(evJson.error);
        return;
      }
      setEvent(evJson.event);

      const { data: cts, error: cErr } = await supabase
        .from("countries")
        .select("id,name,start_order,esc_rank")
        .eq("event_id", evJson.event.id);

      if (cErr) {
        setMsg(cErr.message);
        return;
      }
      setCountries(cts ?? []);

      const { data: ps, error: pErr } = await supabase
        .from("participants")
        .select("id,display_name,emoji")
        .eq("event_id", evJson.event.id)
        .order("display_name", { ascending: true });

      if (pErr) {
        setMsg(pErr.message);
        return;
      }
      setParticipants(ps ?? []);

      const { data: vs, error: vErr } = await supabase
        .from("participant_votes")
        .select("participant_id,country_id,points")
        .eq("event_id", evJson.event.id);

      if (vErr) {
        setMsg(vErr.message);
        return;
      }
      setVotes(vs ?? []);
    })();
  }, []);

  function podiumStyle(idx: number) {
    if (idx === 0) return { border: "2px solid #caa400", background: "linear-gradient(180deg, rgba(255,247,204,1) 0%, rgba(255,255,255,0.92) 70%)" };
    if (idx === 1) return { border: "2px solid #a9b0b6", background: "linear-gradient(180deg, rgba(238,242,246,1) 0%, rgba(255,255,255,0.92) 70%)" };
    if (idx === 2) return { border: "2px solid #b07a3a", background: "linear-gradient(180deg, rgba(255,232,210,1) 0%, rgba(255,255,255,0.92) 70%)" };
    return { border: "1px solid rgba(0,0,0,0.10)", background: "rgba(255,255,255,0.88)" };
  }

  function medal(idx: number) {
    if (idx === 0) return "🥇";
    if (idx === 1) return "🥈";
    if (idx === 2) return "🥉";
    return "";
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

          .podiumGrid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 12px;
            margin-top: 12px;
          }
          @media (min-width: 720px) {
            .podiumGrid { grid-template-columns: 1fr 1fr 1fr; }
          }

          .podiumCard {
            border-radius: 18px;
            padding: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.06);
            transition: transform .15s ease, box-shadow .15s ease;
            backdrop-filter: blur(6px);
          }
          .podiumCard:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 28px rgba(0,0,0,0.12);
          }

          .podiumTop {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 10px;
          }
          .podiumName {
            font-weight: 900;
            font-size: 16px;
            line-height: 1.2;
          }
          .podiumScore {
            font-weight: 900;
            color: #111;
            white-space: nowrap;
          }
          .badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-weight: 900;
          }
          .smallHint {
            color: #555;
            font-weight: 800;
            font-size: 13px;
            margin-top: 4px;
          }

          .topLink {
            text-decoration: none;
            font-weight: 900;
            padding: 8px 10px;
            border-radius: 12px;
            border: 1px solid rgba(0,0,0,0.10);
            background: rgba(255,255,255,0.92);
            transition: transform .15s ease, box-shadow .15s ease;
          }
          .topLink:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.10);
          }
        `}</style>

        <div className="headerRow">
          <h1 className="h1">{t(lang, "overview.title")}</h1>
          <div className="btnRow">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <a className="topLink" href="/">← {t(lang, "common.profileSelection")}</a>
          </div>
        </div>

        {event && <p className="muted">{event.name}</p>}
        {msg && <p className="error">{msg}</p>}

        {!hasStartOrder && (
          <p className="error">{t(lang, "overview.startOrderMissing")}</p>
        )}

        {hasStartOrder && !hasRanks && (
          <p className="error">{t(lang, "overview.ranksMissing")}</p>
        )}

        {hasStartOrder && hasRanks && winner && (
          <>
            <p className="p">{t(lang, "overview.scoreExplainer")}</p>

            <div className="podiumGrid">
              {[winner, second, third].filter(Boolean).map((r: any, idx: number) => (
                <div key={r.id} className="podiumCard" style={podiumStyle(idx)}>
                  <div className="podiumTop">
                    <div className="badge">
                      <span style={{ fontSize: 22 }}>{medal(idx)}</span>
                      <span style={{ fontSize: 22 }}>{r.emoji}</span>
                      <span className="podiumName">{r.name}</span>
                    </div>
                    <div className="podiumScore">Score: {r.score}</div>
                  </div>
                  {idx === 0 && <div className="smallHint">{t(lang, "common.winner")}</div>}
                </div>
              ))}
            </div>

            <table className="table" style={{ marginTop: 14, background: "transparent" }}>
              <thead>
                <tr>
                  <th className="th">#</th>
                  <th className="th">Teilnehmer</th>
                  <th className="th">Score</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r, i) => (
                  <tr key={r.id}>
                    <td className="td">
                      <div className="rowTop">
                        <div className="countryName">
                          {i + 1}. <span style={{ fontSize: 20, marginRight: 8 }}>{r.emoji}</span>
                          {r.name} {i < 3 ? <span style={{ marginLeft: 6 }}>{medal(i)}</span> : null}
                        </div>
                        <div className="startNo">Score: {r.score}</div>
                      </div>
                    </td>
                    <td className="td" />
                    <td className="td" />
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div className="btnRow">
          <a className="btnPrimary" href="/vote">{t(lang, "overview.toVoting")}</a>
          <a className="btnBlue" href="/admin">{t(lang, "common.admin")}</a>
        </div>
      </div>
    </main>
  );
}
