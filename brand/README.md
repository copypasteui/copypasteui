# CopyPasteUI brand

The idea in one line: **⌘V — paste a real design**. The mark is the two keys you press to paste, drawn as keycaps.
Everything around the work is neutral. The templates are the colour on the page, and yellow marks the one thing to press.

![CopyPasteUI wordmark](logo/wordmark.svg)

## Logo files

All logos are SVG with the lettering converted to shapes, so they look the same everywhere with no fonts installed.

| File | Use it for |
| --- | --- |
| [`logo/wordmark.svg`](logo/wordmark.svg) | Default. Light backgrounds: site header, README, docs, slides |
| [`logo/wordmark-dark.svg`](logo/wordmark-dark.svg) | Dark backgrounds |
| [`logo/mark.svg`](logo/mark.svg) · [`mark-dark.svg`](logo/mark-dark.svg) | When the name is already next to it, or space is tight (⌘ V keys only) |
| [`logo/key-v.svg`](logo/key-v.svg) · [`key-v-dark.svg`](logo/key-v-dark.svg) | Smallest sizes: favicon, app icon, avatars |
| [`logo/key-command.svg`](logo/key-command.svg) | Decorative second key, e.g. stickers |
| `logo/*-black.svg` · `logo/*-white.svg` | One-colour printing, embossing, laser cutting, or on photos |

**Clear space:** keep at least the width of one key's corner radius (a fifth of a key) empty around the logo.
**Smallest size:** the wordmark at 20px tall on screens; below that use `mark.svg`, and below 24px use `key-v.svg`.

### Don't

- Stretch, rotate, outline or add shadows or glows to the logo.
- Recolour the keys (the yellow V and the white ⌘ stay as they are; use the one-colour files when you must).
- Set "copypasteui" in another font, add a capital C, or put a space or dot in it. In sentences, write **CopyPasteUI**.
- Put the light logo on a busy photo — use the white one-colour version on a dark overlay instead.

## Colours

| Name | Light | Dark | Use |
| --- | --- | --- | --- |
| Background | `#ffffff` | `#101010` | Pages |
| Text | `#161616` | `#f2f2f2` | Headings, body, links |
| Muted text | `#666666` | `#a3a3a3` | Secondary text |
| Panel | `#f4f4f4` | `#1a1a1a` | Areas set apart from the page, instead of a border or a shadow |
| Rule | `#dedede` | `#3a3a3a` | Hairlines, link underlines |
| Yellow | `#ffe14d` | `#ffe14d` | The V key and a page's main button. Nothing else, and never for text |

The logo files keep their own ink, `#141412`.

## Type

| Role | Font | Notes |
| --- | --- | --- |
| Headings and text | **Hanken Grotesk** 400–600 | Headings are SemiBold with tight tracking (−4.5% for page titles, −3.5% for sections) |
| Code | **JetBrains Mono** 400–600 | Code and keycaps only, never labels |
| Logo files | **Bricolage Grotesque** ExtraBold | Already converted to shapes; not loaded on the site |

All three are free under the SIL Open Font License, from Google Fonts.

## Layout

- **Pictures first:** real templates and sections, large and uncropped at the top, with a name and at most one more word.
- **Space, not lines:** sections are separated by white space. No grid lines, offset shadows, highlighter strokes or dashed cards.
- **One main button a page.** Everything else that goes somewhere is an underlined word.
- **Choices are words:** the chosen one is in full-strength text, the rest are muted. No rows of pills.

## Voice

Plain, specific and a little dry. Say what something does, with numbers, places and prices; skip startup words like
"seamless", "unlock", "supercharge" and "next-level". No emoji. The same rules our design check enforces on
contributed sections (see CONTRIBUTING.md, "Looks made by a person") apply to everything we write.

- Yes: "39 small-business websites. Free. One prompt each."
- No: "Unlock stunning websites with the power of AI ✨"

## Social and profile images

| File | Size | Where it goes |
| --- | --- | --- |
| [`social/avatar-500.png`](social/avatar-500.png) | 500×500 | GitHub organization, npm, X, Bluesky, Product Hunt avatar (safe when cropped to a circle) |
| [`social/avatar-yellow-500.png`](social/avatar-yellow-500.png) | 500×500 | Alternative avatar, e.g. Discord or YouTube |
| [`social/avatar-paper-500.png`](social/avatar-paper-500.png) | 500×500 | Avatar for light-themed places |
| [`social/github-social-preview-1280x640.png`](social/github-social-preview-1280x640.png) | 1280×640 | GitHub repo → Settings → Social preview |
| [`social/x-header-1500x500.png`](social/x-header-1500x500.png) | 1500×500 | X / Twitter header (your avatar covers the bottom-left, so the text sits right) |
| [`social/linkedin-banner-1584x396.png`](social/linkedin-banner-1584x396.png) | 1584×396 | LinkedIn page cover |
| [`social/og-default-1200x630.png`](social/og-default-1200x630.png) | 1200×630 | Plain share image for places without a page-specific one |

The website's favicon, Apple icon and per-page share images live in `apps/web/src/app` and `apps/web/public/og`
and follow the same rules.

## Rebuilding the files

The SVGs in `logo/` are the source of truth. To regenerate everything (for example after changing a colour):

1. Download the static fonts into `brand/source/fonts/`: Bricolage Grotesque ExtraBold (`bricolage-800.ttf`)
   and JetBrains Mono SemiBold (`jbmono-600.ttf`) from Google Fonts.
2. `npm i --no-save opentype.js@1.3.4 && node brand/source/logo.mjs` — writes `brand/logo/*.svg`.
3. `npm run build && npm run screenshots` (the banners use template screenshots), then
   `node brand/source/social.mjs` — writes `brand/social/*.png`.
