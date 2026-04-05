import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { requirePin } from "../_util";

type Body = { pin: string; eventId: string };

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const pinCheck = requirePin(body.pin);
  if (!pinCheck.ok) return NextResponse.json({ error: pinCheck.message }, { status: pinCheck.status });

  const { error: vErr } = await supabaseServer
    .from("participant_votes")
    .delete()
    .eq("event_id", body.eventId);

  if (vErr) return NextResponse.json({ error: vErr.message }, { status: 500 });

  const { error: cErr } = await supabaseServer
    .from("countries")
    .update({ start_order: null, esc_rank: null })
    .eq("event_id", body.eventId);

  if (cErr) return NextResponse.json({ error: cErr.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
