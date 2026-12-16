export default function ProjectDetailLoading() {
  return (
    <main className="min-h-screen bg-white pt-[88px]">
      <div className="mx-auto max-w-7xl animate-pulse px-6 py-12 lg:px-16 lg:py-20">
        <div className="mb-4 h-3 w-32 rounded bg-pale" />
        <div className="mb-6 h-12 w-2/3 rounded bg-pale" />
        <div className="mb-12 h-5 w-1/2 rounded bg-pale" />

        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4">
            <div className="h-9 w-3/4 rounded bg-pale" />
            <div className="h-4 w-full rounded bg-pale" />
            <div className="h-4 w-5/6 rounded bg-pale" />
            <div className="h-4 w-4/6 rounded bg-pale" />
          </div>
          <div className="aspect-[16/10] rounded-2xl bg-pale" />
        </div>
      </div>
    </main>
  );
}