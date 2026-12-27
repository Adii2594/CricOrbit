export function MatchCardSkeleton() {
  return (
    <div className="card-surface p-5 animate-pulse space-y-4">
      <div className="flex justify-between">
        <div className="h-4 w-28 bg-inset rounded-lg" />
        <div className="h-5 w-16 bg-inset rounded-full" />
      </div>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-inset rounded-lg" />
            <div className="h-5 w-28 bg-inset rounded-lg" />
          </div>
          <div className="h-5 w-16 bg-inset rounded-lg" />
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-inset rounded-lg" />
            <div className="h-5 w-28 bg-inset rounded-lg" />
          </div>
          <div className="h-5 w-16 bg-inset rounded-lg" />
        </div>
      </div>
      <div className="h-4 w-48 bg-inset rounded-lg" />
    </div>
  );
}

export function MatchCentreSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="card-surface h-56 bg-surface" />
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-9 w-28 rounded-xl bg-inset" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-5">
          <div className="card-surface h-64" />
          <div className="card-surface h-80" />
        </div>
        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface h-64" />
          <div className="card-surface h-52" />
        </div>
      </div>
    </div>
  );
}
