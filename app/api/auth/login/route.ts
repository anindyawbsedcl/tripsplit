import { NextResponse } from "next/server";
import { sessionCookieOptions, signSessionToken } from "@/lib/auth";
import { authenticateUser } from "@/lib/server-store";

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
