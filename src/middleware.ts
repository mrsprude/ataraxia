import type { NextRequest } from "next/server";
import { atualizarSessao } from "@/infrastructure/supabase/middleware";

export async function middleware(request: NextRequest) {
  return atualizarSessao(request);
}

export const config = {
  // /api (funções Python) valida o próprio token, então fica fora do middleware.
  // manifest.webmanifest e sw.js precisam abrir sem login (app instalável, etapa 8).
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
