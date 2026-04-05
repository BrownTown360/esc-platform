"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/useLanguage";
import { t } from "@/lib/i18n";
import LanguageSwitcher from "../_components/LanguageSwitcher";

type Country = { id: number; name: string; start_order: number | null };
type EventRow = { id: string; name: string };

const SS_PIN = "esc_admin_pin";

export default function AdminPage() {
  const [event, setEvent] = useState<EventRow | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [pin, setPin] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [order, setOrder] = useState<Record<number, number | "">>({});
  const [msg, setMsg] = useState("");
  const { lang, setLang } = useLanguage();

  const byName = useMemo(() => [...countries].sort((a, b) => a.name.localeCompare(b.name)), [countries]);

  useEffect(() => {
    const savedPin = sessionStorage.getItem(SS_PIN);
    if (savedPin) {
      setPin(savedPin);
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
        .select("id,name,start_order")
        .eq("event_id", evJson.event.id);

      if (error) {
        setMsg(error.message);
        return;
      }
      setCountries(data ?? []);

      const map: Record<number, number | ""> = {};
      (data ?? []).forEach((c) => (map[c.id] = c.start_order ?? ""));
      setOrder(map);
    })();
  }, []);

  async function authenticate(e: React.FormEvent) {
    e.preventDefault();
    if (!pin.trim()) return;
    sessionStorage.setItem(SS_PIN, pin.trim());
    setIsAuthed(true);
    setMsg(t(lang, "admin.pinSet"));
  }

  function validateOrder(): string | null {
    const vals = Object.values(order).filter((v) => v !== "") as number[];
    const set = new Set(vals);

    if (vals.some((v) => v < 1 || v > 26)) return t(lang, "admin.startOrderErrorRange");
    if (set.size !== vals.length) return t(lang, "admin.startOrderErrorDuplicate");
    if (set.size !== 26) return `${set.size}/26`;
    return null;
  }

  async function saveStartOrder() {
    if (!event) return;
    const err = validateOrder();
    if (err) {
      setMsg(`❌ ${err}`);
      return;
    }

    setMsg("...");

    const startOrderByCountryId: Record<string, number | null> = {};
    for (const c of countries) {
      const v = order[c.id];
      startOrderByCountryId[String(c.id)] = v === "" ? null : Number(v);
    }

    const res = await fetch("/api/admin/start-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pin, eventId: event.id, startOrderByCountryId }),
    });

    const json = await res.json();
    setMsg(json.error ? `❌ ${json.error}` : t(lang, "admin.startOrderSaved"));
  }

  async function resetEvent() {
    if (!event) return;
    if (!confirm(t(lang, "admin.resetConfirm"))) return;

    setMsg("...");

    const res = await fetch("/api/admin/reset", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pin, eventId: event.id }),
    });

    const json = await res.json();
    setMsg(json.error ? `❌ ${json.error}` : t(lang, "admin.resetDone"));
  }

  return (
    <main className="container">
      <div className="card">
        <div className="headerRow">
          <h1 className="h1">{t(lang, "admin.title")}</h1>
          <div className="btnRow">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <a href="/" style={{ textDecoration: "none" }}>← {t(lang, "common.profileSelection")}</a>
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
            <p className="p">{t(lang, "admin.startOrderIntro")}</p>

            <table className="table">
              <thead>
                <tr>
                  <th className="th">Land</th>
                  <th className="th">{t(lang, "common.startNo")}</th>
                </tr>
              </thead>
              <tbody>
                {byName.map((c) => (
                  <tr key={c.id}>
                    <td className="td">
                      <div className="rowTop">
                        <div className="countryName">{c.name}</div>
                        <div className="startNo">{t(lang, "common.startNo")}</div>
                      </div>
                      <input
                        className="input"
                        type="number"
                        min={1}
                        max={26}
                        value={order[c.id]}
                        onChange={(e) =>
                          setOrder((prev) => ({
                            ...prev,
                            [c.id]: e.target.value === "" ? "" : Number(e.target.value),
                          }))
                        }
                        style={{ width: 130 }}
                      />
                    </td>
                    <td className="td" />
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="btnRow">
              <button className="btnPrimary" onClick={saveStartOrder}>
                {t(lang, "admin.saveStartOrder")}
              </button>
              <a className="btnGreen" href="/results">
                {t(lang, "admin.enterResults")}
              </a>
              <a className="btnBlue" href="/overview">
                {t(lang, "admin.openOverview")}
              </a>
              <button className="btn" onClick={resetEvent}>
                {t(lang, "common.eventReset")}
              </button>
            </div>
          </>
        )}

        {msg && <p className="p">{msg}</p>}
      </div>
    </main>
  );
}
