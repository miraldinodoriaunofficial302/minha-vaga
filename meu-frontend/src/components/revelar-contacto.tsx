import { useMutation } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { Check, Copy, Eye, Info, Loader2, Mail, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { copyText, formatPhone } from '#/lib/utils'
import type { Contacto } from '#/lib/types'
import { revelarContactos } from '#/server/functions'

type Props = { de: 'vagas' | 'empresas'; id: number; temContacto: boolean; temTelefone: boolean; assunto: string; mensagem: string }

/** Contacto do RH: escondido até a pessoa pedir para o ver, depois pode copiar, ligar ou abrir o WhatsApp. */
export function RevelarContacto({ de, id, temContacto, temTelefone, assunto, mensagem }: Props) {
  // Em redes lentas o botão aparece antes do JavaScript: só fica ativo quando o clique já funciona.
  const pronto = useHydrated()
  const lista = useRef<HTMLUListElement>(null)
  const revelar = useMutation({
    mutationFn: async () => {
      const res = await revelarContactos({ data: { de, id } })
      if (!res.ok) throw new Error(res.message)
      return res
    },
  })
  const dados = revelar.data

  // O botão desaparece ao revelar: leva o foco para os contactos.
  useEffect(() => {
    if (dados) lista.current?.focus()
  }, [dados])

  return (
    <Card className="gap-4 overflow-hidden border-coral/50 bg-coral-soft pb-0 shadow-none">
      <CardHeader className="px-5">
        <CardTitle className="font-display text-xl leading-tight font-bold">Fale diretamente com a empresa</CardTitle>
        <CardDescription className="text-foreground/75">
          {temTelefone
            ? 'Ligue ou envie a sua candidatura por WhatsApp ou e-mail. Pode escolher o canal que preferir.'
            : temContacto
              ? 'Envie a sua candidatura por e-mail, com a mensagem já preenchida.'
              : 'Esta empresa ainda não publicou um contacto de recrutamento.'}
        </CardDescription>
      </CardHeader>
      {temContacto && (
        <CardContent className="space-y-5 border-t-2 border-dashed border-foreground/25 px-5 py-5">
          {dados ? (
            <>
              <ul ref={lista} tabIndex={-1} aria-label="Contactos de recrutamento" className="space-y-3 outline-none">
                {dados.contactos.map((c, i) => (
                  <Numero key={c.id} contacto={c} mensagem={mensagem} etiqueta={dados.contactos.length > 1 ? `Contacto ${i + 1}` : undefined} />
                ))}
                {dados.email && <Email email={dados.email} assunto={assunto} mensagem={mensagem} />}
              </ul>
              <div className="flex gap-2.5 rounded-lg bg-card/70 p-3 text-sm text-foreground/85">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  A mensagem abre já preenchida no WhatsApp ou no e-mail. <strong>Anexe o seu currículo (PDF) na conversa ou no e-mail antes de enviar</strong> — a Minha Vaga não envia candidaturas nem guarda o seu currículo. Se o botão não abrir, copie o contacto e a mensagem e envie manualmente.
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <p aria-hidden className="font-display text-2xl font-bold tracking-wide text-foreground/45 select-none">{temTelefone ? '9•• ••• •••' : '•••••@•••••'}</p>
              <Button size="lg" className="h-11 w-full" disabled={!pronto || revelar.isPending} onClick={() => revelar.mutate()}>
                {revelar.isPending ? <Loader2 className="animate-spin" /> : <Eye />}
                {revelar.isPending ? 'A mostrar…' : 'Mostrar contacto'}
              </Button>
              {revelar.isError && <p role="alert" className="text-sm text-destructive">{revelar.error.message}</p>}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

function Numero({ contacto, mensagem, etiqueta }: { contacto: Contacto; mensagem: string; etiqueta?: string }) {
  const numero = formatPhone(contacto.telefone)
  const internacional = `+244${contacto.telefone}`

  return (
    <li className="space-y-3 rounded-lg bg-card/60 p-3.5">
      {etiqueta && <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{etiqueta}</p>}
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-2xl font-bold tabular-nums">{numero}</span>
        <Copiar texto={internacional} nome={numero} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button asChild className="h-10"><a href={`tel:${internacional}`}><Phone />Ligar</a></Button>
        <Button asChild variant="outline" className="h-10 bg-card">
          <a href={`https://wa.me/244${contacto.telefone}?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a>
        </Button>
      </div>
    </li>
  )
}

function Email({ email, assunto, mensagem }: { email: string; assunto: string; mensagem: string }) {
  // Os programas de e-mail esperam mudanças de linha CRLF.
  const href = `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(mensagem.replace(/\r?\n/g, '\r\n'))}`
  return (
    <li className="space-y-3 rounded-lg bg-card/60 p-3.5">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">E-mail</p>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 font-semibold break-all">{email}</span>
        <Copiar texto={email} nome={email} />
      </div>
      <Button asChild variant="outline" className="h-10 w-full bg-card"><a href={href}><Mail />Enviar candidatura por e-mail</a></Button>
    </li>
  )
}

function Copiar({ texto, nome }: { texto: string; nome: string }) {
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(false), 2000)
    return () => clearTimeout(t)
  }, [copiado])

  const copiar = async () => {
    if (await copyText(texto)) {
      setCopiado(true)
      toast.success('Contacto copiado.')
    } else toast.error(`Não foi possível copiar. O contacto é ${nome}.`)
  }

  return (
    <Button variant="outline" className="h-10 shrink-0 bg-card" onClick={copiar} aria-label={`Copiar ${nome}`}>
      {copiado ? <Check /> : <Copy />}
      {copiado ? 'Copiado' : 'Copiar'}
    </Button>
  )
}
