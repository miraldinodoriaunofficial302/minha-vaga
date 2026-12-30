import { useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import type { Result } from '#/lib/types'

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  )
}

/** Executa uma escrita, avisa o resultado, atualiza os dados e trata a sessão expirada. */
export function useAction() {
  const router = useRouter()
  const queryClient = useQueryClient()
  return async (run: () => Promise<Result>, success?: string): Promise<Result> => {
    let res: Result
    try {
      res = await run()
    } catch {
      res = { ok: false, message: 'Não foi possível completar o pedido. Tente de novo.' }
    }
    if (res.ok) {
      await queryClient.invalidateQueries()
      if (success) toast.success(success)
    } else {
      toast.error(res.message)
      if (res.expired) {
        await router.invalidate()
        await router.navigate({ to: '/login' })
      }
    }
    return res
  }
}
