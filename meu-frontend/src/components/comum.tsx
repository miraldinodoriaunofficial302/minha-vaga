// Peças da aplicação montadas sobre os componentes do shadcn/ui.
import { cloneElement, useId, type ReactElement, type ReactNode } from 'react'
import { Badge } from '#/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '#/components/ui/dialog'
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from '#/components/ui/empty'
import { Field, FieldDescription, FieldError, FieldLabel } from '#/components/ui/field'
import { cn, iniciais } from '#/lib/utils'

type ControlProps = { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }

export function FormField({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactElement<ControlProps> }) {
  const id = useId()
  return (
    <Field data-invalid={!!error} className="gap-2 [&_[data-slot=input]]:h-10 [&_[data-slot=native-select]]:h-10">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': error || hint ? `${id}-nota` : undefined })}
      {error ? <FieldError id={`${id}-nota`}>{error}</FieldError> : hint ? <FieldDescription id={`${id}-nota`}>{hint}</FieldDescription> : null}
    </Field>
  )
}

export function Monogram({ nome, className }: { nome: string; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-12 shrink-0 place-items-center rounded-md bg-secondary font-display text-lg font-bold text-secondary-foreground', className)}>
      {iniciais(nome)}
    </span>
  )
}

export function StatusTag({ status }: { status: 'DISPONIVEL' | 'PREENCHIDA' | 'EXPIRADA' }) {
  if (status === 'DISPONIVEL') {
    return (
      <Badge variant="secondary" className="gap-1.5 border border-primary/20 bg-secondary text-secondary-foreground">
        <span aria-hidden className="size-1.5 rounded-full bg-primary" />
        Disponível
      </Badge>
    )
  }
  if (status === 'EXPIRADA') {
    return <Badge variant="outline" className="border-coral/60 bg-coral-soft text-foreground">Expirada</Badge>
  }
  return <Badge variant="outline" className="text-muted-foreground">Preenchida</Badge>
}

export function VerifyTag({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <Badge variant="outline" className={ok ? 'border-primary/30 bg-secondary text-secondary-foreground' : 'border-coral/60 bg-coral-soft text-foreground'}>
      {children}
    </Badge>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Empty className="border bg-card/60">
      <EmptyHeader><EmptyTitle className="font-display text-xl font-semibold">{title}</EmptyTitle></EmptyHeader>
      {children ? <EmptyContent className="text-base text-muted-foreground">{children}</EmptyContent> : null}
    </Empty>
  )
}

export function Modal({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent {...(description ? {} : { 'aria-describedby': undefined })} className="max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
