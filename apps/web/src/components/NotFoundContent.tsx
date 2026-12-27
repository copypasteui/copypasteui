import NotFoundSuggestions from "@/components/NotFoundSuggestions";
import PictureLink from "@/components/PictureLink";
import { getTemplate, type TemplateItem } from "@/lib/registry";

const popular = ["olea-restaurant", "verelle-salon", "fixwell-trades", "mossbrook-vets"]
  .map((s) => getTemplate(s))
  .filter((t): t is TemplateItem => !!t);

/** The 404 body. Wrapped in the site chrome by app/not-found.tsx; inside the site layout already for app/(site)/not-found.tsx. */
export default function NotFoundContent() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <p aria-hidden className="flex gap-2 text-2xl">
        <kbd className="keycap">⌘</kbd>
        <kbd className="keycap bg-accent text-accent-foreground">Z</kbd>
      </p>
      <h1 className="mt-3 max-w-2xl page-title">Undo doesn&apos;t work here, but search does.</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        This page doesn&apos;t exist. The link may be old, or a section may have been renamed. Everything is still free and one search away.
      </p>

      <NotFoundSuggestions />

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight">Popular templates</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((t) => (
            <PictureLink
              key={t.slug}
              href={`/templates/${t.slug}`}
              name={t.name.split(" — ")[0]!}
              src={t.thumbnailUrl}
              video={t.previewVideoUrl}
              previewSrc={`/preview/template/${t.slug}`}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
