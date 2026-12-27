---
paths:
  - "Dockerfile"
  - ".dockerignore"
  - "nginx.conf"
---
# Deployment

## Today
- The `Dockerfile` builds the site with Node and copies `dist/` to an nginx image.
- nginx listens on port 8080 over plain HTTP and compresses text files.
- `nginx.conf` replaces the whole nginx configuration, not just one site.
- Unknown URLs return the 404 page with status 404.
- The language redirect is described in `.claude/rules/languages-and-urls.md`.

## Decisions
- D1. The site is static, with no server of its own.
  Why: original reason not recorded.

## Traps
- The image installs dependencies without the lockfile, so its versions can differ from the local ones. See `work/docker-pinned-versions.md`.
- `npm run preview` does not use `nginx.conf`. To test redirects and the 404 page, run the image.
- `.dockerignore` only excludes `dist/` and `node_modules/`: any other local file enters the build stage, though not the final image.
