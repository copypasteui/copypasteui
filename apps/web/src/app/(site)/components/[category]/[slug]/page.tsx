import Link from "next/link";
import { notFound } from "next/navigation";
import ComponentCard from "@/components/ComponentCard";
import ComponentDetail from "@/components/ComponentDetail";
import { githubUrl, license } from "@/lib/config";
import { components, defaultTheme, getCategory, getComponent, getTemplate, summarize } from "@/lib/registry";
import { JsonLd, abs, breadcrumbs, canonical, freeWork } from "@/lib/seo";
import { themeOptions } from "@/lib/view";

export const generateStaticParams = () => components.map((c) => ({ category: c.category, slug: c.slug }));
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = getComponent((await params).slug);
  return c
    ? {
        ...canonical(`/components/${c.category}/${c.slug}`),
        title: `${c.name} — free ${c.category.replace(/-/g, " ")} section`,
        description:
          `${c.description} Free React + Tailwind section: copy one prompt into Lovable, Bolt or v0, or install it with the MCP or shadcn CLI.`.slice(
            0,
            300,
          ),
        openGraph: { images: [{ url: c.thumbnailUrl, width: 1280, height: 800 }] },
        twitter: { card: "summary_large_image" as const, images: [c.thumbnailUrl] },
      }
    : {};
}

export default async function ComponentPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const c = getComponent(slug);
  if (!c || c.category !== category) notFound();
  const cat = getCategory(category)!;
  const related = components
    .filter((x) => x.category === category && x.slug !== slug)
    .slice(0, 3)
    .map(summarize);
  const source = `${githubUrl}/tree/main/registry/components/${category}/${slug}`;
  const collection = c.collection ? getTemplate(c.collection) : undefined;
  const siblings = collection ? collection.sections.filter((s) => s !== slug).map((s) => summarize(getComponent(s)!)) : [];

  return (
    <main className="mx-auto max-w-[84rem] px-5 pt-10 sm:px-8">
      <JsonLd
        data={[
          breadcrumbs([
            ["Sections", "/components"],
            [cat.name, `/components/${category}`],
            [c.name, `/components/${category}/${slug}`],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            name: c.name,
            description: c.description,
            url: abs(`/components/${category}/${slug}`),
            image: c.thumbnailUrl,
            programmingLanguage: "TypeScript (React, Tailwind CSS)",
            codeRepository: source,
            keywords: [cat.name, ...c.tags].join(", "),
            author: {
              "@type": "Person",
              name: c.author.name,
              ...(c.author.github ? { url: `https://github.com/${c.author.github}` } : {}),
            },
            dateCreated: c.createdAt,
            ...freeWork(c.license),
          },
        ]}
      />
      <nav className="text-sm text-muted-foreground">
        <Link href="/components" className="hover:text-foreground">
          Sections
        </Link>{" "}
        /{" "}
        <Link href={`/components/${category}`} className="hover:text-foreground">
          {cat.name}
        </Link>
      </nav>
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="page-title">{c.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">{c.description}</p>
        </div>
        <p className="flex shrink-0 gap-5 text-sm text-muted-foreground">
          <span title={c.license === license.id ? undefined : `Contributed under the ${c.license} licence`}>
            {c.license === license.id ? "Free for commercial use" : `${c.license} licence`}
          </span>
          <a href={source} className="transition-colors hover:text-foreground">
            by {c.author.github ? `@${c.author.github}` : c.author.name}
          </a>
        </p>
      </div>

      <div className="mt-8">
        <ComponentDetail
          slug={c.slug}
          name={c.name}
          code={c.code}
          dependencies={Object.keys(c.dependencies)}
          previewSrc={`/preview/${c.slug}`}
          themeOptions={themeOptions}
          defaultTheme={c.theme ?? defaultTheme}
        />
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Found a bug or have a better idea?{" "}
        <a href={source} className="font-semibold text-foreground text-link">
          Improve this section on GitHub
        </a>
      </p>

      {collection && (
        <section className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className="section-title">More from {collection.name.split(" — ")[0]}</h2>
            <Link href={`/templates/${collection.slug}`} className="text-lg text-link">
              See the whole template
            </Link>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {siblings.map((r) => (
              <ComponentCard key={r.slug} c={r} theme={defaultTheme} />
            ))}
          </div>
        </section>
      )}

      {!collection && related.length > 0 && (
        <section className="mt-24">
          <h2 className="section-title">More {cat.name.toLowerCase()}</h2>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ComponentCard key={r.slug} c={r} theme={defaultTheme} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
