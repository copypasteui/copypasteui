import ComponentBrowser from "@/components/ComponentBrowser";
import { categories, components, defaultTheme, summarize } from "@/lib/registry";
import { canonical } from "@/lib/seo";

export const metadata = {
  ...canonical("/components"),
  title: "Sections: free website sections for AI builders",
  description:
    "Heroes, menus, price lists, booking forms, reviews and footers for small-business websites. Preview in any theme, copy the AI prompt or install with one command.",
};

export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-[84rem] px-5 pt-12 sm:px-8 md:pt-20">
      <h1 className="page-title">Sections</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
        The parts every template is made of. Take one on its own and it follows the theme you pick.
      </p>
      <div className="mt-12">
        <ComponentBrowser items={components.map(summarize)} categories={categories} theme={defaultTheme} />
      </div>
    </main>
  );
}
