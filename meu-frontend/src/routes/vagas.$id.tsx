import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeft, Building2, CalendarDays, Check, Clock3, MapPin, Send } from 'lucide-react'
import { useState } from 'react'
import { PromptVaga } from '#/components/prompt-vaga'
import { Site } from '#/components/site'
import { RevelarContacto } from '#/components/revelar-contacto'
import { Monogram, StatusTag } from '#/components/comum'
import { Badge } from '#/components/ui/badge'
import { vagaQuery } from '#/lib/queries'
import { estadoVaga, formatarData, mensagemPadrao } from '#/lib/utils'
import type { Vaga } from '#/lib/types'

export const Route = createFileRoute('/vagas/$id')({
  loader: async ({ context, params }) => {
    const id = Number(params.id)
    if (!Number.isInteger(id) || id < 1) throw notFound()
    const vaga = await context.queryClient.ensureQueryData(vagaQuery(id))
    if (!vaga) throw notFound()
    return { titulo: vaga.titulo, descricao: vaga.descricao.slice(0, 160) }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.titulo ?? 'Vaga'} | Minha Vaga` },
      ...(loaderData?.descricao ? [{ name: 'description', content: loaderData.descricao }] : []),
    ],
  }),
  component: VagaPage,
})

function VagaPage() {
  const id = Number(Route.useParams().id)
  const { data: vaga } = useSuspenseQuery(vagaQuery(id))
  // A key garante que a mensagem editada numa vaga não passa para outra.
  return vaga ? <Detalhe key={vaga.id} vaga={vaga} /> : null
}

function Detalhe({ vaga }: { vaga: Vaga }) {
  const original = vaga.prompt?.trim() ? vaga.prompt : mensagemPadrao(vaga.titulo, vaga.empresa.nome)
  const [mensagem, setMensagem] = useState(original)
  const estado = estadoVaga(vaga)
  const disponivel = estado === 'DISPONIVEL'
  const publicada = formatarData(vaga.dataPublicacao)
  const validade = formatarData(vaga.dataValidade)

  return (
    <Site>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link to="/vagas" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" /> Todas as vagas
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_24rem]">
          <article className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusTag status={estado} />
              {vaga.tipo && <Badge variant="outline" className="bg-card font-semibold">{vaga.tipo}</Badge>}
              {vaga.categoria && <Badge variant="outline" className="bg-card font-semibold">{vaga.categoria}</Badge>}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold break-words sm:text-5xl">{vaga.titulo}</h1>

            <dl className="mt-5 grid gap-3 rounded-xl border border-border bg-card p-4 text-sm sm:grid-cols-2 sm:p-5">
              <div className="flex items-start gap-2.5">
                <Building2 aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <dt className="text-muted-foreground">Empresa</dt>
                  <dd className="font-semibold">
                    <Link to="/empresas/$id" params={{ id: String(vaga.empresa.id) }} className="hover:text-primary hover:underline">{vaga.empresa.nome}</Link>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <dt className="text-muted-foreground">Localização</dt>
                  <dd className="font-semibold">{vaga.empresa.localidade}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <dt className="text-muted-foreground">Publicada em</dt>
                  <dd className="font-semibold">{publicada || 'Data não disponível'}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock3 aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <dt className="text-muted-foreground">Estado da oportunidade</dt>
                  <dd className="font-semibold">
                    {estado === 'DISPONIVEL' ? 'Disponível' : estado === 'PREENCHIDA' ? 'Preenchida' : 'Expirada'}
                    {disponivel && validade ? ` · candidaturas até ${validade}` : ''}
                  </dd>
                </div>
              </div>
            </dl>

            <h2 className="mt-10 text-xl font-bold">Sobre a vaga</h2>
            <p className="mt-2 max-w-[68ch] leading-relaxed whitespace-pre-line">{vaga.descricao}</p>

            {vaga.responsabilidades && (
              <>
                <h2 className="mt-10 text-xl font-bold">Responsabilidades</h2>
                <TextoLista texto={vaga.responsabilidades} />
              </>
            )}

            {vaga.requisitos.length > 0 && (
              <>
                <h2 className="mt-10 text-xl font-bold">Requisitos e qualificações</h2>
                <ul className="mt-3 space-y-2.5">
                  {vaga.requisitos.map((r) => (
                    <li key={r.id} className="flex gap-3"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />{r.requisito}</li>
                  ))}
                </ul>
              </>
            )}

            {vaga.informacoesAdicionais && (
              <>
                <h2 className="mt-10 text-xl font-bold">Informações adicionais</h2>
                <TextoLista texto={vaga.informacoesAdicionais} />
              </>
            )}

            {disponivel ? (
              <>
                <section aria-labelledby="como-candidatar" className="mt-10 max-w-[68ch] rounded-xl border border-primary/20 bg-secondary/50 p-5 sm:p-6">
                  <h2 id="como-candidatar" className="text-xl font-bold">Como candidatar-se</h2>
                  <ol className="mt-4 space-y-3">
                    {[
                      'Revê e personaliza a mensagem de candidatura abaixo com os teus dados.',
                      'Toca em "Mostrar contacto" para veres o telefone e/ou e-mail de recrutamento da empresa.',
                      'Envia a mensagem pelo WhatsApp ou pelo e-mail e anexa o teu currículo (PDF) nesse canal.',
                      'Confirma o envio e aguarda a resposta da empresa. A Minha Vaga não envia candidaturas por ti.',
                    ].map((texto, i) => (
                      <li key={texto} className="flex gap-3">
                        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white tabular-nums">{i + 1}</span>
                        <span>{texto}</span>
                      </li>
                    ))}
                  </ol>
                </section>
                <PromptVaga value={mensagem} original={original} onChange={setMensagem} />
              </>
            ) : (
              <p className="mt-10 max-w-[68ch] rounded-xl border border-border bg-card p-5 text-muted-foreground">
                {estado === 'PREENCHIDA'
                  ? 'Esta vaga já foi preenchida pela empresa e já não aceita candidaturas. Explora outras oportunidades disponíveis.'
                  : 'Esta vaga expirou e já não aceita candidaturas. Explora outras oportunidades disponíveis.'}
                {' '}<Link to="/vagas" className="font-semibold text-primary underline-offset-4 hover:underline">Ver vagas disponíveis</Link>
              </p>
            )}
          </article>

          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            {disponivel ? (
              <RevelarContacto
                key={vaga.id}
                de="vagas"
                id={vaga.id}
                temContacto={vaga.empresa.temContacto}
                temTelefone={vaga.empresa.temTelefone}
                assunto={`Candidatura: ${vaga.titulo}`}
                mensagem={mensagem}
              />
            ) : (
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="font-semibold">{estado === 'PREENCHIDA' ? 'Vaga preenchida' : 'Vaga expirada'}</p>
                <p className="mt-1 text-sm text-muted-foreground">Os contactos desta vaga já não estão disponíveis.</p>
              </div>
            )}
            <Link to="/empresas/$id" params={{ id: String(vaga.empresa.id) }} className="flex gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary">
              <Monogram nome={vaga.empresa.nome} />
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold">{vaga.empresa.nome}</span>
                <span className="line-clamp-3 text-sm text-muted-foreground">{vaga.empresa.descricao}</span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><Send aria-hidden className="size-3.5" />Ver perfil da empresa</span>
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </Site>
  )
}

/** Mostra texto com várias linhas como lista simples quando há mudanças de linha. */
function TextoLista({ texto }: { texto: string }) {
  const linhas = texto.split(/\r?\n/).map((l) => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean)
  if (linhas.length <= 1) return <p className="mt-2 max-w-[68ch] leading-relaxed whitespace-pre-line">{texto}</p>
  return (
    <ul className="mt-3 max-w-[68ch] list-disc space-y-2 pl-5 leading-relaxed">
      {linhas.map((l, i) => <li key={`${i}-${l.slice(0, 12)}`}>{l}</li>)}
    </ul>
  )
}
