import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';

/** `es/mi-entrada` → `mi-entrada` */
export const postSlug = (post: CollectionEntry<'blog'>) => post.id.slice(post.id.indexOf('/') + 1);

/** Dos entradas son traducción una de la otra si comparten esta clave. */
export const translationKey = (post: CollectionEntry<'blog'>) => post.data.translationKey ?? postSlug(post);

/** Entradas de un idioma, de la más nueva a la más antigua. Los borradores solo salen con `npm run dev`. */
export async function getPosts(lang: Lang) {
  const posts = await getCollection(
    'blog',
    ({ id, data }) => id.startsWith(`${lang}/`) && (import.meta.env.DEV || !data.draft),
  );
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
