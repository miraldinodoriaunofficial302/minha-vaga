import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { PageHeader } from '#/components/admin'
import { EmptyState, StatusTag } from '#/components/comum'
import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import { empresasGestaoQuery, vagasGestaoQuery } from '#/lib/queries'
import { estaExpirada, formatarDataCurta, formatPhone } from '#/lib/utils'

export const Route = createFileRoute('/admin/')({
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(empresasGestaoQuery), context.queryClient.ensureQueryData(vagasGestaoQuery)]),
  component: Dashboard,
})

const panel = 'gap-0 p-5 shadow-none sm:p-6'
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000

function Dashboard() {
  const { user } = Route.useRouteContext()
  const { data: empresas } = useSuspenseQuery(empresasGestaoQuery)
  const { data: vagas } = useSuspenseQuery(vagasGestaoQuery)

  const expiradas = vagas.filter((v) => v.status === 'DISPONIVEL' && estaExpirada(v))
  const abertas = vagas.filter((v) => v.status === 'DISPONIVEL' && !estaExpirada(v))
  const preenchidas = vagas.filter((v) => v.status === 'PREENCHIDA')
  const visiveis = abertas.filter((v) => v.empresa.verificada)
  const recentes7 = vagas.filter((v) => Date.now() - new Date(v.dataPublicacao).getTime() <= SETE_DIAS).length
  const empresasVerificadas = empresas.filter((e) => e.verificada)
  const empresasPorVerificar = empresas.filter((e) => !e.verificada)
  const contactosPorVerificar = empresas.flatMap((e) => e.contactos.filter((c) => !c.verificado).map((c) => ({ ...c, empresa: e })))
  const contactosVerificados = empresas.flatMap((e) => e.contactos.filter((c) => c.verificado)).length
  const semContactoPublico = empresasVerificadas.filter((e) => !e.email && !e.contactos.some((c) => c.verificado))

  const porEmpresa = empresas
    .map((e) => {
      const daEmpresa = vagas.filter((v) => v.empresaId === e.id)
      return {
        id: e.id,
        nome: e.nome,
        abertas: daEmpresa.filter((v) => v.status === 'DISPONIVEL' && !estaExpirada(v)).length,
        preenchidas: daEmpresa.filter((v) => v.status === 'PREENCHIDA').length,
        expiradas: daEmpresa.filter((v) => v.status === 'DISPONIVEL' && estaExpirada(v)).length,
        total: daEmpresa.length,
      }
    })
    .filter((e) => e.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 7)
  const maxEmpresa = Math.max(1, ...porEmpresa.map((e) => e.total))

  const zonas = new Map<string, number>()
  for (const v of abertas) zonas.set(v.empresa.localidade, (zonas.get(v.empresa.localidade) ?? 0) + 1)
  const porZona = [...zonas].sort((a, b) => b[1] - a[1]).slice(0, 7)

  const recentes = [...vagas].sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime()).slice(0, 5)

  const atencao = [
    ...empresasPorVerificar.slice(0, 3).map((e) => ({
      key: `e${e.id}`,
      titulo: e.nome,
      texto: 'Empresa por verificar — não aparece no site nem as suas vagas.',
      to: '/admin/empresas' as const,
    })),
    ...contactosPorVerificar.slice(0, 3).map((c) => ({
      key: `c${c.id}`,
      titulo: `${c.empresa.nome} · ${formatPhone(c.telefone)}`,
      texto: 'Contacto por verificar — não é mostrado aos candidatos.',
      to: '/admin/empresas' as const,
    })),
    ...semContactoPublico.slice(0, 2).map((e) => ({
      key: `s${e.id}`,
      titulo: e.nome,
      texto: 'Empresa sem contacto público — adicione um e-mail ou verifique um telefone.',
      to: '/admin/empresas' as const,
    })),
    ...expiradas.slice(0, 3).map((v) => ({
      key: `x${v.id}`,
      titulo: v.titulo,
      texto: 'Vaga expirada — já não aparece no site. Atualize a validade ou marque como preenchida.',
      to: '/admin/vagas' as const,
    })),
    ...abertas.filter((v) => !v.dataValidade).slice(0, 2).map((v) => ({
      key: `d${v.id}`,
      titulo: v.titulo,
      texto: 'Sem data de validade — defina um prazo e confirme a vaga periodicamente.',
      to: '/admin/vagas' as const,
    })),
    ...abertas.filter((v) => v.requisitos.length === 0).slice(0, 2).map((v) => ({
      key: `r${v.id}`,
      titulo: v.titulo,
      texto: 'Vaga sem requisitos — ajude o candidato a saber se se deve candidatar.',
      to: '/admin/vagas' as const,
    })),
  ].slice(0, 8)

  return (
    <>
      <PageHeader
        title={`Olá, ${user.nome.split(' ')[0]}`}
        description="O estado real das vagas, empresas e contactos, e o que precisa da sua atenção."
        action={<Button asChild><Link to="/admin/vagas" search={{ nova: true }}>Publicar vaga</Link></Button>}
      />

      <section aria-label="Indicadores" className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="bg-primary p-6 text-white">
          <p className="font-display text-5xl font-extrabold tabular-nums">{abertas.length}</p>
          <p className="font-semibold">{abertas.length === 1 ? 'vaga disponível' : 'vagas disponíveis'}</p>
          <p className="mt-2 text-sm text-white/80">
            {visiveis.length} visíveis no site · {expiradas.length} {expiradas.length === 1 ? 'expirada' : 'expiradas'}
          </p>
        </div>
        {[
          { valor: vagas.length, label: 'Total de vagas', nota: `${preenchidas.length} ${preenchidas.length === 1 ? 'preenchida' : 'preenchidas'}` },
          { valor: empresas.length, label: 'Empresas registadas', nota: `${empresasVerificadas.length} ${empresasVerificadas.length === 1 ? 'verificada' : 'verificadas'} · ${empresasPorVerificar.length} por verificar` },
          { valor: recentes7, label: 'Publicadas nos últimos 7 dias', nota: `${contactosVerificados} ${contactosVerificados === 1 ? 'contacto verificado' : 'contactos verificados'}` },
        ].map((s) => (
          <div key={s.label} className="bg-card p-6">
            <p className="font-display text-5xl font-extrabold tabular-nums">{s.valor}</p>
            <p className="mt-1 font-semibold">{s.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.nota}</p>
          </div>
        ))}
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Card className={panel}>
          <h2 className="text-lg font-bold">Vagas por empresa</h2>
          {porEmpresa.length === 0 ? (
            <p className="mt-4 text-muted-foreground">Sem vagas ainda.</p>
          ) : (
            <>
              <p className="mt-1 mb-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-primary" />Disponíveis</span>
                <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-coral" />Preenchidas</span>
                <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-muted-foreground/40" />Expiradas</span>
              </p>
              <ul className="space-y-3.5">
                {porEmpresa.map((e) => (
                  <li key={e.id}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                      <span className="truncate font-semibold">{e.nome}</span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">{e.abertas} + {e.preenchidas}{e.expiradas > 0 ? ` + ${e.expiradas}` : ''}</span>
                    </div>
                    <div className="flex h-3 gap-0.5" role="img" aria-label={`${e.abertas} disponíveis, ${e.preenchidas} preenchidas, ${e.expiradas} expiradas`}>
                      {e.abertas > 0 && <div className="rounded-sm bg-primary" style={{ width: `${(e.abertas / maxEmpresa) * 100}%` }} />}
                      {e.preenchidas > 0 && <div className="rounded-sm bg-coral" style={{ width: `${(e.preenchidas / maxEmpresa) * 100}%` }} />}
                      {e.expiradas > 0 && <div className="rounded-sm bg-muted-foreground/40" style={{ width: `${(e.expiradas / maxEmpresa) * 100}%` }} />}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card className={panel}>
          <h2 className="mb-4 text-lg font-bold">Vagas disponíveis por zona</h2>
          {porZona.length === 0 ? (
            <p className="text-muted-foreground">Sem vagas disponíveis.</p>
          ) : (
            <ul className="space-y-2">
              {porZona.map(([zona, n]) => (
                <li key={zona} className="relative flex justify-between gap-3 overflow-hidden rounded-md px-3 py-2 text-sm">
                  <span aria-hidden className="absolute inset-y-0 left-0 rounded-md bg-secondary" style={{ width: `${(n / porZona[0]![1]) * 100}%` }} />
                  <span className="relative truncate font-semibold">{zona}</span>
                  <span className="relative tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className={panel}>
          <h2 className="mb-3 text-lg font-bold">Últimas vagas publicadas</h2>
          {recentes.length === 0 ? (
            <EmptyState title="Publique a primeira vaga">Primeiro registe uma empresa, verifique-a e publique a vaga.</EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {recentes.map((v) => (
                <li key={v.id}>
                  <Link to="/admin/vagas" className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{v.titulo}</span>
                      <span className="block truncate text-sm text-muted-foreground">{v.empresa.nome} · {formatarDataCurta(v.dataPublicacao)}</span>
                    </span>
                    <StatusTag status={v.status === 'PREENCHIDA' ? 'PREENCHIDA' : estaExpirada(v) ? 'EXPIRADA' : 'DISPONIVEL'} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className={panel}>
          <h2 className="mb-3 text-lg font-bold">A precisar de atenção</h2>
          {atencao.length === 0 ? (
            <p className="flex items-center gap-2 text-muted-foreground"><CircleCheck className="size-5 text-primary" />Está tudo em ordem.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {atencao.map((item) => (
                <li key={item.key} className="py-3 first:pt-0 last:pb-0">
                  <Link to={item.to} className="block hover:text-primary">
                    <span className="block font-semibold">{item.titulo}</span>
                    <span className="text-muted-foreground">{item.texto}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
