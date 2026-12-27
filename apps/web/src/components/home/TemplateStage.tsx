"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type StageItem = { slug: string; trade: string; brand: string; image: string };

/** One large template at a time. The trade names above it swap the picture; nothing moves until you ask it to. */
export default function TemplateStage({ items }: { items: StageItem[] }) {
  const [active, setActive] = useState(0);
  // Only the first picture counts towards the page's load; the rest come in afterwards so switching is instant.
  const [loadRest, setLoadRest] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setLoadRest(true), 1200);
    return () => clearTimeout(id);
  }, []);
  const current = items[active]!;

  return (
    <div>
      <div role="group" aria-label="Example trades" className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-lg sm:gap-x-8">
        {items.map((t, i) => (
          <button
            key={t.slug}
            type="button"
            aria-pressed={i === active}
            onClick={() => {
              setLoadRest(true);
              setActive(i);
            }}
            className={`py-1 transition-colors ${i === active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t.trade}
          </button>
        ))}
      </div>
      <Link
        href={`/templates/${current.slug}`}
        aria-label={`Open the ${current.brand} template`}
        className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-muted sm:aspect-[16/10]"
      >
        {items.map((t, i) =>
          i === active || loadRest ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={t.slug}
              src={t.image}
              alt={i === active ? `${t.brand}, a ${t.trade.toLowerCase()} website template` : ""}
              width={2160}
              height={1350}
              fetchPriority={i === 0 ? "high" : "low"}
              className={`absolute inset-0 size-full object-cover object-top transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
            />
          ) : null,
        )}
      </Link>
    </div>
  );
}
