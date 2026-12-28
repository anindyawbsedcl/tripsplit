import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { validateBackupPayload } from "@/lib/backup";
import { getUserWorkspace, saveUserWorkspace } from "@/lib/server-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Trip } from "@/lib/types";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to access cloud sync." },
        { status: 401 },
      );
    }

    const { data, error } = await supabase
      .from("workspaces")
      .select("trips, active_trip_id, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ workspace: null });
    }

    return NextResponse.json({
      workspace: {
        trips: (data.trips as Trip[]) ?? [],
        activeTripId: data.active_trip_id as string,
        updatedAt: data.updated_at as string,
      },
    });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to access cloud sync." },
      { status: 401 },
    );
  }

  const workspace = await getUserWorkspace(user.userId);
  return NextResponse.json({ workspace });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const validation = validateBackupPayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const activeTripId =
    validation.payload.activeTripId &&
    validation.payload.trips.some(
      (trip) => trip.id === validation.payload.activeTripId,
    )
      ? validation.payload.activeTripId
      : validation.payload.trips[0].id;

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to sync trips to the server." },
        { status: 401 },
      );
    }

    const updatedAt = new Date().toISOString();
    const { error } = await supabase.from("workspaces").upsert(
      {
        user_id: user.id,
        trips: validation.payload.trips,
        active_trip_id: activeTripId,
        updated_at: updatedAt,
      },
      { onConflict: "user_id" },
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      updatedAt,
      tripCount: validation.payload.trips.length,
    });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to sync trips to the server." },
      { status: 401 },
    );
  }

  const saved = await saveUserWorkspace(user.userId, {
    trips: validation.payload.trips,
    activeTripId,
  });

  return NextResponse.json({
    ok: true,
    updatedAt: saved.updatedAt,
    tripCount: saved.trips.length,
  });
}
