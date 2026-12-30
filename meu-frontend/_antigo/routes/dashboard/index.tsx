import DashboardLayout from '#/components/features/dasboard/layout.tsx';
import StatsLayout from '#/components/features/dasboard/stats.tsx';
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  return(
    <>
      <DashboardLayout>
        <StatsLayout />
      </DashboardLayout>
    </>
  )
}
