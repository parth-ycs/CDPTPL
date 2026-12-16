export default function SBULoading() {
  return (
    <main className="min-h-screen bg-white pt-[88px]">
      <div className="mx-auto max-w-[1400px] animate-pulse px-6 py-16 lg:px-12">
        <div className="mb-4 h-3 w-32 rounded bg-pale" />
        <div className="mb-6 h-12 w-2/3 rounded bg-pale" />
        <div className="mb-12 h-5 w-1/2 rounded bg-pale" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-line">
              <div className="aspect-[16/10] bg-pale" />
              <div className="space-y-3 p-6">
                <div className="h-6 w-3/4 rounded bg-pale" />
                <div className="h-4 w-full rounded bg-pale" />
                <div className="h-4 w-2/3 rounded bg-pale" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}