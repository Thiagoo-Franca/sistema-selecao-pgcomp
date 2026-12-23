import { Outlet } from "react-router"
import { SidebarInset, SidebarProvider } from "@/shared/ui/sidebar"
import { AppSidebar } from "./app-sidebar"
import { Header } from "./header/header"

export default function AppLayout() {
  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset className="min-w-0 overflow-x-hidden">
        <Header className="mb-6" />
        <div className="mx-auto w-full min-w-0 max-w-[1440px] px-4 pb-4 md:px-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
