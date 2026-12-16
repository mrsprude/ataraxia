// URL e chave pública (Publishable key) do Supabase. Nunca a Secret key.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_CHAVE_PUBLICA = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false enquanto o .env.local (ou as variáveis da Vercel) não estiverem preenchidos. */
export const supabaseConfigurado = SUPABASE_URL !== "" && SUPABASE_CHAVE_PUBLICA !== "";
