import Link from "next/link";
import CopyCommand from "@/components/home/CopyCommand";
import TemplateStage from "@/components/home/TemplateStage";
import ThemeSlices from "@/components/home/ThemeSlices";
import { config } from "@/lib/config";
import { homeArt } from "@/lib/homeArt";
import { industries } from "@/lib/industries";
import { getComponent, getTemplate, getTheme, templates, withTheme } from "@/lib/registry";
import { JsonLd, canonical, owner } from "@/lib/seo";

const stage = [
  { slug: "canopy-resort", trade: "Resort" },
  { slug: "gearwright-garage", trade: "Garage" },
  { slug: "larder-lane-bakery", trade: "Bakery" },
  { slug: "motion-physio", trade: "Physio" },
  { slug: "marlowe-boutique", trade: "Boutique" },
];
const picks = [
  { slug: "crestline-guiding", trade: "Walking guides" },
  { slug: "nord-architecture", trade: "Architects" },
  { slug: "fizzwhip-gelato", trade: "Gelato parlour" },
  { slug: "undercroft-cinema", trade: "Cinema" },
  { slug: "margin-books", trade: "Bookshop" },
  { slug: "wax-cellar-records", trade: "Record shop" },
];
// Share of the picture each theme gets: the headline stays whole in the first, and the card runs across the other two.
const sliced = [
  { slug: "aether", share: 50 },
  { slug: "poster", share: 24 },
  { slug: "liquid", share: 26 },
];
const single = [
  { slug: "gearwright-tracker", label: "Repair tracker" },
  { slug: "glaze-days-book", label: "Table booking" },
  { slug: "silverline-sessions", label: "Session timetable" },
  { slug: "wax-cellar-new-in", label: "New stock" },
];

export const metadata = { ...canonical("/") };

const brand = (slug: string) => getTemplate(slug)!.name.split(" — ")[0]!;
const textLink = "underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground";
const wrap = "mx-auto max-w-[84rem] px-5 sm:px-8";
const heading = "text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance";

