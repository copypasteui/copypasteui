import Link from "next/link";
import { ColorModeChoice } from "@/components/ColorModeSwitch";
import { githubUrl, requestTradeUrl } from "@/lib/config";

const groups = [
  {
    title: "Library",
    links: [
      { href: "/templates", label: "Templates" },
      { href: "/components", label: "Sections" },
      { href: "/themes", label: "Themes" },
      { href: "/backgrounds", label: "Backgrounds" },
    ],
  },
  {
    title: "Build",
    links: [
      { href: "/get-started", label: "With an AI builder" },
      { href: "/developers", label: "From your editor" },
      { href: "/plan", label: "Plan your site" },
      { href: requestTradeUrl(), label: "Request a trade" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/about", label: "About" },
      { href: "/changelog", label: "Release notes" },
      { href: "/contribute", label: "Contribute" },
      { href: githubUrl, label: "GitHub" },
    ],
  },
];

export default function HomeFooter() {
  return (
    <footer className="mx-auto max-w-[84rem] px-5 pt-16 pb-10 sm:px-8 md:pt-24">
      <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <p className="max-w-xs text-lg text-balance">Free for your own sites and your clients&apos;.</p>
          <a
            href={`${githubUrl}/blob/main/LICENSE`}
            className="mt-2 inline-block text-muted-foreground transition-colors hover:text-foreground"
          >
            Read the licence
          </a>
          <div className="mt-8">
            <ColorModeChoice />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <p className="font-medium">{g.title}</p>
              <ul className="mt-3 space-y-2">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="mt-20 flex flex-wrap justify-between gap-x-8 gap-y-3 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Nidhin Radh P V and CopyPasteUI contributors</p>
        <p className="flex gap-6">
          {["Terms", "Privacy", "Cookies"].map((l) => (
            <Link key={l} href={`/${l.toLowerCase()}`} className="transition-colors hover:text-foreground">
              {l}
            </Link>
          ))}
        </p>
      </div>
    </footer>
  );
}
