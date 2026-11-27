import type { Lang } from '@/i18n/ui';

const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Prefix a site-relative path ("/media/x.jpg", "ru/events/") with the deploy base. */
export function withBase(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  // The admin panel stores uploads as "/media/x.jpg"; tolerate "public/media/x.jpg" too.
  return `${base}/${path.replace(/^\/+/, '').replace(/^public\//, '')}`;
}

/** Path of a page inside a locale: localePath('ro', 'events/') -> /base/ro/events/ */
export function localePath(lang: Lang, path = ''): string {
  return withBase(`${lang}/${path.replace(/^\/+/, '')}`);
}
