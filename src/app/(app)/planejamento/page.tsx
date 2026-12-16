import { CabecalhoPagina, EmBreve } from "@/presentation/EmBreve";

export default function Planejamento() {
  return (
    <>
      <CabecalhoPagina rotulo="Sua semana" titulo="Planejamento" />
      <EmBreve etapa="etapa 4">Defina quanto tempo e quais planos estudar em cada dia da semana.</EmBreve>
    </>
  );
}
