import { Link } from '@tanstack/react-router'
import { CalendarDays, Clock3, MapPin } from 'lucide-react'
import { Monogram } from '#/components/comum'
import { Badge } from '#/components/ui/badge'
import { formatarDataCurta, plural } from '#/lib/utils'
import type { Vaga } from '#/lib/types'

export function VagaRow({ vaga }: { vaga: Vaga }) {
  const publicada = formatarDataCurta(vaga.dataPublicacao)
  return (
    <li>
      <Link to="/vagas/$id" params={{ id: String(vaga.id) }} className="group flex gap-4 px-4 py-5 hover:bg-secondary/50 sm:px-6">
        <Monogram nome={vaga.empresa.nome} className="max-sm:size-10 max-sm:text-base" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h3 className="text-lg font-bold break-words group-hover:text-primary sm:text-xl">{vaga.titulo}</h3>
            <Badge variant="secondary" className="gap-1.5 border border-primary/20 bg-secondary font-semibold text-secondary-foreground">
              <span aria-hidden className="size-1.5 rounded-full bg-primary" />
              Disponível
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-semibold">{vaga.empresa.nome}</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground"><MapPin className="size-3.5" />{vaga.empresa.localidade}</span>
            {publicada && <span className="inline-flex items-center gap-1 text-muted-foreground"><CalendarDays className="size-3.5" />Publicada a {publicada}</span>}
          </p>
          {(vaga.tipo || vaga.categoria) && (
            <p className="mt-2 flex flex-wrap gap-1.5">
              {vaga.tipo && <Badge variant="outline" className="bg-card font-semibold">{vaga.tipo}</Badge>}
              {vaga.categoria && <Badge variant="outline" className="bg-card font-semibold">{vaga.categoria}</Badge>}
            </p>
          )}
          <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-muted-foreground">{vaga.descricao}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {vaga.requisitos.length > 0 && <span>{plural(vaga.requisitos.length, 'requisito', 'requisitos')}</span>}
            {vaga.dataValidade && (
              <span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />Candidaturas até {formatarDataCurta(vaga.dataValidade)}</span>
            )}
          </p>
        </div>
      </Link>
    </li>
  )
}
