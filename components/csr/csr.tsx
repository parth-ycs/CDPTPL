import Image from "next/image";

import type { CSRInitiative } from "@/data/csr";

function InitiativeCard({
  item,
  index,
}: {
  item: CSRInitiative;
  index: number;
}) {
  const isReversed = index % 2 !== 0;

  return (
    <article
      className={`group grid grid-cols-1 items-center gap-8 py-10 md:grid-cols-2 md:gap-16 lg:gap-20 ${
        isReversed ? "md:flex-row-reverse" : ""
      }`}
    >
      {/* Image */}
      <div
        className={`relative aspect-[16/10] overflow-hidden rounded-sm bg-pale ${
          isReversed ? "md:order-2" : "md:order-1"
        }`}
      >
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
        />
      </div>

      {/* Content */}
      <div
        className={`flex flex-col items-start ${
          isReversed ? "md:order-1" : "md:order-2"
        }`}
      >
        <h3 className="max-w-xl font-heading text-h2 font-bold tracking-tight text-brand-deep">
          {item.title}
        </h3>

        <p className="mt-5 max-w-lg text-body text-muted">
          {item.description}
        </p>
      </div>
    </article>
  );
}

export default function CSR({
  initiatives,
}: {
  initiatives: CSRInitiative[];
}) {
  return (
    <div className="mx-auto max-w-[1500px]">
      {initiatives.length > 0 ? (
        <div>
          {initiatives.map((item, index) => (
            <InitiativeCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="border-y border-line py-16 text-center">
          <p className="font-heading text-h3 font-semibold text-brand-deep">
            No initiatives available at the moment.
          </p>
          <p className="mt-2 text-small text-muted">
            Check back soon for updates on our community and environmental
            programs.
          </p>
        </div>
      )}
    </div>
  );
}