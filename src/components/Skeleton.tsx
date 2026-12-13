function Bone({ className }: { className: string }) {
  return <div className={`bg-paper-deep motion-safe:animate-pulse ${className}`} />
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
      <span className="sr-only">Loading the catalog</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true">
          <Bone className="aspect-[4/5] w-full" />
          <Bone className="mt-4 h-3 w-16" />
          <Bone className="mt-3 h-6 w-3/4" />
          <Bone className="mt-3 h-4 w-1/3" />
        </div>
      ))}
    </div>
  )
}

export function ProductPageSkeleton() {
  return (
    <div role="status" className="grid gap-10 lg:grid-cols-2">
      <span className="sr-only">Loading this piece</span>
      <div aria-hidden="true">
        <Bone className="aspect-[4/5] w-full" />
        <div className="mt-3 flex gap-3">
          <Bone className="size-16" />
          <Bone className="size-16" />
          <Bone className="size-16" />
        </div>
      </div>
      <div aria-hidden="true" className="space-y-4">
        <Bone className="h-3 w-32" />
        <Bone className="h-12 w-4/5" />
        <Bone className="h-4 w-24" />
        <Bone className="h-20 w-full" />
        <Bone className="h-11 w-48" />
      </div>
    </div>
  )
}

export function CategorySkeleton() {
  return (
    <div role="status" className="grid grid-cols-2 gap-3 md:grid-cols-5">
      <span className="sr-only">Loading categories</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} aria-hidden="true" className="aspect-[3/4] bg-paper-deep motion-safe:animate-pulse" />
      ))}
    </div>
  )
}
