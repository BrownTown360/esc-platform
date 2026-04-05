import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

const EVENT_SLUG = process.env.NEXT_PUBLIC_EVENT_SLUG!;

export async function GET() {
  const { data, error } = await supabase
    .from("events")
    .select("id,slug,name")
    .eq("slug", EVENT_SLUG)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ event: data });
}
