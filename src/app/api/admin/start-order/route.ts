import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { requirePin } from "../_util";

type Body = {
  pin: string;
  eventId: string;
  startOrderByCountryId: Record<string, number | null>;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const pinCheck = requirePin(body.pin);
  if (!pinCheck.ok) return NextResponse.json({ error: pinCheck.message }, { status: pinCheck.status });

  const values = Object.values(body.startOrderByCountryId).filter(v => v !== null) as number[];
  const set = new Set(values);

  if (values.some(v => v < 1 || v > 25)) {
    return NextResponse.json({ error: "Startnummern müssen 1..25 sein." }, { status: 400 });
  }
  if (set.size !== values.length) {
    return NextResponse.json({ error: "Doppelte Startnummern gefunden." }, { status: 400 });
  }
  if (set.size !== 25) {
    return NextResponse.json({ error: `Es wurden ${set.size} Startnummern vergeben – erwartet: 25.` }, { status: 400 });
  }

  for (const [countryId, start_order] of Object.entries(body.startOrderByCountryId)) {
    const { error } = await supabaseServer
      .from("countries")
      .update({ start_order })
      .eq("id", Number(countryId))
      .eq("event_id", body.eventId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
