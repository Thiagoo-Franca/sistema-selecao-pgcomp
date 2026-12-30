import { Menu, PanelRight } from "lucide-react"
import { Button } from "@/shared/ui/button"
import { useSidebar } from "@/shared/ui/sidebar"

export default function HeaderBrand() {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label="Alternar menu lateral"
      className="size-9"
    >
      <Menu className="size-5 md:hidden" />
      <PanelRight className="hidden size-5 md:block" />
    </Button>
  )
}
