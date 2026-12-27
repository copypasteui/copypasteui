import Link from "next/link";
import PictureLink from "@/components/PictureLink";
import { components, getComponent, summarize, templates } from "@/lib/registry";
import { canonical } from "@/lib/seo";

export const metadata = {
  ...canonical("/backgrounds"),
  title: "Backgrounds",
  description:
    "Free animated backgrounds: live WebGL, canvas and CSS effects, and free photos brought to life with parallax, light and particles. No video files to host.",
  openGraph: { images: [getComponent("silk-waves-background")?.thumbnailUrl ?? ""].filter(Boolean) },
};

const technique = (tags: string[]) =>
  tags.includes("photo")
    ? "Photo"
    : tags.includes("webgl") || tags.includes("shader")
      ? "WebGL"
      : tags.includes("canvas")
        ? "Canvas"
        : tags.includes("svg")
          ? "SVG"
          : "CSS";

export default function BackgroundsPage() {
  const backgrounds = components
    .filter((c) => c.category === "background")
    .map(summarize)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  const showcases = templates.filter((t) => t.slug === "aether-ai" || t.slug === "prism-design");

  return (
    <main className="mx-auto max-w-[84rem] px-5 pt-12 sm:px-8 md:pt-20">
      <p className="text-sm text-muted-foreground">
        <Link href="/components" className="hover:text-foreground">
          Sections
        </Link>{" "}
        / Backgrounds
      </p>
      <h1 className="mt-2 page-title">Backgrounds</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
        Put one behind any section. They&apos;re drawn in code or from a photo, take your theme&apos;s colours and hold still for visitors
        who reduce motion.
      </p>

      <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
        {backgrounds.map((c) => (
          <PictureLink
            key={c.slug}
            href={`/components/background/${c.slug}`}
            name={c.name.replace(/ Background$/, "")}
            aside={technique(c.tags)}
            src={c.thumbnailUrl}
            video={c.previewVideoUrl}
            previewSrc={`/preview/${c.slug}?theme=${c.theme}&frame=thumb`}
            play="view"
            shape="aspect-[16/9]"
          />
        ))}
      </div>

      <section className="mt-24">
        <h2 className="section-title">See them in a full page</h2>
        <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {showcases.map((t) => (
            <PictureLink
              key={t.slug}
              href={`/templates/${t.slug}`}
              name={t.name.split(" — ")[0]!}
              aside={t.name.split(" — ")[1]}
              src={t.thumbnailUrl}
              video={t.previewVideoUrl}
              previewSrc={`/preview/template/${t.slug}`}
              play="view"
            />
          ))}
        </div>
      </section>
    </main>
  );
}
