import { BookOpen, GraduationCap, User, Users, Video } from "lucide-react"
import { Link, useLocation, useSearchParams } from "react-router"

import { useUser } from "@/features/auth"
import { TABS } from "@/shared/lib/constants"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/ui/sidebar"

const TAB_ICONS = {
  "meus-candidatos": User,
  "candidatos-mestrado": GraduationCap,
  "candidatos-doutorado": BookOpen,
  professores: Users,
} as const

function getActiveTab(raw: string | null) {
  if (raw === null) return "meus-candidatos"
  try {
    return JSON.parse(raw) as string
  } catch {
    return "meus-candidatos"
  }
}

export function AppSidebar() {
  const userQuery = useUser()
  const isAdmin = userQuery.data?.role === "ADMIN"
  const { setOpenMobile } = useSidebar()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const currentTab = getActiveTab(searchParams.get("activeTab"))
  const isDashboard = location.pathname === "/dashboard"

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link
          to="/dashboard"
          className="flex flex-col items-center gap-2 rounded-lg px-2 py-2 text-center transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring active:opacity-70 sm:hover:opacity-80"
        >
          <img
            src="/icc-ufba.png"
            alt="Instituto de Computação da Universidade Federal da Bahia"
            decoding="async"
            className="h-auto w-20 shrink-0 object-contain md:w-24"
          />
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            Sistema seleção
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {TABS.filter((tab) => !tab.onlyAdmin).map((tab) => {
                const Icon = TAB_ICONS[tab.value]
                const isActive = isDashboard && currentTab === tab.value

                return (
                  <SidebarMenuItem key={tab.value}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={tab.label}>
                      <Link
                        to={`/dashboard?activeTab=${JSON.stringify(tab.value)}`}
                        onClick={() => setOpenMobile(false)}
                      >
                        <Icon />
                        <span>{tab.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location.pathname === "/entrevistas"}
                  tooltip="Entrevistas"
                >
                  <Link
                    to="/entrevistas"
                    onClick={() => setOpenMobile(false)}
                  >
                    <Video />
                    <span>Entrevistas</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={isDashboard && currentTab === "professores"}
                    tooltip="Professores"
                  >
                    <Link
                      to="/dashboard?activeTab=professores"
                      onClick={() => setOpenMobile(false)}
                    >
                      <Users />
                      <span>Professores</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
