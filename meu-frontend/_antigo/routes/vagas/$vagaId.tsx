import type { Vaga } from '#/components/features/vagas/vaga.type.ts';
import { createFileRoute, Link } from '@tanstack/react-router'
import axios from 'axios';
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/vagas/$vagaId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { vagaId } = Route.useParams();
  const [vaga, setVaga] = useState<Vaga | null>(null);

  const getVaga = async () => {
    const response = await axios.get(`https://minha-vaga-backend.vercel.appvagas/${vagaId}`);
    setVaga(response.data.data);
  }

  useEffect(() => {
    getVaga();
  }, [])

  return (
    <div className="max-w-6xl mx-auto py-10 px-3 flex flex-col gap-2">
      <span>Empresa: <Link to={String(`/empresas/${vaga?.empresa.id}`)}>{vaga?.empresa.nome}</Link></span>
      <span>Vaga de: {vaga?.titulo}</span>
      <span>Descrição:</span>
      <span>{vaga?.descricao}</span>
      <span>Requisitos:</span>
      <span>{
        vaga?.requisitos.map((r, i) => (
          <span key={r.id}>{i+1}. {r.requisito}</span>
        ))
        }</span>
      <span>Contacto(s): {vaga?.empresa.contactos.map((c) => (
        <span key={c.id}>{c.telefone}</span>
      ))}</span>
    </div>
  )
}
