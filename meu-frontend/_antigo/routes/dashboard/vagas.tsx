import DashboardLayout from '#/components/features/dasboard/layout.tsx';
import DashboardVagas from '#/components/features/dasboard/vagas/vaga.page.tsx';
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/vagas')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <DashboardLayout>
        <DashboardVagas />
      </DashboardLayout>
    </>
  )
}
