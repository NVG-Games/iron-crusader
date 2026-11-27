import type { EventType } from './content';

/**
 * Built-in photographs (public/media/art): real miniatures, tables and
 * events, all under free licences. Authors and sources are listed in
 * src/content/credits.json and shown on the credits page; keep that file in
 * step when a picture here is replaced.
 */
export const art = {
  hero: '/media/art/hero.webp',
  wargames: '/media/art/wargames.webp',
  painting: '/media/art/painting.webp',
  rpg: '/media/art/rpg.webp',
  recruit: '/media/art/recruit.webp',
  herald: '/media/art/herald.webp',
  gate: '/media/art/gate.webp',
  squad: '/media/art/squad.webp',
  skyline: '/media/art/skyline.webp',
} as const;

const byEventType: Record<EventType, string> = {
  tournament: art.wargames,
  painting: art.painting,
  rpg: art.rpg,
  open: art.recruit,
  other: art.herald,
};

/** Picture for an event that has none of its own. */
export const eventArt = (type: EventType) => byEventType[type] ?? art.herald;

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const roman = (index: number) => numerals[index] ?? String(index + 1);
