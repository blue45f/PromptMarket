import { Loader2, TriangleAlert } from 'lucide-react'

/** Shared presentation only; each Desk owns its requests and state transitions. */
export function DeskCloudLoading({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-[0.82rem] text-ink-soft dark:text-bone-soft">
      <Loader2 className="w-4 h-4 motion-safe:animate-spin" aria-hidden />
      {message}
    </div>
  )
}

export function DeskCloudLoadError({ message }: { message: string }) {
  return (
    <div role="alert" className="py-12 text-center">
      <span
        aria-hidden
        className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-coral/12 text-coral-deep dark:text-coral"
      >
        <TriangleAlert className="w-5 h-5" />
      </span>
      <p className="text-[0.88rem] font-medium text-ink dark:text-bone">{message}</p>
    </div>
  )
}
