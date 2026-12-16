// app/loading.tsx (covers all routes globally)
export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Matches PageHero height & dark theme so Navbar stays readable */}
      <div className="flex min-h-[100svh] w-full flex-col justify-end bg-[#081a35] px-6 pb-12 pt-32 sm:px-10 sm:pb-16 lg:px-16 lg:pb-20">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="max-w-[860px] space-y-6">
            <div className="h-12 w-3/4 animate-pulse rounded-lg bg-white/10 sm:h-16" />
            <div className="h-5 w-full max-w-[560px] animate-pulse rounded bg-white/10" />
            <div className="h-5 w-2/3 max-w-[420px] animate-pulse rounded bg-white/10" />
            <div className="pt-4">
              <div className="h-12 w-40 animate-pulse rounded-full bg-white/15" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}