export default function SolutionDetailLoading() {
  return (
    <main className="min-h-screen bg-white pt-[88px]">
      <div className="mx-auto max-w-[1400px] animate-pulse px-6 py-16 lg:px-12">
        <div className="mb-4 h-3 w-32 rounded bg-pale" />
        <div className="mb-6 h-12 w-2/3 rounded bg-pale" />
        <div className="mb-12 h-5 w-1/2 rounded bg-pale" />
        <div className="grid gap-10 lg:grid-cols-4">
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 rounded bg-pale" />
            ))}
          </div>
          <div className="space-y-6 lg:col-span-3">
            <div className="h-64 rounded-xl bg-pale" />
            <div className="h-48 rounded-xl bg-pale" />
          </div>
        </div>
      </div>
    </main>
  );
}