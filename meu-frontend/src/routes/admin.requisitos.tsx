import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { PageHeader, useAction } from '#/components/admin'
import { EmptyState, FormField, Modal } from '#/components/comum'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { vagasGestaoQuery } from '#/lib/queries'
import { requisitoSchema } from '#/lib/schemas'
import { normalize, plural } from '#/lib/utils'
import { createRequisito, deleteRequisito } from '#/server/functions'

export const Route = createFileRoute('/admin/requisitos')({
  loader: ({ context }) => context.queryClient.ensureQueryData(vagasGestaoQuery),
  head: () => ({ meta: [{ title: 'Requisitos | Minha Vaga' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminRequisitos,
})

function AdminRequisitos() {
  const { data: vagas } = useSuspenseQuery(vagasGestaoQuery)
  const action = useAction()
  const [q, setQ] = useState('')
  const [novo, setNovo] = useState(false)
  const term = normalize(q.trim())

  const grupos = vagas
    .map((v) => ({
      vaga: v,
      requisitos: v.requisitos.filter((r) => !term || normalize(`${r.requisito} ${v.titulo} ${v.empresa.nome}`).includes(term)),
    }))
    .filter((g) => g.requisitos.length > 0)
    .sort((a, b) => a.vaga.titulo.localeCompare(b.vaga.titulo, 'pt'))

  const total = vagas.reduce((t, v) => t + v.requisitos.length, 0)

  return (
    <>
      <PageHeader
        title="Requisitos"
        description="Consulta e atualiza os requisitos e qualificações de cada vaga. Também podem ser geridos dentro de cada vaga."
        action={<Button onClick={() => setNovo(true)} disabled={vagas.length === 0}><Plus className="size-4" />Adicionar requisito</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-sm sm:flex-1">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Procurar requisito" placeholder="Procurar requisito, vaga ou empresa" value={q} onChange={(e) => setQ(e.target.value)} className="bg-card pl-9" />
        </div>
        <p className="text-sm text-muted-foreground">{plural(total, 'requisito em', 'requisitos em')} {plural(vagas.length, 'vaga', 'vagas')}</p>
      </div>

      {vagas.length === 0 ? (
        <EmptyState title="Ainda não há vagas">
          <Button asChild variant="outline" className="bg-card"><Link to="/admin/vagas">Ir para Vagas</Link></Button>
        </EmptyState>
      ) : grupos.length === 0 ? (
        <EmptyState title={total === 0 ? 'Ainda não há requisitos' : 'Nenhum requisito com esta pesquisa'}>
          {total === 0 ? 'Adicione requisitos às vagas para ajudar os candidatos a avaliar se se devem candidatar.' : <Button variant="outline" onClick={() => setQ('')}>Limpar pesquisa</Button>}
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {grupos.map(({ vaga, requisitos }) => (
            <li key={vaga.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold break-words">{vaga.titulo}</h2>
                  <p className="text-sm text-muted-foreground">{vaga.empresa.nome} · {vaga.empresa.localidade} · {vaga.status === 'PREENCHIDA' ? 'Preenchida' : 'Disponível'}</p>
                </div>
                <Button asChild size="sm" variant="outline" className="h-9 bg-card"><Link to="/admin/vagas">Gerir vaga</Link></Button>
              </div>
              <ul className="divide-y divide-border">
                {requisitos.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                    <span className="min-w-0 break-words">{r.requisito}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remover requisito ${r.requisito}`}
                      onClick={() => action(() => deleteRequisito({ data: r.id }), 'Requisito removido.')}
                    >
                      <Trash2 className="size-4" />Remover
                    </Button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <Modal open={novo} onClose={() => setNovo(false)} title="Adicionar requisito" description="Escolha a vaga e escreva o requisito ou qualificação.">
        <NovoRequisitoForm vagas={vagas.map((v) => ({ id: v.id, titulo: v.titulo, empresa: v.empresa.nome }))} onDone={() => setNovo(false)} />
      </Modal>
    </>
  )
}

function NovoRequisitoForm({ vagas, onDone }: { vagas: { id: number; titulo: string; empresa: string }[]; onDone: () => void }) {
  const action = useAction()
  const [vagaId, setVagaId] = useState('')
  const [requisito, setRequisito] = useState('')
  const [error, setError] = useState<string>()
  const [erroVaga, setErroVaga] = useState<string>()
  const [busy, setBusy] = useState(false)

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const id = Number(vagaId)
        if (!Number.isInteger(id) || id < 1) return setErroVaga('Escolha a vaga.')
        setErroVaga(undefined)
        const parsed = requisitoSchema.safeParse({ vagaId: id, requisito })
        if (!parsed.success) return setError(parsed.error.issues[0]?.message)
        setError(undefined)
        setBusy(true)
        const res = await action(() => createRequisito({ data: parsed.data }), 'Requisito adicionado.')
        setBusy(false)
        if (res.ok) onDone()
      }}
    >
      <FormField label="Vaga" error={erroVaga}>
        <NativeSelect value={vagaId} onChange={(e) => { setVagaId(e.target.value); setErroVaga(undefined) }}>
          <NativeSelectOption value="">Escolha a vaga</NativeSelectOption>
          {vagas.map((v) => <NativeSelectOption key={v.id} value={v.id}>{v.titulo} — {v.empresa}</NativeSelectOption>)}
        </NativeSelect>
      </FormField>
      <FormField label="Requisito" hint="Ex.: Experiência mínima de 2 anos na função." error={error}>
        <Input value={requisito} onChange={(e) => { setRequisito(e.target.value); setError(undefined) }} />
      </FormField>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? 'A adicionar…' : 'Adicionar requisito'}</Button>
    </form>
  )
}
