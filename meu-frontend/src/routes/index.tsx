import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  MapPin,
  MessageSquareText,
  Search,
  Send,
  ShieldCheck,
  UserRoundX,
} from 'lucide-react'
import { useState } from 'react'
import { Monogram } from '#/components/comum'
import { Site } from '#/components/site'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '#/components/ui/accordion'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '#/components/ui/input-group'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { VagaRow } from '#/components/vaga-row'
import { vagasQuery } from '#/lib/queries'
import type { Vaga } from '#/lib/types'
import { formatarDataCurta, plural } from '#/lib/utils'

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(vagasQuery),
  head: () => ({
    meta: [
      { title: 'Minha Vaga | Oportunidades de emprego em Angola' },
      { name: 'description', content: 'Encontra oportunidades de emprego em Angola, conhece as empresas e candidata-te diretamente através dos canais de recrutamento disponíveis.' },
    ],
  }),
  component: Landing,
})

const passos = [
  { icon: Search, titulo: 'Explora sem conta', texto: 'Pesquisa por função, empresa, palavra-chave ou localidade. Não há registo nem perfil obrigatório.' },
  { icon: FileText, titulo: 'Lê os detalhes', texto: 'Vê a descrição, as responsabilidades, os requisitos e a validade da vaga antes de te candidatares.' },
  { icon: MessageSquareText, titulo: 'Prepara a mensagem', texto: 'Cada vaga traz uma mensagem de candidatura pronta. Personaliza-a com os teus dados sem alterar o original.' },
  { icon: Send, titulo: 'Envia diretamente', texto: 'Fala com a empresa por WhatsApp ou e-mail. Anexa o teu currículo e envia a candidatura no canal que preferires.' },
]

const perguntas = [
  { p: 'Preciso de criar conta para me candidatar?', r: 'Não. Podes explorar vagas, ver os detalhes e contactar as empresas diretamente, sem conta nem perfil.' },
  { p: 'A Minha Vaga envia o meu currículo?', r: 'Não. A Minha Vaga aproxima-te das empresas e prepara a mensagem. O envio da mensagem e do currículo é feito por ti, no WhatsApp ou no e-mail da empresa.' },
  { p: 'As empresas são verificadas?', r: 'Sim. As empresas e os contactos de recrutamento passam por verificação administrativa antes de aparecerem na área pública.' },
  { p: 'Pediram-me dinheiro para garantir a vaga. É normal?', r: 'Desconfia. Não envies dinheiro nem dados bancários para conseguir uma entrevista ou um emprego.' },
]

const largura = 'mx-auto max-w-6xl px-4 sm:px-6'

