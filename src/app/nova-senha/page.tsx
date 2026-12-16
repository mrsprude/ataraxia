import { FormNovaSenha } from "@/presentation/acesso/FormNovaSenha";

// Aberta pelo link "criar nova senha" do email (a rota /auth/callback já fez o login).
export default function NovaSenha() {
  return <FormNovaSenha />;
}
