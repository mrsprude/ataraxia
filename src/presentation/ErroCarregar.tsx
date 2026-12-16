// Mensagem quando o perfil não pôde ser lido (em vez de um loop de redirecionamentos).
export function ErroCarregar({ detalhe }: { detalhe: string }) {
  return (
    <div className="acesso">
      <section className="card acesso-caixa">
        <h1>Não foi possível carregar o seu espaço</h1>
        <p className="error">{detalhe}</p>
        <p className="muted">Tente de novo em instantes. Se o erro continuar, confira se a migration 001 foi rodada no Supabase.</p>
        <form action="/auth/sair" method="post">
          <button className="ghost" type="submit">Sair</button>
        </form>
      </section>
    </div>
  );
}
