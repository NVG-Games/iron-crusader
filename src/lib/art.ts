import type { EventType } from './content';

/**
 * Built-in ink illustrations (public/media/art). They are drawn on white and
 * multiplied onto the parchment, so anything replacing them looks best as a
 * drawing or cut-out on a white background too.
 */
export const art = {
  knight: '/media/art/knight.webp',
  wargames: '/media/art/wargames.webp',
  painting: '/media/art/painting.webp',
  rpg: '/media/art/rpg.webp',
  recruit: '/media/art/recruit.webp',
  herald: '/media/art/herald.webp',
  gate: '/media/art/gate.webp',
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
