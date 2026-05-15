"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/useLanguage";
import { t } from "@/lib/i18n";
import LanguageSwitcher from "../_components/LanguageSwitcher";

type Country = { id: number; name: string; start_order: number | null; esc_rank: number | null };
type EventRow = { id: string; name: string };

const SS_PIN = "esc_admin_pin";

export default function ResultsPage() {
  const [event, setEvent] = useState<EventRow | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [ranks, setRanks] = useState<Record<number, number | "">>({});
  const [pin, setPin] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [msg, setMsg] = useState("");
  const { lang, setLang } = useLanguage();

  const finals = useMemo(
    () => countries.filter((c) => c.start_order !== null).sort((a, b) => a.start_order! - b.start_order!),
    [countries]
  );

  useEffect(() => {
    const saved = sessionStorage.getItem(SS_PIN);
    if (saved) {
      setPin(saved);
      setIsAuthed(true);
    }

    (async () => {
      const evRes = await fetch("/api/event");
      const evJson = await evRes.json();
      if (evJson.error) {
        setMsg(evJson.error);
        return;
      }
      setEvent(evJson.event);

      const { data, error } = await supabase
        .from("countries")
        .select("id,name,start_order,esc_rank")
        .eq("event_id", evJson.event.id);

      if (error) {
        setMsg(error.message);
        return;
      }
      setCountries(data ?? []);

      const map: Record<number, number | ""> = {};
      (data ?? []).forEach((c) => (map[c.id] = c.esc_rank ?? ""));
      setRanks(map);
    })();
  }, []);

  async function authenticate(e: React.FormEvent) {
    e.preventDefault();
    if (!pin.trim()) return;
    sessionStorage.setItem(SS_PIN, pin.trim());
    setIsAuthed(true);
  }

  function validateRanks(): string | null {
    if (finals.length !== 25) return t(lang, "results.incompleteStartOrder");
    const vals = finals.map((c) => ranks[c.id]).filter((v) => v !== "") as number[];
    const set = new Set(vals);

    if (vals.length !== 25) return t(lang, "results.enterAllRanks");
    if (vals.some((v) => v < 1 || v > 25)) return "1..25";
    if (set.size !== vals.length) return "Duplikati";
    return null;
  }

  async function save() {
    if (!event) return;

    const err = validateRanks();
    if (err) {
      setMsg(`❌ ${err}`);
      return;
    }

    const rankByCountryId: Record<string, number> = {};
    for (const c of finals) rankByCountryId[String(c.id)] = Number(ranks[c.id]);

    setMsg("...");

    const res = await fetch("/api/admin/results", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pin, eventId: event.id, rankByCountryId }),
    });

    const json = await res.json();
    setMsg(json.error ? `❌ ${json.error}` : t(lang, "results.ranksSaved"));
  }

  return (
    <main className="container">
      <div className="card">
        <div className="headerRow">
          <h1 className="h1">{t(lang, "results.title")}</h1>
          <div className="btnRow">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <a href="/admin" style={{ textDecoration: "none" }}>← {t(lang, "common.admin")}</a>
          </div>
        </div>

        {!isAuthed ? (
          <form onSubmit={authenticate} style={{ marginTop: 14 }}>
            <label style={{ fontWeight: 700 }}>{t(lang, "common.enterPin")}</label>
            <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
              <input
                className="input"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={{ width: 180 }}
              />
              <button className="btnPrimary" type="submit">
                {t(lang, "common.continue")}
              </button>
            </div>
          </form>
        ) : (
          <>
            {finals.length !== 25 && (
              <p className="p error">{t(lang, "results.incompleteStartOrder")}</p>
            )}

            <table className="table">
              <thead>
                <tr>
                  <th className="th">{t(lang, "common.startNo")}</th>
                  <th className="th">Land</th>
                  <th className="th">{t(lang, "common.rank")}</th>
                </tr>
              </thead>
              <tbody>
                {finals.map((c) => (
                  <tr key={c.id}>
                    <td className="td">
                      <div className="rowTop">
                        <div className="countryName">{c.name}</div>
                        <div className="startNo">#{c.start_order}</div>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                        <div className="muted" style={{ fontWeight: 700 }}>{t(lang, "common.rank")}</div>
                        <input
                          className="input"
                          type="number"
                          min={1}
                          max={25}
                          value={ranks[c.id]}
                          onChange={(e) =>
                            setRanks((prev) => ({
                              ...prev,
                              [c.id]: e.target.value === "" ? "" : Number(e.target.value),
                            }))
                          }
                          style={{ width: 130 }}
                        />
                      </div>
                    </td>
                    <td className="td" />
                    <td className="td" />
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="btnRow">
              <button className="btnPrimary" onClick={save}>
                {t(lang, "common.save")}
              </button>
              <a className="btnGreen" href="/overview">
                {t(lang, "results.toOverview")}
              </a>
            </div>
          </>
        )}

        {msg && <p className="p">{msg}</p>}
      </div>
    </main>
  );
}
