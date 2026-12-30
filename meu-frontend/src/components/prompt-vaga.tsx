import { Check, Copy, RotateCcw } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Textarea } from '#/components/ui/textarea'
import { copyText } from '#/lib/utils'

type Props = {
  value: string
  original: string
  onChange: (v: string) => void
}

/** Mensagem de candidatura preparada para a vaga. O candidato pode personalizá-la sem alterar a versão publicada. */
export function PromptVaga({ value, original, onChange }: Props) {
  const id = useId()
  const pronto = useHydrated()
  const [copiado, setCopiado] = useState(false)
  const porCompletar = /\[[^\]]+\]/.test(value)
  const editada = value !== original

  useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(false), 2000)
    return () => clearTimeout(t)
  }, [copiado])

  const copiar = async () => {
    if (await copyText(value)) {
      setCopiado(true)
      toast.success('Mensagem de candidatura copiada.')
    } else toast.error('Não foi possível copiar. Selecione o texto e copie à mão.')
  }

  return (
    <section aria-labelledby={`${id}-titulo`} className="mt-10 max-w-[68ch] rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 id={`${id}-titulo`} className="text-xl font-bold"><label htmlFor={id}>Mensagem de candidatura</label></h2>
      <p id={`${id}-nota`} className="mt-1 text-sm text-muted-foreground">
        Preparada para esta oportunidade. Pode editá-la aqui — a versão original não é alterada. Complete o que está entre [ ] e envie por WhatsApp ou e-mail.
      </p>
      <Textarea id={id} aria-describedby={`${id}-nota`} readOnly={!pronto} value={value} onChange={(e) => onChange(e.target.value)} className="mt-4 min-h-56 bg-background p-4 text-base leading-relaxed md:text-base" />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="button" size="lg" className="h-11" disabled={!pronto || !value.trim()} onClick={copiar}>
          {copiado ? <Check /> : <Copy />}
          {copiado ? 'Copiada' : 'Copiar mensagem'}
        </Button>
        {editada && (
          <Button type="button" size="lg" variant="outline" className="h-11 bg-card" onClick={() => onChange(original)}>
            <RotateCcw />Repor mensagem original
          </Button>
        )}
        {porCompletar && <p className="text-sm text-muted-foreground">Ainda há campos entre [ ] por completar.</p>}
      </div>
    </section>
  )
}
