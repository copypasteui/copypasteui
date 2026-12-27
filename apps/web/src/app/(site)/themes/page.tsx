import ThemesExplorer from "@/components/ThemesExplorer";
import { getTheme, templates, themes } from "@/lib/registry";
import { canonical } from "@/lib/seo";

export const metadata = {
  ...canonical("/themes"),
  title: "Themes",
  description:
    "Colours, corners and fonts that restyle every CopyPasteUI template and section at once, in light and dark. Works with shadcn/ui projects too.",
  openGraph: { images: [getTheme("midnight")?.thumbnailUrl ?? ""].filter(Boolean) },
};

// The template the theme thumbnails are shot on; a neutral page that shows colours and type well.
const SHOWCASE = "ledger-accountants";

export default function ThemesPage() {
  return (
    <main className="mx-auto max-w-[84rem] px-5 pt-12 sm:px-8 md:pt-20">
      <h1 className="page-title">Themes</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
        A theme sets the colours, fonts, corners and surfaces of a whole site, in light and dark. Every template follows it.
      </p>
      <ThemesExplorer
        themes={themes.map(({ slug, name, description, light, dark, fonts, radius, style, googleFontsUrl, license, thumbnailUrl }) => ({
          slug,
          name,
          description,
          light,
          dark,
          fonts,
          radius,
          look: style.label ?? null,
          googleFontsUrl,
          license,
          thumbnail: thumbnailUrl,
        }))}
        templates={templates.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))}
        defaultTheme="liquid"
        defaultTemplate={templates.some((t) => t.slug === SHOWCASE) ? SHOWCASE : templates[0]!.slug}
      />
    </main>
  );
}
