import PictureLink from "@/components/PictureLink";
import { requestTradeUrl, siteImage } from "@/lib/config";
import { industries } from "@/lib/industries";
import { templates, type TemplateItem } from "@/lib/registry";
import { canonical } from "@/lib/seo";

export const metadata = {
  ...canonical("/templates"),
  title: "Templates",
  description:
    "Free website templates for small businesses: cafés, restaurants, salons, trades, clinics, farms and more, each with its own theme, photography and sections.",
  openGraph: { images: [siteImage] },
};

export default function TemplatesPage() {
  const bySlug = new Map(templates.map((t) => [t.slug, t]));
  const listed = new Set(industries.flatMap((g) => g.slugs));
  const groups = [
    ...industries.map((g) => ({ ...g, items: g.slugs.map((s) => bySlug.get(s)).filter((t): t is TemplateItem => !!t) })),
    { id: "more", name: "More", blurb: "Other complete pages.", slugs: [], items: templates.filter((t) => !listed.has(t.slug)) },
  ].filter((g) => g.items.length);

  return (
    <main className="mx-auto max-w-[84rem] px-5 pt-12 sm:px-8 md:pt-20">
      <h1 className="page-title">Templates</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
        {templates.length} complete websites. Pick the closest to your business and one prompt builds the whole page.
      </p>

      <nav
        aria-label="Industries"
        className="sticky top-16 z-10 -mx-5 mt-8 flex [scrollbar-width:none] gap-7 overflow-x-auto bg-background/95 px-5 py-4 backdrop-blur-sm sm:-mx-8 sm:px-8"
      >
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="shrink-0 text-muted-foreground transition-colors hover:text-foreground">
            {g.name}
          </a>
        ))}
      </nav>

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="scroll-mt-28 pt-8 pb-16 md:pb-24">
          <h2 className="section-title">{g.name}</h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-2">
            {g.items.map((t) => {
              const [brand, kind] = t.name.split(" — ");
              return (
                <PictureLink
                  key={t.slug}
                  href={`/templates/${t.slug}`}
                  name={brand!}
                  aside={kind}
                  src={t.thumbnailUrl}
                  video={t.previewVideoUrl}
                  previewSrc={`/preview/template/${t.slug}`}
                />
              );
            })}
          </div>
        </section>
      ))}

      <section>
        <h2 className="section-title">Don&apos;t see your trade?</h2>
        <p className="mt-3 max-w-xl text-lg text-muted-foreground">Tell us what it is. The most-requested ones get built first.</p>
        <a href={requestTradeUrl()} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-lg text-link">
          Request a trade
        </a>
      </section>
    </main>
  );
}
