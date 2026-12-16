export default function BlogDetailLoading() {
  return (
    <main className="min-h-screen bg-white pt-[88px]">
      <article className="mx-auto max-w-[780px] animate-pulse px-6 pb-20 pt-12 md:pt-16 lg:px-8">
        <div className="mb-4 h-3 w-32 rounded bg-pale" />
        <div className="mb-4 h-10 w-5/6 rounded bg-pale" />
        <div className="mb-8 h-4 w-48 rounded bg-pale" />
        <div className="my-10 aspect-[16/9] rounded-lg bg-pale" />
        <div className="space-y-4">
          <div className="h-4 w-full rounded bg-pale" />
          <div className="h-4 w-11/12 rounded bg-pale" />
          <div className="h-4 w-4/5 rounded bg-pale" />
          <div className="h-4 w-full rounded bg-pale" />
        </div>
      </article>
    </main>
  );
}