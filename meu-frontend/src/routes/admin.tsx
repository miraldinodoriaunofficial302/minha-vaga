import { createFileRoute, Link, Outlet, redirect, useLocation, useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Briefcase, Building2, ExternalLink, FileText, LayoutDashboard, ListChecks, LogOut, Users, type LucideIcon } from 'lucide-react'
import { Logo } from '#/components/site'
import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '#/components/ui/sidebar'
import type { SessionUser } from '#/lib/types'
import { iniciais } from '#/lib/utils'
import { logout } from '#/server/functions'

export const Route = createFileRoute('/admin')({
  beforeLoad: ({ context }) => {
    if (!context.user) throw redirect({ to: '/login' })
    return { user: context.user }
  },
  head: () => ({ meta: [{ title: 'Painel | Minha Vaga' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminLayout,
})

function AdminLayout() {
  const { user } = Route.useRouteContext()
  const router = useRouter()
  const queryClient = useQueryClient()

  const sair = async () => {
    await logout()
    queryClient.removeQueries({ queryKey: ['utilizadores'] })
    queryClient.removeQueries({ queryKey: ['empresas', 'gestao'] })
    queryClient.removeQueries({ queryKey: ['vagas', 'gestao'] })
    await router.invalidate()
    await router.navigate({ to: '/login' })
  }

  const items: Item[] = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/vagas', label: 'Vagas', icon: Briefcase },
    { to: '/admin/empresas', label: 'Empresas', icon: Building2 },
    { to: '/admin/requisitos', label: 'Requisitos', icon: ListChecks },
    { to: '/admin/curriculos', label: 'Currículos & IA', icon: FileText },
    ...(user.role === 'ADMIN' ? [{ to: '/admin/utilizadores', label: 'Utilizadores', icon: Users } as const] : []),
  ]

  return (
    <SidebarProvider>
      <PainelSidebar items={items} user={user} sair={sair} />
      <SidebarInset className="min-w-0">
        <div className="flex h-14 items-center gap-2 border-b bg-card px-3 md:hidden">
          <SidebarTrigger aria-label="Abrir menu" className="size-10" />
          <span className="font-display text-lg font-bold">Painel</span>
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-9"><Outlet /></div>
      </SidebarInset>
    </SidebarProvider>
  )
}

type Item = {
  to: '/admin' | '/admin/vagas' | '/admin/empresas' | '/admin/requisitos' | '/admin/curriculos' | '/admin/utilizadores'
  label: string
  icon: LucideIcon
}

function PainelSidebar({ items, user, sair }: { items: Item[]; user: SessionUser; sair: () => void }) {
  const pathname = useLocation({ select: (l) => l.pathname.replace(/\/$/, '') })
  const { setOpenMobile } = useSidebar()
  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4 text-white"><Logo /></SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Painel">
            <SidebarMenu>
              {items.map(({ to, label, icon: Icon }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton asChild size="lg" isActive={pathname === to} className="px-3 font-semibold data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary-foreground">
                    <Link to={to} onClick={() => setOpenMobile(false)}><Icon />{label}</Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild><Link to="/"><ExternalLink />Ver o site</Link></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="flex items-center gap-3 p-2">
          <Avatar className="size-9"><AvatarFallback className="bg-sidebar-accent font-bold text-white">{iniciais(user.nome)}</AvatarFallback></Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{user.nome}</span>
            <span className="block text-xs">{user.role === 'ADMIN' ? 'Administrador' : 'Gestor'}</span>
          </span>
          <Button variant="ghost" size="icon" aria-label="Sair" className="hover:bg-sidebar-accent hover:text-white" onClick={sair}><LogOut /></Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
