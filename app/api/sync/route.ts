import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { validateBackupPayload } from "@/lib/backup";
import { getUserWorkspace, saveUserWorkspace } from "@/lib/server-store";

export async function GET() {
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
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to sync trips to the server." },
      { status: 401 },
    );
  }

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
