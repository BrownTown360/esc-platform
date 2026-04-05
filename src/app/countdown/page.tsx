"use client";

import { useEffect, useMemo, useState } from "react";

const FINAL_DATE_STR = "2026-05-16T21:00:00+02:00";
const FINAL_DATE = new Date(FINAL_DATE_STR);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function CountdownPage() {
  const [now, setNow] = useState<Date>(new Date());
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 250);
    return () => clearInterval(t);
  }, []);

  const diff = useMemo(() => {
    const ms = Math.max(0, FINAL_DATE.getTime() - now.getTime());
    const totalSeconds = Math.floor(ms / 1000);

    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds };
  }, [now]);

  async function unlock() {
    setMsg("");

    const res = await fetch("/api/admin/bypass", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pin }),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      setMsg(json.error || "Fehler beim Freischalten.");
      return;
    }

    window.location.href = "/";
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

          .center {
            text-align: center;
            margin-top: 8px;
          }

          .countGrid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin: 18px auto 6px auto;
            max-width: 720px;
          }

          .timeCard {
            border: 1px solid rgba(0,0,0,0.10);
            background: rgba(255,255,255,0.90);
            backdrop-filter: blur(6px);
            border-radius: 18px;
            padding: 14px 10px;
          }
          .timeVal {
            font-size: 34px;
            font-weight: 900;
            line-height: 1;
          }
          .timeLbl {
            margin-top: 6px;
            font-weight: 800;
            color: #555;
            font-size: 12px;
            letter-spacing: 0.6px;
            text-transform: uppercase;
          }

          @media (max-width: 650px) {
            .countGrid { grid-template-columns: 1fr 1fr; }
            .timeVal { font-size: 36px; }
          }

          .adminLink {
            margin-top: 18px;
            background: transparent;
            border: none;
            color: rgba(0,0,0,0.45);
            font-weight: 800;
            cursor: pointer;
            text-decoration: underline;
            text-underline-offset: 3px;
          }
          .adminLink:hover { color: rgba(0,0,0,0.65); }

          .pinBox {
            margin: 14px auto 0 auto;
            max-width: 340px;
            border: 1px solid rgba(0,0,0,0.10);
            border-radius: 16px;
            padding: 12px;
            background: rgba(255,255,255,0.92);
            backdrop-filter: blur(6px);
            text-align: left;
          }

          .pinRow {
            display: flex;
            gap: 10px;
            margin-top: 10px;
            flex-wrap: wrap;
          }

          .pinInput {
            flex: 1;
            min-width: 140px;
            padding: 10px;
            border-radius: 12px;
            border: 1px solid rgba(0,0,0,0.18);
          }

          .btn {
            padding: 10px 12px;
            border-radius: 12px;
            border: 1px solid rgba(0,0,0,0.18);
            background: rgba(255,255,255,0.95);
            font-weight: 900;
            cursor: pointer;
          }
          .btnPrimary {
            background: #111;
            color: #fff;
            border-color: #111;
          }

          .err { color: crimson; font-weight: 800; margin-top: 10px; }
        `}</style>

        <div className="center">
          <h1 className="h1" style={{ marginBottom: 6 }}>ESC Countdown</h1>
          <p style={{ fontWeight: 800, color: "#444", marginTop: 0 }}>
            Du musst dich noch etwas gedulden. der ESC startet in:
          </p>

          <div className="countGrid">
            <div className="timeCard">
              <div className="timeVal">{diff.days}</div>
              <div className="timeLbl">Tage</div>
            </div>
            <div className="timeCard">
              <div className="timeVal">{pad(diff.hours)}</div>
              <div className="timeLbl">Stunden</div>
            </div>
            <div className="timeCard">
              <div className="timeVal">{pad(diff.minutes)}</div>
              <div className="timeLbl">Minuten</div>
            </div>
            <div className="timeCard">
              <div className="timeVal">{pad(diff.seconds)}</div>
              <div className="timeLbl">Sekunden</div>
            </div>
          </div>

          {!pinOpen ? (
            <button className="adminLink" onClick={() => setPinOpen(true)}>
              Admin
            </button>
          ) : (
            <div className="pinBox">
              <div style={{ fontWeight: 900 }}>Admin PIN</div>
              <div className="pinRow">
                <input
                  className="pinInput"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN eingeben"
                />
                <button className="btn btnPrimary" onClick={unlock}>
                  Freischalten
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setPinOpen(false);
                    setMsg("");
                    setPin("");
                  }}
                >
                  Abbrechen
                </button>
              </div>
              {msg && <div className="err">{msg}</div>}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}