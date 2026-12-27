"use client";

import { useState } from "react";

export type Slice = { slug: string; name: string; image: string; share: number };

/** One page shown part in each theme. Choosing a theme shows the whole page in it; choosing it again goes back. */
export default function ThemeSlices({ slices, alt }: { slices: Slice[]; alt: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const width = (i: number) => (open === null ? slices[i]!.share : i === open ? 100 : 0);
  const left = (i: number) => slices.slice(0, i).reduce((sum, _, n) => sum + width(n), 0);

  return (
    <div>
      <div role="group" aria-label="Themes" className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-lg sm:gap-x-8">
        {slices.map((s, i) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className={`py-1 transition-colors ${open === null || open === i ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div role="img" aria-label={alt} className="relative aspect-[16/9] overflow-hidden rounded-xl bg-muted">
        {slices.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.slug}
            src={s.image}
            alt=""
            width={2160}
            height={1215}
            loading="lazy"
            className="absolute inset-0 size-full object-cover object-left-top transition-[clip-path] duration-500 ease-out motion-reduce:transition-none"
            style={{ clipPath: `inset(0 ${Math.max(0, 100 - left(i) - width(i))}% 0 ${left(i)}%)` }}
          />
        ))}
      </div>
    </div>
  );
}
