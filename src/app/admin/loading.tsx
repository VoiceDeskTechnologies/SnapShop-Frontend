export default function AdminLoading() {
  return <div role="status" className="space-y-4 motion-safe:animate-pulse">
    <span className="sr-only">Loading administration page</span>
    <div className="h-8 w-48 rounded-lg bg-stone-200"/>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="h-32 rounded-2xl bg-white"/>
      <div className="h-32 rounded-2xl bg-white"/>
    </div>
    <div className="h-64 rounded-2xl bg-white"/>
  </div>;
}
