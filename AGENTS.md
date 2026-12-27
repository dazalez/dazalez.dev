# dazalez.dev

Portfolio and blog of David González, in Spanish and English, for recruiters, clients and blog readers. Static site built with Astro and served by nginx.

## How to work
- Use `/develop` for any change.
- Read the affected areas before planning.
- Areas describe the present; Git keeps the history. If an area contradicts the code, report it.
- `work/` holds pending and unfinished work.

## Areas
| Read | Before changing |
|---|---|
| `.claude/rules/blog.md` | Posts, translations of posts, drafts, post pages and lists |
| `.claude/rules/languages-and-urls.md` | Interface texts, languages, routes, redirects, 404 |
| `.claude/rules/home.md` | Home page, experience, projects, contact |
| `.claude/rules/seo.md` | Metadata, Open Graph, structured data, sitemap, robots |
| `.claude/rules/design.md` | Colors, themes, fonts, shared styles, header |
| `.claude/rules/deployment.md` | Docker image, nginx server settings |

`README.md` says where each kind of content is edited.

## Commands
- Run: `npm run dev` (http://localhost:4321, shows drafts)
- Build: `npm run build`
- Check these documents: `node "C:/Users/David/.claude/skills/develop/scripts/check-docs.mjs"`

There are no tests and the build does not check types. Verify with the build and by looking at the affected pages in both languages.

## Conventions
- Every visible text exists in Spanish and English.
- Code comments and `README.md` in Spanish; project documents and commit messages in English.
- Keep this file and each area under 100 lines.

## Ask first
- Adding dependencies.
- Changing or removing a published URL.
- Pushing, deploying or any other action outside this folder.

## Never
- Read, write or print secrets.
