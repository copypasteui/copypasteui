import Link from "next/link";
import { CommandPaletteButton } from "@/components/CommandPalette";
import { Github } from "@/components/icons";
import Logo from "@/components/Logo";
import { MobileMenu } from "@/components/SiteNav";
import { githubUrl } from "@/lib/config";

const links = [
  { href: "/templates", label: "Templates" },
  { href: "/components", label: "Sections" },
  { href: "/themes", label: "Themes" },
  { href: "/developers", label: "Developers" },
];

export default function HomeHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[84rem] items-center gap-3 px-5 sm:px-8">
        <Link href="/" className="mr-auto shrink-0 text-lg lg:mr-10">
          <Logo />
          <span className="sr-only"> home</span>
        </Link>
        <nav aria-label="Main" className="mr-auto hidden gap-8 text-[15px] lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <CommandPaletteButton className="shrink-0" />
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="hidden size-9 place-items-center text-muted-foreground transition-colors hover:text-foreground lg:grid"
        >
          <Github className="size-5" />
        </a>
        <MobileMenu githubUrl={githubUrl} />
      </div>
    </header>
  );
}
