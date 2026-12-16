import { NextResponse } from "next/server";
import { createClient } from "@/infrastructure/supabase/server";

// Destino dos links enviados por email (confirmar cadastro e criar nova senha).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/inicio";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const seguro = next.startsWith("/") && !next.startsWith("//") ? next : "/inicio";
      return NextResponse.redirect(`${origin}${seguro}`);
    }
  }
  return NextResponse.redirect(`${origin}/entrar?erro=link`);
}
