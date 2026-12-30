export default function ProjectDetailLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Back link + header skeleton */}
      <div className="space-y-4">
        <div className="h-4 w-32 rounded-lg bg-white/5" />
        <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3">
              <div className="h-7 w-56 rounded-xl bg-white/10" />
              <div className="h-5 w-16 rounded-full bg-white/5" />
            </div>
            <div className="h-4 w-2/3 rounded-lg bg-white/5" />
            <div className="flex items-center gap-3 pt-1">
              <div className="h-1.5 w-32 rounded-full bg-white/10" />
              <div className="h-3 w-8 rounded bg-white/5" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-20 rounded-xl bg-white/5" />
            <div className="h-8 w-20 rounded-xl bg-white/5" />
          </div>
        </div>
      </div>

      {/* Quick-add skeleton */}
      <div className="glass-card rounded-2xl p-5 space-y-3 border border-white/5">
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-7 w-20 rounded-lg bg-white/5" />
          ))}
        </div>
        <div className="h-9 w-full rounded-xl bg-white/5" />
        <div className="h-24 w-full rounded-xl bg-white/5" />
        <div className="flex justify-end">
          <div className="h-9 w-36 rounded-xl bg-white/10" />
        </div>
      </div>

      {/* Entries skeleton */}
      <div className="space-y-3">
        <div className="h-3 w-40 rounded bg-white/5" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 space-y-3 border border-white/5">
            <div className="flex items-center gap-2">
              <div className="h-5 w-20 rounded-full bg-white/10" />
              <div className="h-3 w-28 rounded bg-white/5" />
            </div>
            <div className="h-4 w-1/3 rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/5" />
            <div className="h-4 w-4/5 rounded bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
