import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarCheck, Check, MessageSquareText, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { PageHeader, useAction } from '#/components/admin'
import { EmptyState, FormField, Modal, StatusTag, VerifyTag } from '#/components/comum'
import { PromptField } from '#/components/prompt-field'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { empresasGestaoQuery, vagasGestaoQuery } from '#/lib/queries'
import { promptSchema, requisitoSchema, telefoneSchema, vagaSchema } from '#/lib/schemas'
import type { EmpresaGestao, VagaGestao } from '#/lib/types'
import {
  cn,
  dataParaInput,
  estaExpirada,
  formatarDataCurta,
  formatPhone,
  normalize,
  plural,
} from '#/lib/utils'
import {
  confirmarVaga,
  createContacto,
  createRequisito,
  createVaga,
  deleteContacto,
  deleteRequisito,
  deleteVaga,
  updatePrompt,
  updateVaga,
  verificarContacto,
} from '#/server/functions'

export const Route = createFileRoute('/admin/vagas')({
  validateSearch: z.object({ nova: z.boolean().optional().catch(undefined) }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(empresasGestaoQuery), context.queryClient.ensureQueryData(vagasGestaoQuery)]),
  component: AdminVagas,
})

type Filtro = 'TODAS' | 'DISPONIVEL' | 'PREENCHIDA' | 'EXPIRADA'

