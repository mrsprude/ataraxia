// Renova a sessão a cada página e manda quem não está logada para /entrar.
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_CHAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./config";

const PUBLICAS = ["/entrar", "/auth"];

function redirecionar(request: NextRequest, caminho: string, comNext: boolean) {
  const url = request.nextUrl.clone();
  const next = request.nextUrl.pathname + request.nextUrl.search;
  url.pathname = caminho;
  url.search = comNext && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  return NextResponse.redirect(url);
}

export async function atualizarSessao(request: NextRequest) {
  const caminho = request.nextUrl.pathname;
  const publica = PUBLICAS.some((p) => caminho === p || caminho.startsWith(p + "/"));

  // Sem Supabase configurado: só a tela de entrar abre (ela mostra o aviso).
  if (!supabaseConfigurado) return publica ? NextResponse.next() : redirecionar(request, "/entrar", false);

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_CHAVE_PUBLICA, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(list: { name: string; value: string; options: CookieOptions }[]) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !publica) return redirecionar(request, "/entrar", true);
  if (user && caminho === "/entrar") return redirecionar(request, "/inicio", false);
  return response;
}