function Landing() {
  const { data } = useSuspenseQuery(vagasQuery)
  const vagas = [...data].sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())
  const empresas = new Map<number, Vaga['empresa']>()
  for (const v of vagas) empresas.set(v.empresa.id, v.empresa)
  const destaque = vagas.filter((v) => v.empresa.temContacto).slice(0, 3)
  const recentes = vagas.slice(0, 5)

  return (
    <Site>
      <section className="overflow-hidden bg-primary text-white">
        <div className={`${largura} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-20`}>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-white/90">
              <span aria-hidden className="size-2 rounded-full bg-coral" />
              Minha Vaga · Oportunidades em Angola
            </p>
            <h1 className="mt-5 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Encontra oportunidades. Contacta diretamente. Constrói o teu futuro.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">
              Descobre oportunidades de emprego em Angola, conhece as empresas e candidata-te diretamente através dos canais de recrutamento disponíveis.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="coral" size="lg" className="h-12 text-base">
                <Link to="/vagas">Explorar oportunidades<ArrowRight /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 border-white/40 bg-transparent text-base text-white hover:bg-white/10 hover:text-white">
                <Link to="/login">Sou uma empresa</Link>
              </Button>
            </div>
            {vagas.length > 0 && (
              <p className="mt-6 text-sm text-white/75">
                Agora: {plural(vagas.length, 'oportunidade disponível', 'oportunidades disponíveis')} em {plural(empresas.size, 'empresa', 'empresas')}.
              </p>
            )}
          </div>
          <PesquisaHero destinos={[...new Set(vagas.map((v) => v.empresa.localidade))].sort((a, b) => a.localeCompare(b, 'pt'))} />
        </div>
      </section>

      {recentes.length > 0 && (
        <section className={`${largura} py-14 sm:py-20`}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">Oportunidades recentes</h2>
              <p className="mt-1 text-muted-foreground">As vagas publicadas mais recentemente pelas empresas.</p>
            </div>
            <Button asChild variant="outline" className="bg-card"><Link to="/vagas">Ver todas as vagas<ArrowRight /></Link></Button>
          </div>
          <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <ul className="divide-y">{recentes.map((v) => <VagaRow key={v.id} vaga={v} />)}</ul>
          </Card>
        </section>
      )}

      {destaque.length > 0 && (
        <section className="border-y bg-secondary/50">
          <div className={`${largura} py-14 sm:py-20`}>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl font-extrabold sm:text-4xl">Oportunidades em destaque</h2>
                <p className="mt-1 text-muted-foreground">Vagas com contacto de recrutamento disponível para te candidatares hoje.</p>
              </div>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {destaque.map((v) => (
                <li key={v.id}>
                  <Card className="h-full gap-0 py-0 shadow-none transition-colors hover:border-primary">
                    <CardContent className="flex h-full flex-col gap-3 p-5">
                      <div className="flex items-start gap-3">
                        <Monogram nome={v.empresa.nome} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-muted-foreground">{v.empresa.nome}</p>
                          <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{v.empresa.localidade}</p>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold break-words">{v.titulo}</h3>
                      {(v.tipo || v.categoria) && (
                        <p className="flex flex-wrap gap-1.5">
                          {v.tipo && <Badge variant="secondary" className="font-semibold">{v.tipo}</Badge>}
                          {v.categoria && <Badge variant="outline" className="bg-card font-semibold">{v.categoria}</Badge>}
                        </p>
                      )}
                      <p className="line-clamp-3 flex-1 text-sm text-muted-foreground">{v.descricao}</p>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" />Publicada a {formatarDataCurta(v.dataPublicacao)}
                      </p>
                      <Button asChild className="mt-1 w-full">
                        <Link to="/vagas/$id" params={{ id: String(v.id) }}>Ver oportunidade<ArrowRight /></Link>
                      </Button>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={`${largura} py-14 sm:py-20`}>
        <h2 className="text-3xl font-extrabold sm:text-4xl">Como funciona</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Do primeiro clique ao envio da candidatura, sem barreiras e sem intermediários.</p>
        <ol className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {passos.map(({ icon: Icon, titulo, texto }, i) => (
            <li key={titulo} className="border-t-2 border-primary pt-4">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold text-primary tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <Icon aria-hidden className="size-5 text-primary" />
              </div>
              <h3 className="mt-2 text-xl font-bold">{titulo}</h3>
              <p className="mt-1.5 text-muted-foreground">{texto}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-10 grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-3 sm:p-6">
          {[
            { icon: UserRoundX, titulo: 'Sem conta obrigatória', texto: 'Explora e candidata-te sem registo.' },
            { icon: ShieldCheck, titulo: 'Empresas verificadas', texto: 'Contactos e empresas confirmados pela equipa.' },
            { icon: CheckCircle2, titulo: 'Informação atualizada', texto: 'Vagas preenchidas ou expiradas deixam de estar disponíveis.' },
          ].map(({ icon: Icon, titulo, texto }) => (
            <li key={titulo} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Icon aria-hidden className="size-5" /></span>
              <div>
                <h3 className="font-bold">{titulo}</h3>
                <p className="text-sm text-muted-foreground">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-secondary/50">
        <div className={`${largura} py-14 sm:py-20`}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">Empresas que estão a contratar</h2>
              <p className="mt-1 text-muted-foreground">Conhece quem publica oportunidades na Minha Vaga.</p>
            </div>
            <Button asChild variant="outline" className="bg-card"><Link to="/empresas">Ver empresas<ArrowRight /></Link></Button>
          </div>
          {empresas.size > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[...empresas.values()].slice(0, 8).map((e) => {
                const total = vagas.filter((v) => v.empresaId === e.id).length
                return (
                  <li key={e.id}>
                    <Link to="/empresas/$id" params={{ id: String(e.id) }} className="flex h-full flex-col rounded-xl border border-border bg-card p-5 hover:border-primary">
                      <Monogram nome={e.nome} />
                      <span className="mt-4 block font-display text-lg font-bold break-words">{e.nome}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{e.localidade}</span>
                      <span className="mt-3 line-clamp-2 flex-1 text-sm text-muted-foreground">{e.descricao}</span>
                      <span className="mt-3 text-sm font-semibold text-primary">{plural(total, 'vaga disponível', 'vagas disponíveis')}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-border bg-card p-5 text-muted-foreground">
              As empresas verificadas aparecem aqui assim que forem registadas e confirmadas pela equipa da Minha Vaga.
            </p>
          )}
          <div className="mt-8 flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary text-white"><Building2 aria-hidden className="size-5" /></span>
              <div>
                <h3 className="text-lg font-bold">Tens vagas para publicar?</h3>
                <p className="text-sm text-muted-foreground">Regista a tua empresa, os contactos de recrutamento e publica oportunidades com mensagem de candidatura pronta.</p>
              </div>
            </div>
            <Button asChild variant="outline" className="shrink-0 bg-card"><Link to="/login">Sou uma empresa<ArrowRight /></Link></Button>
          </div>
        </div>
      </section>

      <section className={`${largura} grid gap-6 py-14 sm:py-20 lg:grid-cols-[1fr_1.6fr]`}>
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Perguntas frequentes</h2>
          <p className="mt-2 text-muted-foreground">O essencial para começares com confiança.</p>
        </div>
        <Accordion type="single" collapsible className="rounded-xl border bg-card px-5">
          {perguntas.map(({ p, r }) => (
            <AccordionItem key={p} value={p}>
              <AccordionTrigger className="text-base font-semibold">{p}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{r}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="bg-brand-deep text-white">
        <div className={`${largura} grid gap-8 py-14 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
          <div>
            <p className="text-sm font-semibold tracking-wide text-coral uppercase">A nossa missão</p>
            <h2 className="mt-3 font-display text-3xl leading-tight font-extrabold sm:text-4xl">A oportunidade é nossa. A candidatura é tua.</h2>
            <p className="mt-4 max-w-2xl text-white/80">
              A Minha Vaga existe para aproximar quem procura trabalho de quem está a contratar em Angola. Sem contas obrigatórias, sem intermediários e com informação verificada: mostramos a oportunidade, a empresa e o caminho para te candidatares diretamente.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Button asChild variant="coral" size="lg" className="h-12 text-base"><Link to="/vagas">Explorar oportunidades<ArrowRight /></Link></Button>
            <Button asChild variant="outline" size="lg" className="h-12 border-white/40 bg-transparent text-base text-white hover:bg-white/10 hover:text-white"><Link to="/empresas">Ver empresas</Link></Button>
          </div>
        </div>
      </section>
    </Site>
  )
}

function PesquisaHero({ destinos }: { destinos: string[] }) {
  const navigate = Route.useNavigate()
  const [q, setQ] = useState('')
  const [local, setLocal] = useState('')

  return (
    <form
      role="search"
      aria-label="Procurar oportunidades"
      className="rounded-xl bg-card p-5 text-foreground shadow-xl sm:p-6"
      onSubmit={(e) => {
        e.preventDefault()
        void navigate({ to: '/vagas', search: { q: q.trim() || undefined, local: local || undefined } })
      }}
    >
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Briefcase aria-hidden className="size-5" /></span>
        <div>
          <h2 className="font-display text-xl font-bold">Encontra a tua próxima oportunidade</h2>
          <p className="text-sm text-muted-foreground">Pesquisa por função, empresa ou palavra-chave e escolhe onde queres trabalhar.</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Palavra-chave</span>
          <InputGroup className="h-12 bg-background">
            <InputGroupAddon><Search className="size-5" /></InputGroupAddon>
            <InputGroupInput
              name="q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ex.: motorista, contabilidade, empresa…"
              className="h-full text-base md:text-base"
            />
          </InputGroup>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Localização</span>
          <div className="[&_[data-slot=native-select-wrapper]]:w-full">
            <NativeSelect value={local} onChange={(e) => setLocal(e.target.value)} className="h-12 w-full rounded-lg border-border bg-background px-3 text-base">
              <NativeSelectOption value="">Todas as localizações</NativeSelectOption>
              {destinos.map((d) => <NativeSelectOption key={d} value={d}>{d}</NativeSelectOption>)}
            </NativeSelect>
          </div>
        </label>
        <Button type="submit" size="lg" className="h-12 w-full text-base">Procurar oportunidades<ArrowRight /></Button>
      </div>
    </form>
  )
}
