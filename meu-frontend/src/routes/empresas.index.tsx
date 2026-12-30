import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { MapPin } from 'lucide-react'
import { Site } from '#/components/site'
import { EmptyState, Monogram } from '#/components/comum'
import { empresasQuery } from '#/lib/queries'
import { plural } from '#/lib/utils'

export const Route = createFileRoute('/empresas/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(empresasQuery),
  head: () => ({
    meta: [
      { title: 'Empresas | Minha Vaga' },
      { name: 'description', content: 'Conhece as empresas verificadas que publicam oportunidades de emprego na Minha Vaga.' },
    ],
  }),
  component: Empresas,
})

function Empresas() {
  const { data } = useSuspenseQuery(empresasQuery)
  const empresas = [...data].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
  return (
    <Site>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold sm:text-5xl">Empresas</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Empresas verificadas que estão a publicar oportunidades em Angola. Conhece cada uma e os contactos de recrutamento disponíveis.</p>
        {empresas.length === 0 ? (
          <div className="mt-8"><EmptyState title="Ainda não há empresas registadas" /></div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {empresas.map((e) => {
              const abertas = e.vagas.filter((v) => v.status === 'DISPONIVEL').length
              return (
                <li key={e.id}>
                  <Link to="/empresas/$id" params={{ id: String(e.id) }} className="flex h-full flex-col rounded-xl border border-border bg-card p-5 hover:border-primary">
                    <Monogram nome={e.nome} />
                    <h2 className="mt-4 text-xl font-bold break-words">{e.nome}</h2>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{e.localidade}</p>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm">{e.descricao}</p>
                    <p className="mt-4 text-sm font-semibold text-primary">{abertas ? plural(abertas, 'vaga aberta', 'vagas abertas') : 'Sem vagas abertas'}</p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Site>
  )
}
