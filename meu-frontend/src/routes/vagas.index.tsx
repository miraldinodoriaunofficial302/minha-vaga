import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { z } from 'zod'
import { EmptyState } from '#/components/comum'
import { Site } from '#/components/site'
import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '#/components/ui/input-group'
import { VagaRow } from '#/components/vaga-row'
import { vagasQuery } from '#/lib/queries'
import { normalize, plural } from '#/lib/utils'

export const Route = createFileRoute('/vagas/')({
  validateSearch: z.object({
    q: z.string().optional().catch(undefined),
    local: z.string().optional().catch(undefined),
    categoria: z.string().optional().catch(undefined),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(vagasQuery),
  head: () => ({
    meta: [
      { title: 'Vagas de emprego em Angola | Minha Vaga' },
      { name: 'description', content: 'Explora oportunidades de emprego em Angola por função, empresa, categoria e localidade. Candidata-te diretamente às empresas.' },
    ],
  }),
  component: Vagas,
})

function Vagas() {
  const { data: vagas } = useSuspenseQuery(vagasQuery)
  const { q = '', local, categoria } = Route.useSearch()
  const navigate = Route.useNavigate()
  const set = (next: { q?: string; local?: string; categoria?: string }) =>
    navigate({ search: (s) => ({ ...s, ...next }), replace: true, resetScroll: false })

  const locais = new Map<string, number>()
  for (const v of vagas) locais.set(v.empresa.localidade, (locais.get(v.empresa.localidade) ?? 0) + 1)
  const zonas = [[undefined, vagas.length] as const, ...[...locais].sort((a, b) => b[1] - a[1])]

  const categorias = new Map<string, number>()
  for (const v of vagas) if (v.categoria) categorias.set(v.categoria, (categorias.get(v.categoria) ?? 0) + 1)
  const areas = [...categorias].sort((a, b) => b[1] - a[1])

  const term = normalize(q.trim())
  const filtered = vagas
    .filter((v) => !local || v.empresa.localidade === local)
    .filter((v) => !categoria || v.categoria === categoria)
    .filter((v) =>
      !term ||
      normalize(
        [v.titulo, v.descricao, v.empresa.nome, v.empresa.localidade, v.tipo ?? '', v.categoria ?? '', v.responsabilidades ?? '', ...v.requisitos.map((r) => r.requisito)].join(' '),
      ).includes(term),
    )
    .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())

  return (
    <Site>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-extrabold sm:text-5xl">Oportunidades de emprego</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Explora as vagas disponíveis em Angola, lê os detalhes e candidata-te diretamente à empresa.</p>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6 max-w-2xl">
          <InputGroup className="h-12 bg-card">
            <InputGroupAddon><Search className="size-5" /></InputGroupAddon>
            <InputGroupInput
              type="search"
              value={q}
              onChange={(e) => set({ q: e.target.value || undefined })}
              placeholder="Função, empresa, categoria ou requisito"
              aria-label="Procurar vagas"
              className="h-full text-base md:text-base"
            />
          </InputGroup>
        </form>
        {locais.size > 1 && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por localidade">
            {zonas.map(([nome, total]) => (
              <Button key={nome ?? 'todas'} variant={local === nome ? 'default' : 'outline'} className={local === nome ? '' : 'bg-card'} aria-pressed={local === nome} onClick={() => set({ local: nome })}>
                {nome ?? 'Todas as zonas'} <span className="tabular-nums opacity-70">{total}</span>
              </Button>
            ))}
          </div>
        )}
        {areas.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por área ou categoria">
            <span className="text-sm font-semibold text-muted-foreground">Área:</span>
            <Button variant={!categoria ? 'default' : 'outline'} className={!categoria ? '' : 'bg-card'} aria-pressed={!categoria} onClick={() => set({ categoria: undefined })}>
              Todas <span className="tabular-nums opacity-70">{vagas.length}</span>
            </Button>
            {areas.map(([nome, total]) => (
              <Button key={nome} variant={categoria === nome ? 'default' : 'outline'} className={categoria === nome ? '' : 'bg-card'} aria-pressed={categoria === nome} onClick={() => set({ categoria: nome === categoria ? undefined : nome })}>
                {nome} <span className="tabular-nums opacity-70">{total}</span>
              </Button>
            ))}
          </div>
        )}

        <h2 className="mt-10 mb-4 text-xl font-bold" aria-live="polite">
          {plural(filtered.length, 'oportunidade disponível', 'oportunidades disponíveis')}
          {categoria ? ` em ${categoria}` : ''}
          {local ? ` — ${local}` : ''}
        </h2>
        {filtered.length > 0 ? (
          <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <ul className="divide-y">{filtered.map((v) => <VagaRow key={v.id} vaga={v} />)}</ul>
          </Card>
        ) : vagas.length === 0 ? (
          <EmptyState title="Ainda não há vagas publicadas">Volte mais tarde. As novas oportunidades aparecem aqui assim que forem verificadas.</EmptyState>
        ) : (
          <EmptyState title="Nenhuma vaga com estes filtros">
            <Button variant="outline" onClick={() => set({ q: undefined, local: undefined, categoria: undefined })}>Limpar filtros</Button>
          </EmptyState>
        )}
      </div>
    </Site>
  )
}
