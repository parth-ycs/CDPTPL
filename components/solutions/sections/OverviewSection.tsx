import type { OverviewSectionData } from "../types";

export default function OverviewSection({
  data,
}: {
  data: OverviewSectionData;
}) {
  return (
    <section
      className="
        flex h-[360px] w-full flex-col justify-between
        rounded-2xl bg-brand-medium p-6 text-white
        sm:h-[300px] sm:p-8
        lg:h-[350px] lg:p-10
      "
    >
      {/* Content */}
      <div className="flex flex-col gap-2">
        <h2 className="font-heading font-bold text-h2">
          {data.heading}
        </h2>
        <p className="mt-4 text-base text-white/80 ">
          {data.description}
        </p>
      </div>
    </section>
  );
}