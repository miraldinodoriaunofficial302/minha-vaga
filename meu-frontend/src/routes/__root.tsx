/// <reference types="vite/client" />
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import type { ReactNode } from 'react'
import css from '../styles.css?url'
import { fetchSession } from '#/server/functions'
import type { SessionUser } from '#/lib/types'

const titulo = 'Minha Vaga | Oportunidades de emprego em Angola'
const descricao =
  'Descobre oportunidades de emprego em Angola, conhece as empresas e candidata-te diretamente através dos canais de recrutamento disponíveis. Sem conta, sem complicações.'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; user: SessionUser | null }>()({
  beforeLoad: async () => ({ user: await fetchSession() }),
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: titulo },
      { name: 'description', content: descricao },
      { name: 'theme-color', content: '#122a5c' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Minha Vaga' },
      { property: 'og:locale', content: 'pt_AO' },
      { property: 'og:title', content: titulo },
      { property: 'og:description', content: descricao },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: titulo },
      { name: 'twitter:description', content: descricao },
    ],
    links: [
      { rel: 'stylesheet', href: css },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400..700&display=swap',
      },
    ],
  }),
  shellComponent: Document,
  component: Outlet,
})

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-AO">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster position="top-center" richColors />
        <Scripts />
      </body>
    </html>
  )
}
