import { CabecalhoPagina, EmBreve } from "@/presentation/EmBreve";

export default function Planos() {
  return (
    <>
      <CabecalhoPagina rotulo="O que você estuda" titulo="Planos de estudo" />
      <EmBreve etapa="etapa 3">Cadastre cada plano (Faculdade, Inglês, Pythonando…) com suas aulas ou módulos.</EmBreve>
    </>
  );
}
