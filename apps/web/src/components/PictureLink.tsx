import Link from "next/link";
import Thumb from "@/components/Thumb";

/** A picture that opens a page, with its name and at most one quiet word beside it. The grids are made of these. */
export default function PictureLink({
  href,
  name,
  aside,
  src,
  video,
  previewSrc,
  play,
  shape = "aspect-[16/10]",
}: {
  href: string;
  name: string;
  aside?: string | undefined;
  src: string;
  video?: string | null | undefined;
  previewSrc: string;
  play?: "hover" | "view" | undefined;
  shape?: string;
}) {
  return (
    <Link href={href} className="group block min-w-0">
      <span className={`relative block overflow-hidden rounded-xl bg-muted ${shape}`}>
        <Thumb src={src} video={video} previewSrc={previewSrc} alt="" play={play} />
      </span>
      <span className="mt-3 flex items-baseline justify-between gap-4">
        <span className="font-medium">{name}</span>
        {aside && <span className="min-w-0 truncate text-muted-foreground">{aside}</span>}
      </span>
    </Link>
  );
}
