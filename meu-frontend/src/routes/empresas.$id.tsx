import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeft, MapPin } from 'lucide-react'
import { Site } from '#/components/site'
import { RevelarContacto } from '#/components/revelar-contacto'
import { EmptyState, Monogram } from '#/components/comum'
import { empresaQuery } from '#/lib/queries'

export const Route = createFileRoute('/empresas/$id')({
  loader: async ({ context, params }) => {
    const id = Number(params.id)
    if (!Number.isInteger(id) || id < 1) throw notFound()
    const empresa = await context.queryClient.ensureQueryData(empresaQuery(id))
    if (!empresa) throw notFound()
    return { nome: empresa.nome }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.nome ?? 'Empresa'} | Minha Vaga` }] }),
  component: EmpresaPage,
})

function EmpresaPage() {
  const id = Number(Route.useParams().id)
  const { data: empresa } = useSuspenseQuery(empresaQuery(id))
  if (!empresa) return null
  const abertas = empresa.vagas.filter((v) => v.status === 'DISPONIVEL')

  return (
    <Site>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link to="/empresas" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" /> Todas as empresas
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_24rem]">
          <div className="min-w-0">
            <Monogram nome={empresa.nome} className="size-16 text-2xl" />
            <h1 className="mt-4 text-3xl font-extrabold break-words sm:text-5xl">{empresa.nome}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
              <span className="flex items-center gap-1.5"><MapPin className="size-4" />{empresa.localidade}</span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">Empresa verificada</span>
            </p>
            <p className="mt-5 max-w-[68ch] leading-relaxed whitespace-pre-line">{empresa.descricao}</p>
            <h2 className="mt-10 mb-3 text-2xl font-bold">Vagas abertas</h2>
            {abertas.length === 0 ? (
              <EmptyState title="Sem vagas abertas neste momento" />
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {abertas.map((v) => (
                  <li key={v.id}>
                    <Link to="/vagas/$id" params={{ id: String(v.id) }} className="block px-5 py-4 hover:bg-secondary/50">
                      <span className="block font-display text-lg font-bold">{v.titulo}</span>
                      <span className="line-clamp-2 text-sm text-muted-foreground">{v.descricao}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <RevelarContacto key={empresa.id} de="empresas" id={empresa.id} temContacto={empresa.temContacto} temTelefone={empresa.temTelefone} assunto={`Candidatura — ${empresa.nome}`} mensagem={`Olá,\n\nVi a ${empresa.nome} na Minha Vaga e gostaria de saber mais sobre as oportunidades de emprego disponíveis.\n\nEnvio o meu currículo em anexo para apreciação.\n\nCom os melhores cumprimentos,\n[O TEU NOME]`} />
          </aside>
        </div>
      </div>
    </Site>
  )
}
