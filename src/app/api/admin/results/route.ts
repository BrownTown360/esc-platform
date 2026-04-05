import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { requirePin } from "../_util";

type Body = {
  pin: string;
  eventId: string;
  rankByCountryId: Record<string, number>;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const pinCheck = requirePin(body.pin);
  if (!pinCheck.ok) return NextResponse.json({ error: pinCheck.message }, { status: pinCheck.status });

  const values = Object.values(body.rankByCountryId);
  const set = new Set(values);

  if (values.some(v => v < 1 || v > 26)) {
    return NextResponse.json({ error: "Ränge müssen 1..26 sein." }, { status: 400 });
  }
  if (set.size !== values.length) {
    return NextResponse.json({ error: "Doppelte Ränge gefunden." }, { status: 400 });
  }
  if (set.size !== 26) {
    return NextResponse.json({ error: `Es wurden ${set.size} Ränge vergeben – erwartet: 26.` }, { status: 400 });
  }

  for (const [countryId, esc_rank] of Object.entries(body.rankByCountryId)) {
    const { error } = await supabaseServer
      .from("countries")
      .update({ esc_rank })
      .eq("id", Number(countryId))
      .eq("event_id", body.eventId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
