import { Skeleton } from "../../../../../shared/ui/skeleton"

export default function CandidatosTabLoading() {
  return (
    <div className="rounded-md border p-4">
      <Skeleton className="mb-2 h-8 w-full" />
      <Skeleton className="mb-2 h-12 w-full" />
      <Skeleton className="mb-2 h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  )
}
