import { NextResponse } from "next/server";
import { sessionCookieOptions, signSessionToken } from "@/lib/auth";
import { registerUser } from "@/lib/server-store";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 60) {
    return NextResponse.json(
      { error: "Enter a valid display name (up to 60 characters)." },
      { status: 400 },
    );
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });
      if (createError) {
        return NextResponse.json(
          { error: createError.message },
          { status: 400 },
        );
      }

      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({ email, password });
      if (signInError || !signInData.user) {
        return NextResponse.json(
          { error: signInError?.message ?? "Account created, please sign in." },
          { status: 400 },
        );
      }

      return NextResponse.json(
        {
          user: {
            userId: signInData.user.id,
            email: signInData.user.email ?? email,
            name: (signInData.user.user_metadata?.name as string) || name,
          },
        },
        { status: 201 },
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message ?? "Could not create account." },
        { status: 400 },
      );
    }
    return NextResponse.json(
      {
        user: {
          userId: data.user.id,
          email: data.user.email ?? email,
          name: (data.user.user_metadata?.name as string) || name,
        },
      },
      { status: 201 },
    );
  }

  const result = await registerUser({ name, email, password });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const token = signSessionToken(result.user);
  const response = NextResponse.json({ user: result.user }, { status: 201 });
  response.cookies.set({
    ...sessionCookieOptions(),
    value: token,
  });
  return response;
}
