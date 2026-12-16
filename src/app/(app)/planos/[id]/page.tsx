import { DetalhePlano } from "@/presentation/planos/DetalhePlano";

export default async function PaginaPlano({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalhePlano planoId={id} />;
}
