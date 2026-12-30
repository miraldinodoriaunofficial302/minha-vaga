import VagaPage from '#/components/features/vagas/vaga.page.tsx';
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vagas/')({
  component: RouteComponent,
})

function RouteComponent() {
  return(
    <>
      <VagaPage />
    </>
  )
}
