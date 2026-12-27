---
paths:
  - "src/content/blog/**"
  - "src/content.config.ts"
  - "src/data/posts.ts"
  - "src/pages/*/blog/**"
  - "src/components/Post*.astro"
---
# Blog

## Today
- Posts are Markdown files in `src/content/blog/es/` and `src/content/blog/en/`. The file name is the slug.
- `src/content.config.ts` validates the front matter; an invalid post breaks the build.
- Lists go from newest to oldest by `pubDate`. The home page shows the latest three.
- A post page shows a table of contents, made from its `##` headings, when there are at least two.
- In development, if a translation is missing, the language switch of the post leads to the blog index of the other language.

## Decisions
- D1. Two posts are translations of each other if they share `translationKey`, or the file name when it is missing.
  Why: it allows a different URL in each language.
- D2. Every post is published in both Spanish and English.
  The build fails on purpose if a published post has no published translation.
  Why: the whole site is offered in both languages.
- D3. Drafts (`draft: true`) appear only in development.
  Why: to preview them without publishing.

## Traps
- Get posts through `getPosts`, not `getCollection`: it is what filters drafts and languages.
- A post without `draft: true` is published in the next deployment, even if its `pubDate` is in the future.
- Renaming a post file changes its URL and, without `translationKey`, breaks the link to its translation, so the build fails.
