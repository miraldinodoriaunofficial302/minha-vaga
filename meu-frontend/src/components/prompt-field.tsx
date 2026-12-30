import { Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { FormField } from '#/components/comum'
import { Button } from '#/components/ui/button'
import { Textarea } from '#/components/ui/textarea'
import { mensagemPadrao } from '#/lib/utils'
import { gerarPrompt } from '#/server/functions'

export type DadosPrompt = {
  titulo: string
  descricao: string
  requisitos: string[]
  empresaId: number
  responsabilidades?: string
  informacoesAdicionais?: string
  categoria?: string
  tipo?: string
}

type Props = {
  value: string
  onChange: (prompt: string) => void
  error?: string
  /** null: ainda faltam dados da vaga (quem chama mostra os erros). */
  dados: () => Promise<DadosPrompt | null> | DadosPrompt | null
}

/** Mensagem de candidatura que o candidato vai copiar ou enviar. A IA faz a primeira versão e a pessoa ajusta. */
export function PromptField({ value, onChange, error, dados }: Props) {
  const [aGerar, setAGerar] = useState(false)

  const gerar = async () => {
    const vaga = await dados()
    if (!vaga) return
    setAGerar(true)
    const res = await gerarPrompt({ data: vaga }).catch(() => ({ ok: false as const, message: 'A IA não respondeu.' }))
    setAGerar(false)
    if (res.ok) return onChange(res.prompt)
    // A IA nunca deve impedir a publicação: fica um texto simples para editar.
    if (!value.trim()) onChange(mensagemPadrao(vaga.titulo))
    toast.warning(value.trim() ? res.message : `${res.message} Deixámos uma mensagem simples para editar.`)
  }

  return (
    <div className="space-y-2">
      <FormField
        label="Mensagem de candidatura"
        hint="É a mensagem que o candidato copia ou envia por WhatsApp e e-mail. Deixe entre [ ] o que ele deve completar. Se ficar vazia, o candidato vê o modelo padrão."
        error={error}
      >
        <Textarea rows={8} maxLength={1500} disabled={aGerar} placeholder="Ex.: Exmos. Senhores, venho por este meio apresentar a minha candidatura à vaga de [NOME DA VAGA]…" value={value} onChange={(e) => onChange(e.target.value)} />
      </FormField>
      <Button type="button" variant="outline" disabled={aGerar} onClick={gerar}>
        {aGerar ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {aGerar ? 'A escrever…' : value.trim() ? 'Gerar outra versão' : 'Gerar com IA'}
      </Button>
    </div>
  )
}
