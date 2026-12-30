import { Link, useRouteContext } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" aria-label="Minha Vaga — página inicial" className={cn('flex shrink-0 items-center gap-2 font-display text-xl font-bold whitespace-nowrap', className)}>
      <span aria-hidden className="grid size-8 place-items-center rounded-md bg-coral text-sm font-extrabold tracking-tight text-foreground">mv</span>
      Minha Vaga
    </Link>
  )
}

export function Site({ children }: { children: ReactNode }) {
  const { user } = useRouteContext({ from: '__root__' })
  const nav = 'rounded-md px-1.5 py-2 text-sm font-semibold text-white/75 hover:text-white sm:px-3'
  const active = { className: '!text-white underline decoration-coral decoration-2 underline-offset-8' }
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-brand-deep text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Logo className="max-[420px]:text-base" />
          <nav aria-label="Principal" className="flex items-center gap-0.5 sm:gap-2">
            <Link to="/vagas" className={nav} activeProps={active}>Vagas</Link>
            <Link to="/empresas" className={nav} activeProps={active}>Empresas</Link>
            {user && <Button asChild variant="coral" size="sm" className="ml-1 max-sm:px-2.5"><Link to="/admin">Painel</Link></Button>}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-semibold text-foreground">Minha Vaga</p>
            <p className="mt-0.5">A oportunidade é nossa. A candidatura é tua.</p>
          </div>
          <nav aria-label="Rodapé" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/vagas" className="font-semibold text-foreground underline-offset-4 hover:underline">Explorar oportunidades</Link>
            <Link to="/empresas" className="font-semibold text-foreground underline-offset-4 hover:underline">Empresas</Link>
            {!user && <Link to="/login" className="font-semibold text-foreground underline-offset-4 hover:underline">Sou uma empresa</Link>}
          </nav>
        </div>
      </footer>
    </div>
  )
}
