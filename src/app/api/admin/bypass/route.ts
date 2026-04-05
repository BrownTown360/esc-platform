import { NextResponse } from "next/server";

const COOKIE_NAME = "esc_admin_bypass";
const FINAL_DATE = new Date("2026-05-16T21:00:00+02:00");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const pin = String(body?.pin ?? "").trim();

  const adminPin = process.env.ADMIN_PIN;
  if (!adminPin) {
    return NextResponse.json({ error: "ADMIN_PIN fehlt auf dem Server." }, { status: 500 });
  }

  if (pin !== adminPin) {
    return NextResponse.json({ error: "Falscher PIN." }, { status: 401 });
  }

  const now = new Date();
  const maxAgeSeconds = Math.max(60, Math.floor((FINAL_DATE.getTime() - now.getTime()) / 1000) + 6 * 3600);

  const res = NextResponse.json({ ok: true });

  res.cookies.set(COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });

  return res;
}