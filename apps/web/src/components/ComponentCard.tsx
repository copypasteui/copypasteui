import PictureLink from "@/components/PictureLink";
import type { ComponentSummary } from "@/lib/registry";

export default function ComponentCard({ c, theme }: { c: ComponentSummary; theme: string }) {
  return (
    <PictureLink
      href={`/components/${c.category}/${c.slug}`}
      name={c.name}
      src={c.thumbnailUrl}
      video={c.previewVideoUrl}
      previewSrc={`/preview/${c.slug}?theme=${c.collection ? c.theme : theme}&frame=thumb`}
    />
  );
}
