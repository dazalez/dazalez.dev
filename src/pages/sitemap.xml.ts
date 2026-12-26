import type { APIRoute } from 'astro';
import { getPosts, postSlug, translationKey } from '../data/posts';
import { href, languages, type Lang } from '../i18n';

interface Page {
  /** URL de la página en cada idioma en el que existe */
  urls: Map<Lang, string>;
  lastmod?: Date;
}

export const GET: APIRoute = async ({ site }) => {
  // Las traducciones de una página comparten clave.
  const pages = new Map<string, Page>();
  const add = (key: string, lang: Lang, path: string, lastmod?: Date) => {
    const page = pages.get(key) ?? { urls: new Map(), lastmod };
    page.urls.set(lang, new URL(href(lang, path), site).href);
    pages.set(key, page);
  };

  for (const lang of languages) {
    const posts = await getPosts(lang);
    add('home', lang, '');
    // El índice del blog vacío lleva noindex, así que no se lista.
    if (posts.length) add('blog', lang, 'blog/');
    for (const post of posts) {
      add(`blog/${translationKey(post)}`, lang, `blog/${postSlug(post)}/`, post.data.pubDate);
    }
  }

  const urls = [...pages.values()].flatMap(({ urls, lastmod }) =>
    [...urls.values()].map((url) =>
      [
        '  <url>',
        `    <loc>${url}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`] : []),
        ...(urls.size > 1
          ? [...urls].map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
          : []),
        '  </url>',
      ].join('\n'),
    ),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