function AdminVagas() {
  const { data: empresas } = useSuspenseQuery(empresasGestaoQuery)
  const { data: vagasGestao } = useSuspenseQuery(vagasGestaoQuery)
  const { nova } = Route.useSearch()
  const navigate = Route.useNavigate()
  const action = useAction()
  const [filtro, setFiltro] = useState<Filtro>('TODAS')
  const [q, setQ] = useState('')
  const [editarDe, setEditarDe] = useState<VagaGestao | null>(null)
  const [promptDe, setPromptDe] = useState<VagaGestao | null>(null)
  const [requisitoDe, setRequisitoDe] = useState<VagaGestao | null>(null)
  const [contactoDe, setContactoDe] = useState<VagaGestao | null>(null)

  const contar = (f: Filtro) =>
    vagasGestao.filter((v) => {
      if (f === 'TODAS') return true
      if (f === 'EXPIRADA') return v.status === 'DISPONIVEL' && estaExpirada(v)
      if (f === 'DISPONIVEL') return v.status === 'DISPONIVEL' && !estaExpirada(v)
      return v.status === f
    }).length

  const vagas = vagasGestao
    .filter((v) => {
      if (filtro === 'TODAS') return true
      if (filtro === 'EXPIRADA') return v.status === 'DISPONIVEL' && estaExpirada(v)
      if (filtro === 'DISPONIVEL') return v.status === 'DISPONIVEL' && !estaExpirada(v)
      return v.status === filtro
    })
    .filter((v) => normalize(`${v.titulo} ${v.empresa.nome} ${v.categoria ?? ''} ${v.tipo ?? ''}`).includes(normalize(q)))
    .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())

  const abrir = (open: boolean) => navigate({ search: { nova: open || undefined }, replace: true })

  // Mantém os modais abertos com os dados frescos depois de cada alteração.
  const fresco = (id: number | undefined) => vagasGestao.find((v) => v.id === id) ?? null

  return (
    <>
      <PageHeader
        title="Vagas"
        description="Publique oportunidades, edite conteúdo, controle a validade e prepare a mensagem de candidatura."
        action={<Button onClick={() => abrir(true)}><Plus className="size-4" />Publicar vaga</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1" role="group" aria-label="Filtrar por estado">
          {([
            ['TODAS', 'Todas'],
            ['DISPONIVEL', 'Disponíveis'],
            ['PREENCHIDA', 'Preenchidas'],
            ['EXPIRADA', 'Expiradas'],
          ] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={filtro === v} onClick={() => setFiltro(v)} className={cn('flex-1 rounded-md px-3 py-1.5 text-sm font-semibold whitespace-nowrap', filtro === v ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground')}>
              {label} <span className="tabular-nums opacity-70">{contar(v)}</span>
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Procurar vaga" placeholder="Procurar vaga ou empresa" value={q} onChange={(e) => setQ(e.target.value)} className="bg-card pl-9" />
        </div>
      </div>

      {vagas.length === 0 ? (
        <EmptyState title="Nenhuma vaga para mostrar">Publique uma vaga ou ajuste o filtro.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {vagas.map((v) => {
            const expirada = v.status === 'DISPONIVEL' && estaExpirada(v)
            const visivel = v.status === 'DISPONIVEL' && !expirada && v.empresa.verificada
            const publicada = formatarDataCurta(v.dataPublicacao)
            const validade = formatarDataCurta(v.dataValidade)
            const confirmada = formatarDataCurta(v.confirmadaEm)
            return (
              <li key={v.id} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to="/vagas/$id" params={{ id: String(v.id) }} className="font-display text-lg font-bold break-words hover:text-primary">{v.titulo}</Link>
                      <StatusTag status={expirada ? 'EXPIRADA' : v.status} />
                      {!v.empresa.verificada && <VerifyTag ok={false}>Empresa por verificar</VerifyTag>}
                      {visivel && <span className="text-xs font-semibold text-primary">· Visível no site</span>}
                      {!visivel && v.status === 'DISPONIVEL' && !expirada && <span className="text-xs font-semibold text-muted-foreground">· Oculto até a empresa ser verificada</span>}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {v.empresa.nome} · {v.empresa.localidade}
                      {v.categoria ? ` · ${v.categoria}` : ''}{v.tipo ? ` · ${v.tipo}` : ''}
                    </p>
                    <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>Publicada a {publicada || '—'}</span>
                      <span>{validade ? `Validade: ${validade}` : 'Sem data de validade'}</span>
                      {confirmada && <span>Validade confirmada em {confirmada}</span>}
                      <span>{plural(v.requisitos.length, 'requisito', 'requisitos')}</span>
                      {v.contactos && v.contactos.length > 0 && <span>{plural(v.contactos.length, 'contacto próprio', 'contactos próprios')}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:max-w-[34rem] lg:justify-end">
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setEditarDe(v)}><Pencil className="size-4" />Editar</Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setPromptDe(v)}><MessageSquareText className="size-4" />Mensagem</Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setRequisitoDe(v)}><Plus className="size-4" />Requisitos</Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setContactoDe(v)}><Plus className="size-4" />Contactos da vaga</Button>
                    {v.status === 'DISPONIVEL' && (
                      <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => action(() => confirmarVaga({ data: { id: v.id } }), 'Validade da vaga confirmada.')}>
                        <CalendarCheck className="size-4" />Ainda válida
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 bg-card"
                      onClick={() =>
                        v.status === 'DISPONIVEL'
                          ? action(() => confirmarVaga({ data: { id: v.id, status: 'PREENCHIDA' } }), 'Vaga marcada como preenchida. Deixou de aparecer no site.')
                          : action(() => confirmarVaga({ data: { id: v.id, status: 'DISPONIVEL' } }), 'Vaga marcada como disponível.')
                      }
                    >
                      {v.status === 'DISPONIVEL' ? 'Marcar preenchida' : 'Reabrir vaga'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Eliminar vaga ${v.titulo}`}
                      onClick={() => {
                        if (!window.confirm(`Eliminar a vaga "${v.titulo}"? Esta ação não pode ser revertida.`)) return
                        void action(() => deleteVaga({ data: v.id }), 'Vaga eliminada.')
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={!!nova} onClose={() => abrir(false)} title="Publicar vaga" description="A vaga só aparece no site quando a empresa estiver verificada e a validade estiver em vigor.">
        {empresas.length === 0 ? (
          <p>Primeiro <Link to="/admin/empresas" className="font-semibold text-primary underline">registe uma empresa</Link>.</p>
        ) : (
          <VagaForm empresas={empresas} onDone={() => abrir(false)} />
        )}
      </Modal>

      <Modal open={!!editarDe} onClose={() => setEditarDe(null)} title="Editar vaga" description={editarDe?.titulo}>
        {editarDe && <VagaForm key={editarDe.id} empresas={empresas} vaga={fresco(editarDe.id) ?? editarDe} onDone={() => setEditarDe(null)} />}
      </Modal>

      <Modal open={!!requisitoDe} onClose={() => setRequisitoDe(null)} title="Requisitos da vaga" description={requisitoDe?.titulo}>
        {requisitoDe && <RequisitosModal vaga={fresco(requisitoDe.id) ?? requisitoDe} />}
      </Modal>

      <Modal open={!!contactoDe} onClose={() => setContactoDe(null)} title="Contactos específicos da vaga" description={contactoDe ? `${contactoDe.titulo} — ${contactoDe.empresa.nome}` : undefined}>
        {contactoDe && <ContactosVagaModal vaga={fresco(contactoDe.id) ?? contactoDe} />}
      </Modal>

      <Modal open={!!promptDe} onClose={() => setPromptDe(null)} title="Mensagem de candidatura" description={promptDe?.titulo}>
        {promptDe && <PromptForm key={promptDe.id} vaga={fresco(promptDe.id) ?? promptDe} onDone={() => setPromptDe(null)} />}
      </Modal>
    </>
  )
}

const formSchema = vagaSchema.extend({
  requisitos: z.array(z.object({ valor: z.string().trim().refine((v) => !v || v.length >= 3, 'Mínimo de 3 caracteres.') })),
})

function VagaForm({ empresas, vaga, onDone }: { empresas: EmpresaGestao[]; vaga?: VagaGestao; onDone: () => void }) {
  const action = useAction()
  const editar = !!vaga
  const form = useForm<z.infer<typeof formSchema>>({
    mode: 'onTouched',
    resolver: zodResolver(formSchema),
    defaultValues: vaga
      ? {
          titulo: vaga.titulo,
          empresaId: vaga.empresaId,
          descricao: vaga.descricao,
          status: vaga.status,
          prompt: vaga.prompt ?? '',
          responsabilidades: vaga.responsabilidades ?? '',
          informacoesAdicionais: vaga.informacoesAdicionais ?? '',
          categoria: vaga.categoria ?? '',
          tipo: vaga.tipo ?? '',
          dataValidade: dataParaInput(vaga.dataValidade),
          requisitos: [],
        }
      : {
          titulo: '',
          descricao: '',
          status: 'DISPONIVEL',
          prompt: '',
          responsabilidades: '',
          informacoesAdicionais: '',
          categoria: '',
          tipo: '',
          dataValidade: '',
          requisitos: [{ valor: '' }],
        },
  })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'requisitos' })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async ({ requisitos, ...dados }) => {
    if (editar) {
      const res = await action(() => updateVaga({ data: { id: vaga.id, ...dados } }), 'Vaga atualizada.')
      if (res.ok) onDone()
      return
    }
    const res = await action(() => createVaga({ data: dados }))
    if (!res.ok) return
    let falhas = 0
    for (const { valor } of requisitos) {
      if (!valor) continue
      if (!res.id) { falhas++; continue }
      const r = await action(() => createRequisito({ data: { vagaId: res.id!, requisito: valor } }))
      if (!r.ok) falhas++
    }
    if (falhas) toast.warning(`Vaga publicada, mas ${plural(falhas, 'requisito falhou', 'requisitos falharam')}. Adicione de novo na lista.`)
    else toast.success('Vaga publicada. Se a empresa ainda não estiver verificada, a vaga fica oculta até à verificação.')
    onDone()
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Título" error={errors.titulo?.message}>
        <Input placeholder="Ex.: Motorista de distribuição" {...form.register('titulo')} />
      </FormField>
      <FormField label="Empresa" error={errors.empresaId?.message} hint="Só empresas verificadas aparecem no site público.">
        <NativeSelect {...form.register('empresaId', { valueAsNumber: true })}>
          <NativeSelectOption value="">Escolha a empresa</NativeSelectOption>
          {empresas.map((e) => <NativeSelectOption key={e.id} value={e.id}>{e.nome}{e.verificada ? '' : ' (por verificar)'}</NativeSelectOption>)}
        </NativeSelect>
      </FormField>
      <FormField label="Descrição" error={errors.descricao?.message}>
        <Textarea rows={4} placeholder="Apresente a oportunidade e o contexto da função." {...form.register('descricao')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Área / categoria (opcional)" hint="Ajuda o candidato a filtrar por área." error={errors.categoria?.message}>
          <Input list="categorias-vaga" placeholder="Ex.: Logística e Transportes" {...form.register('categoria')} />
        </FormField>
        <FormField label="Tipo de oportunidade (opcional)" hint="Ex.: Tempo inteiro, Estágio, Temporário." error={errors.tipo?.message}>
          <Input list="tipos-vaga" placeholder="Ex.: Tempo inteiro" {...form.register('tipo')} />
        </FormField>
      </div>
      <datalist id="categorias-vaga">
        {['Logística e Transportes', 'Administração e Finanças', 'Comercial e Vendas', 'Tecnologia', 'Saúde', 'Educação', 'Construção', 'Restauração e Hotelaria', 'Indústria e Produção', 'Serviços'].map((c) => <option key={c} value={c} />)}
      </datalist>
      <datalist id="tipos-vaga">
        {['Tempo inteiro', 'Tempo parcial', 'Estágio', 'Temporário', 'Freelance', 'Remoto'].map((t) => <option key={t} value={t} />)}
      </datalist>
      <FormField label="Responsabilidades (opcional)" hint="Uma responsabilidade por linha." error={errors.responsabilidades?.message}>
        <Textarea rows={3} placeholder="Ex.: Planear rotas de distribuição&#10;Assegurar a manutenção do veículo" {...form.register('responsabilidades')} />
      </FormField>
      <FormField label="Informações adicionais (opcional)" hint="Horário, local de trabalho, documentos a apresentar, etc." error={errors.informacoesAdicionais?.message}>
        <Textarea rows={2} {...form.register('informacoesAdicionais')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Estado" error={errors.status?.message}>
          <NativeSelect {...form.register('status')}>
            <NativeSelectOption value="DISPONIVEL">Disponível</NativeSelectOption>
            <NativeSelectOption value="PREENCHIDA">Preenchida</NativeSelectOption>
          </NativeSelect>
        </FormField>
        <FormField label="Data de validade (opcional)" hint="Depois desta data a vaga deixa de aparecer no site." error={errors.dataValidade?.message}>
          <Input type="date" {...form.register('dataValidade')} />
        </FormField>
      </div>
      {!editar && (
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-sm font-semibold">Requisitos</legend>
          {fields.map((f, i) => (
            <div key={f.id}>
              <div className="flex gap-2">
                <Input aria-label={`Requisito ${i + 1}`} placeholder="Ex.: Carta de condução" {...form.register(`requisitos.${i}.valor`)} />
                <Button type="button" variant="ghost" className="h-11" aria-label={`Remover requisito ${i + 1}`} onClick={() => remove(i)}><Trash2 className="size-4" /></Button>
              </div>
              {errors.requisitos?.[i]?.valor && <p className="mt-1 text-sm text-destructive">{errors.requisitos[i].valor.message}</p>}
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => append({ valor: '' })}><Plus className="size-4" />Outro requisito</Button>
        </fieldset>
      )}
      <Controller
        control={form.control}
        name="prompt"
        render={({ field }) => (
          <PromptField
            value={field.value}
            onChange={(v) => { field.onChange(v); form.clearErrors('prompt') }}
            error={errors.prompt?.message}
            dados={async () => {
              if (!(await form.trigger(['titulo', 'empresaId', 'descricao'], { shouldFocus: true }))) return null
              const v = form.getValues()
              return {
                titulo: v.titulo,
                descricao: v.descricao,
                empresaId: v.empresaId,
                requisitos: editar ? vaga.requisitos.map((r) => r.requisito) : v.requisitos.map((r) => r.valor.trim()).filter(Boolean),
                responsabilidades: v.responsabilidades.trim() || undefined,
                informacoesAdicionais: v.informacoesAdicionais.trim() || undefined,
                categoria: v.categoria.trim() || undefined,
                tipo: v.tipo.trim() || undefined,
              }
            }}
          />
        )}
      />
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (editar ? 'A guardar…' : 'A publicar…') : editar ? 'Guardar alterações' : 'Publicar vaga'}
      </Button>
    </form>
  )
}

function PromptForm({ vaga, onDone }: { vaga: VagaGestao; onDone: () => void }) {
  const action = useAction()
  const [prompt, setPrompt] = useState(vaga.prompt ?? '')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const parsed = promptSchema.safeParse(prompt)
        if (!parsed.success) return setError(parsed.error.issues[0]?.message)
        setError(undefined)
        setBusy(true)
        const res = await action(() => updatePrompt({ data: { id: vaga.id, prompt: parsed.data } }), 'Mensagem de candidatura guardada.')
        setBusy(false)
        if (res.ok) onDone()
      }}
    >
      <PromptField
        value={prompt}
        onChange={(v) => { setPrompt(v); setError(undefined) }}
        error={error}
        dados={() => ({
          titulo: vaga.titulo,
          descricao: vaga.descricao,
          empresaId: vaga.empresaId,
          requisitos: vaga.requisitos.map((r) => r.requisito),
          responsabilidades: vaga.responsabilidades ?? undefined,
          informacoesAdicionais: vaga.informacoesAdicionais ?? undefined,
          categoria: vaga.categoria ?? undefined,
          tipo: vaga.tipo ?? undefined,
        })}
      />
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? 'A guardar…' : 'Guardar mensagem de candidatura'}</Button>
    </form>
  )
}

function RequisitosModal({ vaga }: { vaga: VagaGestao }) {
  const action = useAction()
  const [requisito, setRequisito] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  return (
    <div className="space-y-5">
      {vaga.requisitos.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Esta vaga ainda não tem requisitos.</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {vaga.requisitos.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <span className="min-w-0 break-words">{r.requisito}</span>
              <Button size="sm" variant="ghost" className="h-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive" aria-label={`Remover requisito ${r.requisito}`} onClick={() => action(() => deleteRequisito({ data: r.id }), 'Requisito removido.')}>
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          const parsed = requisitoSchema.safeParse({ vagaId: vaga.id, requisito })
          if (!parsed.success) return setError(parsed.error.issues[0]?.message)
          setError(undefined)
          setBusy(true)
          const res = await action(() => createRequisito({ data: parsed.data }), 'Requisito adicionado.')
          setBusy(false)
          if (res.ok) setRequisito('')
        }}
      >
        <FormField label="Novo requisito" error={error} hint="O requisito fica visível assim que a vaga estiver publicada.">
          <Input placeholder="Ex.: Experiência mínima de 2 anos" value={requisito} onChange={(e) => { setRequisito(e.target.value); setError(undefined) }} />
        </FormField>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'A adicionar…' : 'Adicionar requisito'}</Button>
      </form>
    </div>
  )
}

function ContactosVagaModal({ vaga }: { vaga: VagaGestao }) {
  const action = useAction()
  const [telefone, setTelefone] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const contactos = vaga.contactos ?? []

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Contactos usados apenas nesta vaga, além dos contactos gerais da empresa. Um contacto só aparece aos candidatos depois de verificado. A vaga continua disponível se a empresa tiver e-mail.
      </p>
      {contactos.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Sem contactos específicos para esta vaga.</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {contactos.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold tabular-nums">{formatPhone(c.telefone)}</span>
                <VerifyTag ok={!!c.verificado}>{c.verificado ? 'Verificado' : 'Por verificar'}</VerifyTag>
              </span>
              <span className="flex gap-1">
                <Button size="sm" variant="outline" className="h-8 bg-card" onClick={() => action(() => verificarContacto({ data: { id: c.id, verificado: !c.verificado } }), c.verificado ? 'Verificação removida.' : 'Contacto verificado.')}>
                  {c.verificado ? <X className="size-4" /> : <Check className="size-4" />}
                  {c.verificado ? 'Retirar' : 'Verificar'}
                </Button>
                <Button size="sm" variant="ghost" className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive" aria-label={`Eliminar contacto ${formatPhone(c.telefone)}`} onClick={() => action(() => deleteContacto({ data: c.id }), 'Contacto eliminado.')}>
                  <Trash2 className="size-4" />
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          const parsed = telefoneSchema.safeParse(telefone)
          if (!parsed.success) return setError(parsed.error.issues[0]?.message)
          setError(undefined)
          setBusy(true)
          const res = await action(() => createContacto({ data: { empresaId: vaga.empresaId, vagaId: vaga.id, telefone: Number(parsed.data) } }), 'Contacto adicionado. Verifique-o para ficar visível.')
          setBusy(false)
          if (res.ok) setTelefone('')
        }}
      >
        <FormField label="Telefone de recrutamento desta vaga" error={error}>
          <Input type="tel" inputMode="numeric" placeholder="948 394 839" value={telefone} onChange={(e) => { setTelefone(e.target.value); setError(undefined) }} />
        </FormField>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'A adicionar…' : 'Adicionar contacto à vaga'}</Button>
      </form>
    </div>
  )
}
