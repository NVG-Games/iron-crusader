import type { Lang } from '@/i18n/ui';
import siteData from '@/content/site.json';
import clubData from '@/content/club.json';
import { isUpcoming } from './dates';

type PerLang<T> = Record<Lang, T>;

export type EventType = 'tournament' | 'painting' | 'rpg' | 'open' | 'other';

export interface ClubEvent extends PerLang<{ title: string; summary: string; text: string }> {
  slug: string;
  type: EventType;
  date: string;
  featured: boolean;
  signup: boolean;
  seats: number;
  image: string;
}

export interface Album extends PerLang<{ title: string }> {
  slug: string;
  date: string;
  photos: string[];
}

export const site = siteData;
export const club = clubData;

const eventFiles = import.meta.glob<{ default: ClubEvent }>('/src/content/events/*.json', { eager: true });
const albumFiles = import.meta.glob<{ default: Album }>('/src/content/gallery/*.json', { eager: true });

function slugFromPath(path: string): string {
  return path.split('/').pop()!.replace(/\.json$/, '');
}

export const events: ClubEvent[] = Object.entries(eventFiles)
  .map(([path, mod]) => ({ ...mod.default, slug: mod.default.slug || slugFromPath(path) }))
  .filter((e) => e.date)
  .sort((a, b) => a.date.localeCompare(b.date));

export const upcomingEvents = () => events.filter((e) => isUpcoming(e.date));
export const pastEvents = () => events.filter((e) => !isUpcoming(e.date)).reverse();

/** The pinned upcoming event, or simply the nearest one. */
export function nextEvent(): ClubEvent | undefined {
  const upcoming = upcomingEvents();
  return upcoming.find((e) => e.featured) ?? upcoming[0];
}

export const albums: Album[] = Object.entries(albumFiles)
  .map(([path, mod]) => ({ ...mod.default, slug: mod.default.slug || slugFromPath(path) }))
  .filter((a) => Array.isArray(a.photos) && a.photos.length > 0)
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

/** Text fields from the admin are plain text; blank lines and line breaks become paragraphs. */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
