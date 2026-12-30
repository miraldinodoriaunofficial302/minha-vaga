import { Link, useRouter } from '@tanstack/react-router'
import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { EmptyState } from '#/components/comum'
import { Button } from '#/components/ui/button'

export function NaoEncontrado() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <EmptyState title="Página não encontrada">
        <p>A vaga pode ter sido retirada ou o endereço está errado.</p>
        <Button asChild><Link to="/vagas">Ver vagas disponíveis</Link></Button>
      </EmptyState>
    </main>
  )
}

export function Erro() {
  const router = useRouter()
  const { reset } = useQueryErrorResetBoundary()
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <EmptyState title="Não foi possível carregar esta página">
        <p>Verifique a ligação à internet e tente de novo.</p>
        <Button onClick={() => { reset(); void router.invalidate() }}>Tentar de novo</Button>
      </EmptyState>
    </main>
  )
}
