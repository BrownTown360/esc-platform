import { headers } from "next/headers";
import { redirect } from "next/navigation";
import ProfileHomeClient from "./_components/ProfileHomeClient";

const COOKIE_NAME = "esc_admin_bypass";
const FINAL_DATE = new Date("2026-05-16T21:00:00+02:00");

function hasBypassCookie(cookieHeader: string): boolean {
  return cookieHeader
    .split(";")
    .map((p) => p.trim())
    .some((p) => p === `${COOKIE_NAME}=1`);
}

export default async function Page() {
  const now = new Date();

  const h = await headers();
  const cookieHeader = h.get("cookie") ?? "";
  const bypass = hasBypassCookie(cookieHeader);

  if (now < FINAL_DATE && !bypass) {
    redirect("/countdown");
  }

  return <ProfileHomeClient />;
}