export default function Home() {
  // The opening of a real prompt, cut before the code.
  const sample = getTemplate("canopy-resort")!;
  const prompt = withTheme(sample.prompt, getTheme(sample.theme));

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: config.siteName,
          url: config.siteUrl,
          description:
            "Free website templates and sections for small businesses, ready for AI builders like Lovable, Bolt and v0, or to install from your editor.",
          inLanguage: "en",
          publisher: owner,
        }}
      />

      <section className={`${wrap} pt-12 md:pt-20`}>
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h1 className="text-[clamp(2.75rem,6.6vw,6rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
            Start from a finished website.
          </h1>
          <div className="lg:pb-2">
            <p className="max-w-md text-lg text-pretty text-muted-foreground">
              Complete sites for small businesses. Paste one into your AI builder, or install it from your editor. Free, with no account.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/templates"
                className="rounded-lg bg-accent px-5 py-3 font-medium text-accent-foreground transition-[filter] hover:brightness-95"
              >
                Browse templates
              </Link>
              <Link href="/developers" className={textLink}>
                Use it in your editor
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-12 md:mt-14">
          <TemplateStage items={stage.map((s) => ({ ...s, brand: brand(s.slug), image: homeArt(`template-${s.slug}`) }))} />
        </div>
      </section>

      <section className={`${wrap} pt-28 md:pt-44`}>
        <h2 className={heading}>Paste it or install it.</h2>
        <div className="mt-10 grid gap-x-6 gap-y-14 md:mt-14 lg:grid-cols-2">
          <div className="min-w-0">
            <div aria-hidden className="flex h-80 items-end overflow-hidden rounded-xl bg-muted px-6 pt-10 sm:h-96 sm:px-12">
              <div className="h-full w-full rounded-t-xl bg-card px-5 pt-5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_rgb(0_0_0/0.07)] sm:px-7 sm:pt-7">
                <p className="h-full overflow-hidden [mask-image:linear-gradient(black_35%,transparent_95%)] text-[15px] leading-relaxed whitespace-pre-line">
                  {prompt.slice(0, 900)}
                </p>
              </div>
            </div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight">In an AI builder</h3>
            <p className="mt-1.5 max-w-md text-muted-foreground">
              One prompt carries the code, the theme and your business details. It works in ChatGPT, Lovable, Bolt and v0.
            </p>
            <Link href="/get-started" className={`mt-4 inline-block ${textLink}`}>
              How to use a prompt
            </Link>
          </div>
          <div className="min-w-0">
            <div className="flex h-80 flex-col justify-center gap-4 rounded-xl bg-muted px-6 sm:h-96 sm:px-12">
              <div aria-hidden className="grid gap-4">
                <p className="ml-auto max-w-[85%] rounded-2xl bg-foreground px-4 py-2.5 text-background">
                  Add a booking section like Olea&apos;s under the menu
                </p>
                <p className="max-w-[90%] text-muted-foreground">
                  Added <span className="text-foreground">OleaReservations.tsx</span>. It follows your theme.
                </p>
              </div>
              <CopyCommand command="npx copypasteui.dev setup" />
            </div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight">In your editor</h3>
            <p className="mt-1.5 max-w-md text-muted-foreground">
              Ask for a section in plain words and it lands in your project as a file. Works with Claude Code, Cursor, Codex and VS Code.
            </p>
            <Link href="/developers" className={`mt-4 inline-block ${textLink}`}>
              Set up your editor
            </Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} pt-28 md:pt-44`}>
        <h2 className={heading}>Find your trade.</h2>
        <ul className="mt-10 grid gap-x-6 gap-y-12 md:mt-14 md:grid-cols-2">
          {picks.map((t) => (
            <li key={t.slug}>
              <Link href={`/templates/${t.slug}`} className="group block">
                <span className="block overflow-hidden rounded-xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={homeArt(`template-${t.slug}`)}
                    alt=""
                    width={1440}
                    height={900}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="text-lg font-medium">{brand(t.slug)}</span>
                  <span className="text-muted-foreground">{t.trade}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <ul className="flex max-w-3xl flex-wrap gap-x-7 gap-y-2 text-lg text-muted-foreground">
            {industries.map((g) => (
              <li key={g.id}>
                <Link href={`/templates#${g.id}`} className="transition-colors hover:text-foreground">
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/templates" className={`w-fit text-lg ${textLink}`}>
            All {templates.length} templates
          </Link>
        </div>
      </section>

      <section className={`${wrap} pt-28 md:pt-44`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 className={heading}>Change the theme, keep the site.</h2>
          <Link href="/themes" className={`text-lg ${textLink}`}>
            Try the themes
          </Link>
        </div>
        <div className="mt-8 md:mt-10">
          <ThemeSlices
            alt="An accountant's website in three themes side by side"
            slices={sliced.map((s) => ({ ...s, name: getTheme(s.slug)!.name, image: homeArt(`theme-${s.slug}`) }))}
          />
        </div>
      </section>

      <section className="pt-28 md:pt-44">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-10 gap-y-4`}>
          <h2 className={heading}>Or take a single section.</h2>
          <Link href="/components" className={`text-lg ${textLink}`}>
            Browse sections
          </Link>
        </div>
        {/* Bleeds off the right edge, so it reads as a shelf you can push along. */}
        <ul className="mt-10 flex snap-x scroll-pl-5 [scrollbar-width:none] gap-6 overflow-x-auto px-5 pb-4 sm:scroll-pl-8 sm:px-8 md:mt-14 min-[84rem]:scroll-pl-[calc((100vw-84rem)/2+2rem)] min-[84rem]:pl-[calc((100vw-84rem)/2+2rem)]">
          {single.map((s) => {
            const c = getComponent(s.slug)!;
            return (
              <li key={s.slug} className="w-[82vw] max-w-[38rem] shrink-0 snap-start">
                <Link href={`/components/${c.category}/${c.slug}`} className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={homeArt(`section-${s.slug}`)}
                    alt=""
                    width={1200}
                    height={680}
                    loading="lazy"
                    className="aspect-[30/17] w-full rounded-xl bg-muted object-cover"
                  />
                  <span className="mt-4 block text-lg font-medium">{s.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
