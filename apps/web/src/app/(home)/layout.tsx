import Analytics from "@/components/Analytics";
import CommandPalette from "@/components/CommandPalette";
import HomeFooter from "@/components/home/HomeFooter";
import HomeHeader from "@/components/home/HomeHeader";

/** The homepage's chrome. data-quiet switches the page to the neutral tokens in globals.css. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-quiet>
      <HomeHeader />
      {children}
      <HomeFooter />
      <CommandPalette />
      <Analytics />
    </div>
  );
}
