// The homepage's large artwork, shot by scripts/home-art.mjs and hosted next to the thumbnails. To build with the local
// copies before they're uploaded, set NEXT_PUBLIC_HOME_ART=/thumbs/home.
const base = process.env.NEXT_PUBLIC_HOME_ART || "https://cdn.copypasteui.dev/thumbs/home";
export const homeArt = (name: string) => `${base}/${name}.webp`;
