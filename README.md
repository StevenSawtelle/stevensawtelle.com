# stevensawtelle.com

Personal site and blog, built with [Astro](https://astro.build).

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

## Deploy

Hosted on Cloudflare as static assets (config in `wrangler.jsonc`).

```sh
npm run deploy   # builds, then uploads dist/ with Wrangler
```

Live at https://www.stevensawtelle.com (also https://stevensawtelle-com.steven-sawtelle.workers.dev).

- `worker/index.js` redirects `http://` and the bare domain to `https://www`.
- The domain is attached with Worker routes in `wrangler.jsonc`, not DNS records: the zone's DNS records still point at GitHub Pages but are proxied, so the routes take over. To roll back to GitHub Pages, remove `routes` and redeploy (or delete the routes under Workers > stevensawtelle-com > Settings > Domains & Routes).
- Path redirects (like the old résumé URL) live in `public/_redirects`.

## Layout

| Path | What |
| --- | --- |
| `src/pages/` | Site pages. `blog/[slug].astro` renders each post. |
| `src/content/blog/` | Blog posts, one Markdown file each. The file name is the URL: `foo.md` → `/blog/foo`. |
| `src/layouts/Base.astro` | The one shared layout: `<head>`, meta tags, analytics, styles. |
| `src/components/Highlight.astro` | The green marker highlight behind links. |
| `src/styles/global.css` | Site-wide styles (same rules as the old Jekyll site). |
| `src/data/last-book.json` | "Last book I read" on the About page. |
| `public/` | Copied as-is: images, résumé, and the standalone puzzle apps under `public/puzzles/`. |

## Writing a post

Add `src/content/blog/my-post.md`:

```md
---
title: "My Post"
date: 2026-01-31
description: "Optional one-liner for link previews."
draft: true   # optional; drafts aren't published
---

# My Post

Post body in Markdown. The page shows only the body, so start it with a heading.
```

## Updating the last book read

Storygraph has no API and the page needs a login, so this stays manual:

1. Log in and save https://app.thestorygraph.com/books-read/stevensawtelle somewhere outside this repo.
2. `npm run update-book -- /path/to/saved-page.html`

Don't commit the saved page: it contains your session tokens.

## Hidden pages: /courtney and /andrew

Crosswords that unlock a gift. Nothing links to them and they're marked `noindex`. Each one's puzzle, wording and photo live in `gifts/<name>/`; after changing them, run `npm run build-gift <name>`, then deploy. Both pages share `src/components/GiftCrossword.astro`.

## Updating Politicle / Kimzeyle

In that app's repo, run `npm run build`, then copy its `build/` folder over `public/puzzles/politicle/` (or `kimzeyle/`). Set `"homepage": "."` in the app's `package.json` first, so the build uses relative paths and doesn't need hand-editing.

## Attributions

- Background: https://codepen.io/ksenia-k/pen/jXbWaJ
- Text highlight: https://alvarotrigo.com/blog/css-highlight-text/
