import { cva, type VariantProps } from 'class-variance-authority'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn, iniciais } from '#/lib/utils'

export const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'bg-forest text-white hover:bg-forest-deep',
        sun: 'bg-sun text-ink hover:bg-[#d49a1e]',
        outline: 'border border-line bg-white text-ink hover:border-forest',
        ghost: 'text-muted hover:bg-leaf hover:text-ink',
        danger: 'border border-line bg-white text-brick hover:border-brick',
      },
      size: { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-[0.95rem]' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({ variant, size, className, type = 'button', ...props }: ComponentProps<'button'> & VariantProps<typeof button>) {
  return <button type={type} className={cn(button({ variant, size }), className)} {...props} />
}

export const inputClass =
  'w-full rounded-lg border border-line bg-white px-3.5 h-11 text-base text-ink placeholder:text-muted/70 focus:border-forest aria-[invalid=true]:border-brick'

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 block text-sm text-brick">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-sm text-muted">{hint}</span>
      ) : null}
    </label>
  )
}

export function Monogram({ nome, className }: { nome: string; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-12 shrink-0 place-items-center rounded-md bg-leaf font-display text-lg font-bold text-forest', className)}>
      {iniciais(nome)}
    </span>
  )
}

export function StatusTag({ status }: { status: 'DISPONIVEL' | 'PREENCHIDA' }) {
  const open = status === 'DISPONIVEL'
  return (
    <span className={cn('inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold', open ? 'bg-leaf text-forest' : 'bg-line/60 text-muted')}>
      {open ? 'Disponível' : 'Preenchida'}
    </span>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/60 px-6 py-12 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-muted">{children}</div> : null}
    </div>
  )
}

export function Modal({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45 data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-paper p-5 shadow-2xl data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[32rem] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:p-7"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-display text-2xl font-bold">{title}</Dialog.Title>
              {description ? <Dialog.Description className="mt-1 text-sm text-muted">{description}</Dialog.Description> : null}
            </div>
            <Dialog.Close className={button({ variant: 'ghost', size: 'sm' })} aria-label="Fechar">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
