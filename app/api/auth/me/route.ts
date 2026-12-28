import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ user: null, backend: "supabase" });
    }
    return NextResponse.json({
      user: {
        userId: user.id,
        email: user.email ?? "",
        name:
          (user.user_metadata?.name as string) ||
          user.email?.split("@")[0] ||
          "Traveler",
      },
      backend: "supabase",
    });
  }

  const user = await getSessionUser();
  return NextResponse.json({ user, backend: "local" });
}
