import { getCollection, type CollectionEntry } from 'astro:content';
import { languages, type Lang } from '../i18n';

/** `es/mi-entrada` → `mi-entrada` */
export const postSlug = (post: CollectionEntry<'blog'>) => post.id.slice(post.id.indexOf('/') + 1);

/** Dos entradas son traducción una de la otra si comparten esta clave. */
export const translationKey = (post: CollectionEntry<'blog'>) => post.data.translationKey ?? postSlug(post);

const isIn = (lang: Lang) => (post: CollectionEntry<'blog'>) => post.id.startsWith(`${lang}/`);

/**
 * Entradas de un idioma, de la más nueva a la más antigua. Los borradores solo salen con `npm run dev`.
 * `npm run build` falla a propósito si una entrada publicada no tiene su traducción publicada.
 */
export async function getPosts(lang: Lang) {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  if (import.meta.env.PROD) {
    for (const other of languages) {
      const translated = new Set(posts.filter(isIn(other)).map(translationKey));
      const missing = posts.filter((post) => !translated.has(translationKey(post))).map((post) => post.id);
      if (missing.length) {
        throw new Error(`Entradas sin traducción publicada en "${other}": ${missing.join(', ')}`);
      }
    }
  }
  return posts
    .filter(isIn(lang))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
