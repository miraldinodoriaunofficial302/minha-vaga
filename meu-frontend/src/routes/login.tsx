import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Logo } from '#/components/site'
import { FormField } from '#/components/comum'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { loginSchema } from '#/lib/schemas'
import { login } from '#/server/functions'

export const Route = createFileRoute('/login')({
  beforeLoad: ({ context }) => {
    if (context.user) throw redirect({ to: '/admin' })
  },
  head: () => ({ meta: [{ title: 'Entrar no painel | Minha Vaga' }, { name: 'robots', content: 'noindex' }] }),
  component: Login,
})

function Login() {
  const router = useRouter()
  const form = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', senha: '' } })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async (data) => {
    try {
      const res = await login({ data })
      if (!res.ok) return form.setError('root', { message: res.message })
      await router.invalidate()
      await router.navigate({ to: '/admin' })
    } catch {
      form.setError('root', { message: 'Não foi possível entrar. Tente de novo.' })
    }
  })

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <aside className="flex flex-col justify-between gap-8 bg-brand-deep p-6 text-white sm:p-10">
        <Logo />
        <p className="hidden max-w-md font-display text-4xl leading-tight font-bold lg:block">Publique a vaga. Quem precisa dela fala diretamente consigo.</p>
        <span className="hidden text-sm text-white/60 lg:block">Área reservada a administradores e gestores da Minha Vaga.</span>
      </aside>
      <main className="flex items-start justify-center p-6 pt-12 lg:items-center">
        <form onSubmit={submit} method="post" noValidate className="w-full max-w-sm space-y-5">
          <h1 className="text-3xl font-extrabold">Entrar no painel</h1>
          <p className="text-muted-foreground">Área de gestão da Minha Vaga. Para explorar vagas e contactar empresas não precisa de entrar.</p>
          <FormField label="E-mail" error={errors.email?.message}>
            <Input type="email" autoComplete="email" {...form.register('email')} />
          </FormField>
          <FormField label="Senha" error={errors.senha?.message}>
            <Input type="password" autoComplete="current-password" {...form.register('senha')} />
          </FormField>
          {errors.root && <Alert variant="destructive"><AlertDescription>{errors.root.message}</AlertDescription></Alert>}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'A entrar…' : 'Entrar'}</Button>
        </form>
      </main>
    </div>
  )
}
