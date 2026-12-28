import { NextResponse } from "next/server";
import { sessionCookieOptions, signSessionToken } from "@/lib/auth";
import { authenticateUser } from "@/lib/server-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message ?? "Invalid email or password." },
        { status: 401 },
      );
    }
    const displayName =
      (data.user.user_metadata?.name as string) ||
      data.user.email?.split("@")[0] ||
      "Traveler";
    return NextResponse.json({
      user: {
        userId: data.user.id,
        email: data.user.email ?? email,
        name: displayName,
      },
    });
  }

  const result = await authenticateUser({ email, password });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const token = signSessionToken(result.user);
  const response = NextResponse.json({ user: result.user });
  response.cookies.set({
    ...sessionCookieOptions(),
    value: token,
  });
  return response;
}
