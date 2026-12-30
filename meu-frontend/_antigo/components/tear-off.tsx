import { Phone } from 'lucide-react'
import { formatPhone } from '#/lib/utils'
import type { Contacto } from '#/lib/types'

/** Contactos como as tiras destacáveis dos anúncios colados na rua. */
export function TearOff({ contactos, assunto }: { contactos: Contacto[]; assunto: string }) {
  if (contactos.length === 0)
    return <p className="rounded-xl border border-dashed border-line p-5 text-muted">Esta empresa ainda não publicou um contacto.</p>

  return (
    <div className="overflow-hidden rounded-xl border border-ink/15 bg-sun-soft">
      <p className="px-5 pt-5 pb-4 font-display text-xl font-bold">Interessa-lhe? Fale com a empresa.</p>
      <ul className="border-t-2 border-dashed border-ink/30">
        {contactos.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-ink/30 px-5 py-4 last:border-b-0">
            <span className="font-display text-2xl font-bold tabular-nums">{formatPhone(c.telefone)}</span>
            <span className="flex gap-2">
              <a className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest px-3 text-sm font-semibold text-white hover:bg-forest-deep" href={`tel:+244${c.telefone}`}>
                <Phone className="size-4" /> Ligar
              </a>
              <a
                className="inline-flex h-9 items-center rounded-lg border border-ink/25 bg-white px-3 text-sm font-semibold hover:border-forest"
                href={`https://wa.me/244${c.telefone}?text=${encodeURIComponent(`Olá, vi a vaga "${assunto}" no Find My Job.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
