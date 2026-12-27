export default function Loading() {
  return <div role="status" className="flex min-h-[50svh] items-center justify-center gap-3 text-sm text-gray-600">
    <span aria-hidden className="size-5 rounded-full border-2 border-gray-200 border-t-[#a94a2e] motion-safe:animate-spin" />
    Loading…
  </div>;
}
