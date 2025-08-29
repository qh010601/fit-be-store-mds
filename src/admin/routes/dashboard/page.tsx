import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChartBar } from "@medusajs/icons"
import { Container, Heading } from "@medusajs/ui"

const DashboardPage = () => {
  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h1">Dashboard</Heading>
      </div>
      <div className="p-6">
        <iframe 
          src="/admin/dashboard-view" 
          style={{ width: "100%", height: "calc(100vh - 200px)", border: "none" }}
          title="Dashboard"
        />
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Dashboard",
  icon: ChartBar,
})

export default DashboardPage