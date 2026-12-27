---
paths:
  - "src/i18n.ts"
  - "src/pages/**"
  - "nginx.conf"
---
# Languages and URLs

## Today
- Every page lives under `/es/` or `/en/`, except `/`, the 404 page and the sitemap.
- Interface texts are in `src/i18n.ts`. English is typed after Spanish, so the editor reports a missing text.
- `/` redirects to the language that comes first in the browser preferences.
- There is one 404 page, with its text in both languages.

## Decisions
- D1. If the browser asks for neither Spanish nor English, `/` leads to `/en/`.
  Why: original reason not recorded.
- D2. In production nginx redirects `/` with a 302, `Vary: Accept-Language` and `no-cache`.
  Why: the destination depends on the visitor, so it must not be cached for others.
- D3. One URL per page, ending in a slash; nginx redirects `/es/blog` to `/es/blog/`.
  Why: to avoid duplicate URLs.
- D4. nginx redirects are relative (`absolute_redirect off`).
  Why: behind a proxy, nginx does not know the public domain or port.

## Traps
- The language choice is written twice: in `nginx.conf` for production and in `src/pages/index.astro` for development. Change both.
- `npm run dev` does not use nginx, so it does not test the production redirects.
- Build internal links with `href()` and end them in a slash; otherwise they go through a redirect.
- The build does not check types, so a text missing in English does not stop it.
