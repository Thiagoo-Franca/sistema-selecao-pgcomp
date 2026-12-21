import { useCallback, useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"

import { useQueryParamState } from "@/shared/hooks/use-query-param-state"

import { UploadCandidatos } from "@/features/candidates/shared/components/candidatos/upload-candidate"
import SearchBar from "@/shared/ui/search-bar"
import { CandidatosTab } from "@/features/candidates/shared/components/candidatos-tab/candidato-tab"
import { TABS } from "@/shared/lib/constants"
import { useUser } from "@/features/auth"
import type { Route } from "./+types/dashboard"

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
        {!!isAdmin && <UploadCandidatos />}
      </div>

      <CandidatosTab
        key={currentView.value}
        tabValue={currentView.value}
        type={currentView.type}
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