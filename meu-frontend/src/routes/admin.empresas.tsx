import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Pencil, Plus, Search, ShieldCheck, ShieldX, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { PageHeader, useAction } from '#/components/admin'
import { EmptyState, FormField, Modal, Monogram, VerifyTag } from '#/components/comum'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { empresasGestaoQuery } from '#/lib/queries'
import { emailEmpresaSchema, empresaSchema, telefoneSchema } from '#/lib/schemas'
import type { EmpresaGestao } from '#/lib/types'
import { formatPhone, normalize, plural } from '#/lib/utils'
import {
  createContacto,
  createEmpresa,
  deleteContacto,
  updateEmailEmpresa,
  updateEmpresa,
  verificarContacto,
  verificarEmpresa,
} from '#/server/functions'

export const Route = createFileRoute('/admin/empresas')({
  loader: ({ context }) => context.queryClient.ensureQueryData(empresasGestaoQuery),
  component: AdminEmpresas,
})

function AdminEmpresas() {
  const { data } = useSuspenseQuery(empresasGestaoQuery)
  const action = useAction()
  const [q, setQ] = useState('')
  const [nova, setNova] = useState(false)
  const [editarDe, setEditarDe] = useState<EmpresaGestao | null>(null)
  const [emailDe, setEmailDe] = useState<EmpresaGestao | null>(null)
  const [contactoDe, setContactoDe] = useState<EmpresaGestao | null>(null)
  const empresas = data.filter((e) => normalize(`${e.nome} ${e.localidade}`).includes(normalize(q))).sort((a, b) => b.id - a.id)

  const fresco = (id: number | null) => (id == null ? null : data.find((e) => e.id === id) ?? null)
  const porVerificar = data.filter((e) => !e.verificada).length

  return (
    <>
      <PageHeader
        title="Empresas"
        description="Registe empresas, mantenha os dados institucionais e os contactos de recrutamento. Só empresas e contactos verificados aparecem no site."
        action={<Button onClick={() => setNova(true)}><Plus className="size-4" />Registar empresa</Button>}
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-sm sm:flex-1">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Procurar empresa" placeholder="Procurar por nome ou localidade" value={q} onChange={(e) => setQ(e.target.value)} className="bg-card pl-9" />
        </div>
        {porVerificar > 0 && (
          <p className="text-sm font-semibold text-foreground">
            <span className="rounded-md bg-coral-soft px-2 py-1">{plural(porVerificar, 'empresa por verificar', 'empresas por verificar')}</span>
          </p>
        )}
      </div>

      {empresas.length === 0 ? (
        <EmptyState title="Nenhuma empresa para mostrar">Registe a primeira empresa para publicar vagas.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {empresas.map((e) => {
            const gerais = e.contactos.filter((c) => c.vagaId == null)
            const especificos = e.contactos.length - gerais.length
            return (
              <li key={e.id} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 flex-1 gap-4">
                    <Monogram nome={e.nome} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {e.verificada ? (
                          <Link to="/empresas/$id" params={{ id: String(e.id) }} className="font-display text-lg font-bold break-words hover:text-primary">{e.nome}</Link>
                        ) : (
                          <span className="font-display text-lg font-bold break-words">{e.nome}</span>
                        )}
                        <VerifyTag ok={e.verificada}>{e.verificada ? 'Verificada' : 'Por verificar'}</VerifyTag>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {e.localidade} · {plural(e.vagas.length, 'vaga', 'vagas')}
                        {especificos > 0 ? ` · ${plural(especificos, 'contacto em vagas', 'contactos em vagas')}` : ''}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {gerais.length === 0 && !e.email && <span className="text-sm font-semibold text-destructive">Sem contacto geral</span>}
                        {gerais.map((c) => (
                          <span key={c.id} className="inline-flex items-center gap-1 rounded-md bg-secondary py-1 pr-1 pl-2.5 text-sm">
                            <span className="font-semibold tabular-nums">{formatPhone(c.telefone)}</span>
                            <span className={c.verificado ? 'text-xs font-semibold text-primary' : 'text-xs font-semibold text-destructive'}>{c.verificado ? 'verificado' : 'por verificar'}</span>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7"
                              aria-label={c.verificado ? `Retirar verificação de ${formatPhone(c.telefone)}` : `Verificar ${formatPhone(c.telefone)}`}
                              title={c.verificado ? 'Retirar verificação' : 'Verificar contacto'}
                              onClick={() => action(() => verificarContacto({ data: { id: c.id, verificado: !c.verificado } }), c.verificado ? 'Verificação removida.' : 'Contacto verificado.')}
                            >
                              {c.verificado ? <X className="size-3.5" /> : <Check className="size-3.5" />}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Eliminar contacto ${formatPhone(c.telefone)}`}
                              title="Eliminar contacto"
                              onClick={() => action(() => deleteContacto({ data: c.id }), 'Contacto eliminado.')}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </span>
                        ))}
                        {e.email && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1 text-sm font-semibold break-all">
                            {e.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:max-w-[28rem] lg:justify-end">
                    <Button
                      size="sm"
                      variant={e.verificada ? 'outline' : 'default'}
                      className={`h-9 ${e.verificada ? 'bg-card' : ''}`}
                      onClick={() =>
                        action(
                          () => verificarEmpresa({ data: { id: e.id, verificada: !e.verificada } }),
                          e.verificada ? 'Empresa retirada da área pública.' : 'Empresa verificada e visível ao público.',
                        )
                      }
                    >
                      {e.verificada ? <ShieldX className="size-4" /> : <ShieldCheck className="size-4" />}
                      {e.verificada ? 'Retirar verificação' : 'Verificar empresa'}
                    </Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setEditarDe(e)}><Pencil className="size-4" />Editar</Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setContactoDe(e)}><Plus className="size-4" />Telefone</Button>
                    <Button size="sm" variant="outline" className="h-9 bg-card" onClick={() => setEmailDe(e)}>{e.email ? <Pencil className="size-4" /> : <Plus className="size-4" />}E-mail</Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={nova} onClose={() => setNova(false)} title="Registar empresa" description="A empresa fica por verificar. Confirme os dados e os contactos antes de a publicar.">
        <EmpresaForm onDone={() => setNova(false)} />
      </Modal>
      <Modal open={!!editarDe} onClose={() => setEditarDe(null)} title="Editar empresa" description={editarDe?.nome}>
        {editarDe && <EmpresaEditForm key={editarDe.id} empresa={fresco(editarDe.id) ?? editarDe} onDone={() => setEditarDe(null)} />}
      </Modal>
      <Modal open={!!contactoDe} onClose={() => setContactoDe(null)} title="Adicionar telefone" description={contactoDe?.nome}>
        {contactoDe && <ContactoForm key={contactoDe.id} empresaId={contactoDe.id} onDone={() => setContactoDe(null)} />}
      </Modal>
      <Modal open={!!emailDe} onClose={() => setEmailDe(null)} title="E-mail da empresa" description={emailDe?.nome}>
        {emailDe && <EmailForm key={emailDe.id} empresa={fresco(emailDe.id) ?? emailDe} onDone={() => setEmailDe(null)} />}
      </Modal>
    </>
  )
}

const formSchema = empresaSchema.extend({
  telefone: z.string().refine((v) => !v.trim() || telefoneSchema.safeParse(v).success, 'Use 9 dígitos a começar por 9. Ex.: 948 394 839'),
})

function EmpresaForm({ onDone }: { onDone: () => void }) {
  const action = useAction()
  const form = useForm<z.infer<typeof formSchema>>({ resolver: zodResolver(formSchema), defaultValues: { nome: '', localidade: '', descricao: '', email: '', telefone: '' } })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async ({ telefone, ...empresa }) => {
    const res = await action(() => createEmpresa({ data: empresa }))
    if (!res.ok) return
    if (telefone.trim()) {
      const c = res.id ? await action(() => createContacto({ data: { empresaId: res.id!, telefone: Number(telefoneSchema.parse(telefone)) } })) : null
      if (!c?.ok) {
        toast.warning('Empresa registada, mas o contacto não foi guardado. Adicione-o na lista e verifique-o.')
        return onDone()
      }
    }
    toast.success('Empresa registada. Verifique a empresa e os contactos para aparecerem no site.')
    onDone()
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Nome" error={errors.nome?.message}><Input {...form.register('nome')} /></FormField>
      <FormField label="Localidade" error={errors.localidade?.message}><Input placeholder="Ex.: Cacuaco" {...form.register('localidade')} /></FormField>
      <FormField label="Descrição institucional" hint="Aparece na página pública da empresa." error={errors.descricao?.message}><Textarea rows={3} {...form.register('descricao')} /></FormField>
      <FormField label="Telefone (opcional)" hint="Fica por verificar até confirmares na lista." error={errors.telefone?.message}><Input type="tel" inputMode="numeric" placeholder="948 394 839" {...form.register('telefone')} /></FormField>
      <FormField label="E-mail (opcional)" hint="Para receber candidaturas por e-mail." error={errors.email?.message}><Input type="email" placeholder="rh@empresa.co.ao" {...form.register('email')} /></FormField>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A registar…' : 'Registar empresa'}</Button>
    </form>
  )
}

function EmpresaEditForm({ empresa, onDone }: { empresa: EmpresaGestao; onDone: () => void }) {
  const action = useAction()
  const form = useForm<z.infer<typeof empresaSchema>>({
    resolver: zodResolver(empresaSchema),
    defaultValues: { nome: empresa.nome, localidade: empresa.localidade, descricao: empresa.descricao, email: empresa.email ?? '' },
  })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async (dados) => {
    const res = await action(() => updateEmpresa({ data: { id: empresa.id, ...dados } }), 'Empresa atualizada.')
    if (res.ok) onDone()
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Nome" error={errors.nome?.message}><Input {...form.register('nome')} /></FormField>
      <FormField label="Localidade" error={errors.localidade?.message}><Input {...form.register('localidade')} /></FormField>
      <FormField label="Descrição institucional" error={errors.descricao?.message}><Textarea rows={4} {...form.register('descricao')} /></FormField>
      <FormField label="E-mail" hint="Deixe vazio para remover." error={errors.email?.message}><Input type="email" placeholder="rh@empresa.co.ao" {...form.register('email')} /></FormField>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A guardar…' : 'Guardar alterações'}</Button>
    </form>
  )
}

function EmailForm({ empresa, onDone }: { empresa: EmpresaGestao; onDone: () => void }) {
  const action = useAction()
  const form = useForm<{ email: string }>({ resolver: zodResolver(z.object({ email: emailEmpresaSchema })), defaultValues: { email: empresa.email ?? '' } })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async ({ email }) => {
    const res = await action(() => updateEmailEmpresa({ data: { id: empresa.id, email } }), email ? 'E-mail guardado.' : 'E-mail removido.')
    if (res.ok) onDone()
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="E-mail" hint={empresa.email ? 'Deixe vazio para remover.' : undefined} error={errors.email?.message}><Input autoFocus type="email" placeholder="rh@empresa.co.ao" {...form.register('email')} /></FormField>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A guardar…' : 'Guardar e-mail'}</Button>
    </form>
  )
}

function ContactoForm({ empresaId, onDone }: { empresaId: number; onDone: () => void }) {
  const action = useAction()
  const [telefone, setTelefone] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const parsed = telefoneSchema.safeParse(telefone)
        if (!parsed.success) return setError(parsed.error.issues[0]?.message)
        setError(undefined)
        setBusy(true)
        const res = await action(() => createContacto({ data: { empresaId, telefone: Number(parsed.data) } }), 'Contacto adicionado. Verifique-o para ficar visível.')
        setBusy(false)
        if (res.ok) onDone()
      }}
    >
      <FormField label="Telefone" hint="O contacto fica por verificar até confirmares na lista da empresa." error={error}><Input autoFocus type="tel" inputMode="numeric" placeholder="948 394 839" value={telefone} onChange={(e) => setTelefone(e.target.value)} /></FormField>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? 'A adicionar…' : 'Adicionar contacto'}</Button>
    </form>
  )
}
