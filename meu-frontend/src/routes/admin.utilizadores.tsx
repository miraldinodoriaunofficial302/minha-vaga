import { createFileRoute, redirect } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { z } from 'zod'
import { PageHeader, useAction } from '#/components/admin'
import { FormField, Modal, Monogram } from '#/components/comum'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { utilizadoresQuery } from '#/lib/queries'
import { utilizadorSchema } from '#/lib/schemas'
import { createUtilizador, deleteUtilizador, updateUtilizador } from '#/server/functions'
import type { Utilizador } from '#/lib/types'

export const Route = createFileRoute('/admin/utilizadores')({
  beforeLoad: ({ context }) => {
    if (context.user?.role !== 'ADMIN') throw redirect({ to: '/admin' })
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(utilizadoresQuery),
  component: Utilizadores,
})

function Utilizadores() {
  const { user } = Route.useRouteContext()
  const { data } = useSuspenseQuery(utilizadoresQuery)
  const action = useAction()
  const [editar, setEditar] = useState<Utilizador | 'novo' | null>(null)
  const [apagar, setApagar] = useState<Utilizador | null>(null)
  const [busy, setBusy] = useState(false)

  return (
    <>
      <PageHeader title="Utilizadores" description="Quem pode entrar neste painel." action={<Button onClick={() => setEditar('novo')}><Plus className="size-4" />Criar utilizador</Button>} />
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {data.map((u) => (
          <li key={u.id} className="flex items-center gap-3 p-4 sm:px-5">
            <Monogram nome={u.nome} className="hidden sm:grid" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{u.nome}{u.id === user?.id && <span className="ml-2 rounded bg-coral-soft px-1.5 py-0.5 text-xs">você</span>}</p>
              <p className="truncate text-sm text-muted-foreground">{u.email}</p>
            </div>
            <Button variant="outline" aria-label={`Editar ${u.nome}`} onClick={() => setEditar(u)}><Pencil className="size-4" /></Button>
            <Button variant="outline" size="icon" className="text-destructive" aria-label={`Eliminar ${u.nome}`} disabled={u.id === user?.id} onClick={() => setApagar(u)}><Trash2 className="size-4" /></Button>
          </li>
        ))}
      </ul>

      <Modal open={!!editar} onClose={() => setEditar(null)} title={editar === 'novo' ? 'Criar utilizador' : 'Editar utilizador'}>
        {editar === 'novo' && <NovoForm onDone={() => setEditar(null)} />}
        {editar && editar !== 'novo' && <EditarForm key={editar.id} alvo={editar} onDone={() => setEditar(null)} />}
      </Modal>

      <Modal open={!!apagar} onClose={() => setApagar(null)} title="Eliminar utilizador?" description={apagar ? `${apagar.nome} deixa de poder entrar. Não é possível anular.` : undefined}>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setApagar(null)}>Cancelar</Button>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              const res = await action(() => deleteUtilizador({ data: apagar!.id }), 'Utilizador eliminado.')
              setBusy(false)
              if (res.ok) setApagar(null)
            }}
          >
            Eliminar utilizador
          </Button>
        </div>
      </Modal>
    </>
  )
}

function NovoForm({ onDone }: { onDone: () => void }) {
  const action = useAction()
  const form = useForm<z.infer<typeof utilizadorSchema>>({ resolver: zodResolver(utilizadorSchema), defaultValues: { nome: '', email: '', senha: '', role: 'MANAGER' } })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async (data) => {
    if ((await action(() => createUtilizador({ data }), 'Utilizador criado.')).ok) onDone()
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Nome" error={errors.nome?.message}><Input {...form.register('nome')} /></FormField>
      <FormField label="E-mail" error={errors.email?.message}><Input type="email" autoComplete="off" {...form.register('email')} /></FormField>
      <FormField label="Senha" error={errors.senha?.message}><Input type="password" autoComplete="new-password" {...form.register('senha')} /></FormField>
      <FormField label="Papel" hint="O gestor publica vagas. O administrador também gere utilizadores.">
        <NativeSelect {...form.register('role')}>
          <NativeSelectOption value="MANAGER">Gestor</NativeSelectOption>
          <NativeSelectOption value="ADMIN">Administrador</NativeSelectOption>
        </NativeSelect>
      </FormField>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A criar…' : 'Criar utilizador'}</Button>
    </form>
  )
}

const editSchema = utilizadorSchema.pick({ nome: true, email: true })

function EditarForm({ alvo, onDone }: { alvo: Utilizador; onDone: () => void }) {
  const action = useAction()
  const form = useForm<z.infer<typeof editSchema>>({ resolver: zodResolver(editSchema), defaultValues: { nome: alvo.nome, email: alvo.email } })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async (data) => {
    if ((await action(() => updateUtilizador({ data: { id: alvo.id, ...data } }), 'Alterações guardadas.')).ok) onDone()
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Nome" error={errors.nome?.message}><Input {...form.register('nome')} /></FormField>
      <FormField label="E-mail" error={errors.email?.message}><Input type="email" {...form.register('email')} /></FormField>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A guardar…' : 'Guardar alterações'}</Button>
    </form>
  )
}
