import Link from "next/link";
import type { DownloadsResourcesSectionData } from "@/components/solutions/types";

export default function DownloadsResourcesSection({
  data,
}: {
  data: DownloadsResourcesSectionData;
}) {
  const headingId = `${data.id}-heading`;

  return (
    <section
      id={data.id}
      aria-labelledby={headingId}
      className="scroll-mt-[88px] rounded-2xl bg-pale py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.18em] text-brand-red">
            <span className="h-px w-8 bg-brand-red" aria-hidden="true" />
            {data.label ?? "Downloads & resources"}
          </p>
          <h2
            id={headingId}
            className="mt-3 font-heading text-h2 font-semibold tracking-tight text-brand-deep"
          >
            {data.heading}
          </h2>
          {data.intro && (
            <p className="mt-4 text-lead text-muted">{data.intro}</p>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {data.items.map((item, index) => (
            <Link
              key={`${item.title}-${index}`}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noreferrer" : undefined}
              className="group flex items-center justify-between gap-5 rounded-xl border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-sm"
            >
              <span>
                <span className="block font-semibold text-brand-deep">
                  {item.title}
                </span>
                {item.description && (
                  <span className="mt-1 block text-small leading-6 text-muted">
                    {item.description}
                  </span>
                )}
                {item.fileType && (
                  <span className="mt-2 inline-flex rounded-md border border-line bg-pale px-2 py-0.5 text-caption font-medium uppercase tracking-wider text-muted">
                    {item.fileType}
                  </span>
                )}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-lg text-brand-red transition-transform duration-300 group-hover:translate-x-1"
              >
                ↗
              </span>
            </Link>
          ))}
        </div>

        {data.note && (
          <p className="mt-6 border-l-2 border-brand-red/40 pl-4 text-caption text-muted">
            {data.note}
          </p>
        )}
      </div>
    </section>
  );
}