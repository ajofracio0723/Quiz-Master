export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="bg-card border border-border rounded-lg p-6 space-y-4 animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
          <div className="h-10 w-32 bg-muted rounded mx-auto" />
          <div className="h-6 w-64 bg-muted rounded mx-auto" />
          <div className="h-24 w-40 bg-muted rounded mx-auto" />
          <div className="grid grid-cols-3 gap-4 pt-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-4">
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}
