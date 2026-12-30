import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { Check, CircleAlert, Loader2, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { PageHeader } from '#/components/admin'
import { FormField } from '#/components/comum'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { vagasQuery } from '#/lib/queries'
import type { AnaliseCurriculo } from '#/lib/types'
import { analisarCurriculo } from '#/server/functions'

export const Route = createFileRoute('/admin/curriculos')({
  loader: ({ context }) => context.queryClient.ensureQueryData(vagasQuery),
  component: Curriculos,
})

// A Vercel recusa pedidos acima de 4,5 MB.
const MAX = 4 * 1024 * 1024

function Curriculos() {
  const { data: vagas } = useSuspenseQuery(vagasQuery)
  const router = useRouter()
  const [erro, setErro] = useState<string>()
  const analisar = useMutation({
    mutationFn: async (form: FormData) => {
      const res = await analisarCurriculo({ data: form })
      if (res.ok) return res.analise
      if (res.expired) await router.navigate({ to: '/login' })
      throw new Error(res.message)
    },
  })

  const submeter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const pdf = form.get('curriculo')
    if (!(pdf instanceof File) || pdf.size === 0) return setErro('Escolha o currículo em PDF.')
    if (!pdf.name.toLowerCase().endsWith('.pdf')) return setErro('O ficheiro tem de ser um PDF.')
    if (pdf.size > MAX) return setErro('O PDF pode ter no máximo 4 MB.')
    setErro(undefined)
    analisar.mutate(form)
  }

  return (
    <>
      <PageHeader title="Currículos & IA" description="Ferramenta de apoio à candidatura, em teste. A IA sugere melhorias ao currículo e, se quiser, compara-o com uma vaga. Não é obrigatória para o candidato." />
      <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
        <Card className="shadow-none">
          <CardContent>
            <form onSubmit={submeter} noValidate className="space-y-5">
              <FormField label="Currículo em PDF" hint="Até 4 MB. Também aceita digitalizações." error={erro}>
                <Input type="file" name="curriculo" accept="application/pdf,.pdf" className="py-1.5" onChange={() => setErro(undefined)} />
              </FormField>
              <FormField label="Comparar com uma vaga (opcional)">
                <NativeSelect name="vagaId" defaultValue="">
                  <NativeSelectOption value="">Só avaliar o currículo</NativeSelectOption>
                  {vagas.map((v) => <NativeSelectOption key={v.id} value={v.id}>{v.titulo} ({v.empresa.nome})</NativeSelectOption>)}
                </NativeSelect>
              </FormField>
              <Button type="submit" size="lg" className="w-full" disabled={analisar.isPending}>
                {analisar.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {analisar.isPending ? 'A analisar…' : 'Analisar currículo'}
              </Button>
              <p className="text-sm text-muted-foreground">
                O ficheiro é enviado ao Google Gemini e não fica guardado na Minha Vaga. No plano gratuito, a Google pode usar o conteúdo para melhorar os seus produtos: peça autorização ao candidato ou use um currículo fictício. Esta ferramenta é experimental e não substitui a candidatura direta às empresas.
              </p>
            </form>
          </CardContent>
        </Card>

        <div aria-live="polite" className="min-w-0">
          {analisar.isPending ? (
            <Aviso><Loader2 aria-hidden className="size-6 animate-spin text-primary" />A ler o currículo. Costuma demorar alguns segundos; com muita procura pode chegar a um minuto.</Aviso>
          ) : analisar.isError ? (
            <Alert variant="destructive"><CircleAlert /><AlertDescription>{analisar.error.message}</AlertDescription></Alert>
          ) : analisar.data ? (
            <Resultado analise={analisar.data} />
          ) : (
            <Aviso>O resultado aparece aqui.</Aviso>
          )}
        </div>
      </div>
    </>
  )
}

function Aviso({ children }: { children: ReactNode }) {
  return <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center text-muted-foreground">{children}</div>
}

const compat = {
  ALTA: { label: 'Compatibilidade alta', className: 'bg-primary text-primary-foreground' },
  MEDIA: { label: 'Compatibilidade média', className: 'bg-coral text-foreground' },
  BAIXA: { label: 'Compatibilidade baixa', className: 'bg-muted text-foreground' },
}

function Resultado({ analise: a }: { analise: AnaliseCurriculo }) {
  const topo = useRef<HTMLDivElement>(null)
  // No telemóvel o resultado fica abaixo do formulário.
  useEffect(() => topo.current?.scrollIntoView({ block: 'nearest' }), [a])

  return (
    <div ref={topo} className="space-y-5">
      <Card className="gap-4 shadow-none">
        <CardHeader><Titulo>Avaliação geral</Titulo></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="font-display text-5xl font-extrabold tabular-nums">{a.pontuacao}<span className="text-xl font-bold text-muted-foreground"> / 100</span></p>
            <p className="text-sm text-muted-foreground">Clareza e detalhe do documento, não o valor do candidato.</p>
            <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${a.pontuacao}%` }} /></div>
          </div>
          <p className="max-w-[68ch] leading-relaxed">{a.resumo}</p>
          {a.pontosFortes.length > 0 && <Lista titulo="Pontos fortes" itens={a.pontosFortes} />}
        </CardContent>
      </Card>

      {a.vaga && (
        <Card className="gap-4 shadow-none">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <Titulo>Comparação com a vaga</Titulo>
            <Badge className={compat[a.vaga.compatibilidade].className}>{compat[a.vaga.compatibilidade].label}</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="max-w-[68ch] leading-relaxed">{a.vaga.justificacao}</p>
            <div className="grid gap-5 sm:grid-cols-2">
              {a.vaga.cumpre.length > 0 && <Lista titulo="O currículo mostra" itens={a.vaga.cumpre} />}
              {a.vaga.emFalta.length > 0 && <Lista titulo="Não aparece no currículo" itens={a.vaga.emFalta} falta />}
            </div>
          </CardContent>
        </Card>
      )}

      {a.melhorias.length > 0 && (
        <Card className="gap-4 shadow-none">
          <CardHeader><Titulo>O que melhorar primeiro</Titulo></CardHeader>
          <CardContent>
            <ol className="divide-y">
              {a.melhorias.map((m, i) => (
                <li key={i} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="font-display text-lg font-bold text-primary tabular-nums">{i + 1}</span>
                  <div className="min-w-0 space-y-1"><p className="font-semibold">{m.problema}</p><p className="text-muted-foreground">{m.sugestao}</p></div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {a.exemplo && (
        <Card className="gap-4 shadow-none">
          <CardHeader><Titulo>Exemplo de frase reescrita</Titulo></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div><p className="text-sm font-semibold text-muted-foreground">Antes</p><p className="mt-1">{a.exemplo.antes}</p></div>
            <div><p className="text-sm font-semibold text-primary">Depois</p><p className="mt-1">{a.exemplo.depois}</p></div>
          </CardContent>
        </Card>
      )}
      <p className="text-sm text-muted-foreground">Gerado por IA e pode ter erros. Não use esta análise como único motivo para aceitar ou recusar um candidato.</p>
    </div>
  )
}

const Titulo = ({ children }: { children: string }) => <CardTitle className="text-lg font-bold"><h2>{children}</h2></CardTitle>

function Lista({ titulo, itens, falta }: { titulo: string; itens: string[]; falta?: boolean }) {
  const Icon = falta ? X : Check
  return (
    <div>
      <h3 className="mb-2 font-semibold">{titulo}</h3>
      <ul className="space-y-2">
        {itens.map((t) => <li key={t} className="flex gap-2.5"><Icon aria-hidden className={`mt-1 size-4 shrink-0 ${falta ? 'text-destructive' : 'text-primary'}`} />{t}</li>)}
      </ul>
    </div>
  )
}
