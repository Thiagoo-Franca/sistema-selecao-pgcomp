import { useCallback, useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"

import { useQueryParamState } from "@/shared/hooks/use-query-param-state"

import { UploadCandidatos } from "@/features/candidates/shared/components/candidatos/upload-candidate"
import SearchBar from "@/shared/ui/search-bar"
import { CandidatosTab } from "@/features/candidates/shared/components/candidatos-tab/candidato-tab"
import { TABS } from "@/shared/lib/constants"
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs"
import { useUser } from "@/features/auth"
import { Funnel } from "lucide-react"
import type { Route } from "./+types/dashboard"
import { AgendarEntrevistaDialog } from "@/features/entrevistas/components/agendar-entrevista-dialog"

const FILTER_TABS = [
  { value: "todos", label: "Todos" },
  { value: "aprovados-etapa-i", label: "Aprovados etapa I" },
  { value: "aprovados-etapa-ii", label: "Aprovados etapa II" },
  { value: "heteroidentificacao", label: "Lista heteroidentificação" },
] as const

export const meta: Route.MetaFunction = () => [
  {
    title: "SISSEL - Dashboard",
    "script:ld+json": JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Dashboard",
      description: "Página de dashboard do sistema de seleção de candidatos.",
    }),
  },
]

export default function Home() {
  const [searchQuery] = useQueryParamState("searchQuery", "")
  const [orderBy, setOrderBy] = useQueryParamState("orderBy", "nome")
  const [order, setOrder] = useQueryParamState<"asc" | "desc">("order", "asc")
  const [activeTab] = useQueryParamState("activeTab", "meus-candidatos")
  const [urlPage, setUrlPage] = useQueryParamState("page", 1)
  const [limit, setLimit] = useQueryParamState("limit", 10)
  const [, setSearchParams] = useSearchParams()
  const [filterTab, setFilterTab] = useState<(typeof FILTER_TABS)[number]["value"]>("todos")

  // Per-tab page state (keeps professors tab page, resets others on tab switch)
  const [tabPages, setTabPages] = useState<Record<string, number>>({})

  const navigate = useNavigate()

  const userQuery = useUser()
  const isAdmin = userQuery.data?.role === "ADMIN"

  const visibleTabs = TABS.filter((tab) => !tab.onlyAdmin || isAdmin)
  const currentTab = visibleTabs.some((t) => t.value === activeTab) ? activeTab : "meus-candidatos"

  // Current page for active tab: use tabPages if set, otherwise fall back to URL page
  const page = tabPages[currentTab] ?? urlPage

  const handleSort = useCallback(
    (key: string) => {
      const nextOrder = orderBy === key && order === "asc" ? "desc" : "asc"

      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.set("orderBy", JSON.stringify(key))
          params.set("page", "1")

          if (nextOrder === "asc") {
            params.delete("order")
          } else {
            params.set("order", JSON.stringify(nextOrder))
          }

          return params
        },
        { replace: true },
      )
      // Reset current tab's page to 1 when sorting
      setTabPages((prev) => ({ ...prev, [currentTab]: 1 }))
    },
    [currentTab, order, orderBy, setSearchParams],
  )

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          if (value === "") params.delete("searchQuery")
          else params.set("searchQuery", JSON.stringify(value))
          params.set("page", "1")
          return params
        },
        { replace: true },
      )
      // Reset current tab's page to 1 when searching
      setTabPages((prev) => ({ ...prev, [currentTab]: 1 }))
    },
    [currentTab, setSearchParams],
  )

  const handlePageChange = useCallback(
    (newPage: number) => {
      setTabPages((prev) => ({ ...prev, [currentTab]: newPage }))
      // Also sync to URL for the active tab
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.set("page", String(newPage))
          return params
        },
        { replace: true },
      )
    },
    [currentTab, setSearchParams],
  )

  const handleLimitChange = useCallback(
    (newLimit: number) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.set("limit", String(newLimit))
          params.set("page", "1")
          return params
        },
        { replace: true },
      )
      // Reset current tab's page to 1 when changing limit
      setTabPages((prev) => ({ ...prev, [currentTab]: 1 }))
    },
    [currentTab, setSearchParams],
  )

  useEffect(() => {
    if (!userQuery.data && !userQuery.isLoading) {
      navigate("/")
    }
  }, [userQuery.data, userQuery.isLoading, navigate])

  // Reset page to 1 when switching tabs (except for professores tab which keeps its page)
  useEffect(() => {
    setTabPages((prev) => {
      const newPages = { ...prev }
      // Keep professores tab page, reset others to 1
      Object.keys(newPages).forEach((tab) => {
        if (tab !== "professores") {
          newPages[tab] = 1
        }
      })
      // Ensure current tab has a page (default to 1 if not set)
      if (!newPages[currentTab]) {
        newPages[currentTab] = 1
      }
      return newPages
    })
  }, [currentTab])

  const currentView = visibleTabs.find((tab) => tab.value === currentTab) ?? TABS[0]

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <div className="flex w-full flex-col items-center gap-2 self-stretch md:flex-row md:gap-4">
          <SearchBar searchQuery={searchQuery} setSearchQuery={handleSearchChange} />
        </div>
        <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:justify-end md:w-auto">
          {!!isAdmin && <UploadCandidatos />}
          <AgendarEntrevistaDialog />
        </div>
      </div>

      <Tabs value={filterTab} onValueChange={(value) => setFilterTab(value as (typeof FILTER_TABS)[number]["value"])} className="mb-4">
        <TabsList className="relative flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-full border bg-white p-1 shadow-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex shrink-0 items-center px-2 text-muted-foreground" aria-hidden="true">
            <Funnel className="h-4 w-4" />
          </div>
          {FILTER_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="shrink-0 snap-center whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <CandidatosTab
        key={currentView.value}
        tabValue={currentView.value}
        type={currentView.type}
        aprovadosEtapaI={filterTab === "aprovados-etapa-i" ? true : undefined}
        aprovadoEtapaII={filterTab === "aprovados-etapa-ii" ? true : undefined}
        heteroidentificacao={filterTab === "heteroidentificacao" ? true : undefined}
        searchQuery={searchQuery}
        orderBy={orderBy}
        order={order}
        setOrderBy={setOrderBy}
        setOrder={setOrder}
        onSort={handleSort}
        page={page}
        limit={limit}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />
    </div>
  )
}