/**
 * Club heraldry, drawn in code so it stays crisp at any size and takes its
 * colour from currentColor.
 *
 *  - markMarkup(): a heater shield with a cross cut out of it, under three
 *    spikes of an iron halo. Used small: header, favicon, wax seal.
 *  - crestMarkup(): the same shield between two wings. Used large.
 */
const n = (value: number) => Number(value.toFixed(2));

/** Shield on a 64x64 grid, centred on x=32. The cross is a hole (evenodd). */
function shield(): string {
  const body = 'M13 17H51V37C51 49 42 56 32 61C22 56 13 49 13 37Z';
  // Cross pattee: arms flare towards the ends.
  const cross = 'M29.6 35.6 27 24H37L34.4 35.6 45 33V43L34.4 40.4 37 53H27L29.6 40.4 19 43V33Z';
  return `<path fill-rule="evenodd" d="${body}${cross}"/>`;
}

/** Three spikes of the halo, rising from a short band above the shield. */
function halo(): string {
  const spikes = [
    [22, 13.5, 24.6, 3.5, 27.2, 13.5],
    [28.6, 13.5, 32, 0.5, 35.4, 13.5],
    [36.8, 13.5, 39.4, 3.5, 42, 13.5],
  ]
    .map((p) => `<polygon points="${p[0]},${p[1]} ${p[2]},${p[3]} ${p[4]},${p[5]}"/>`)
    .join('');
  return `${spikes}<rect x="18" y="12.6" width="28" height="2.4"/>`;
}

/** One wing as a fan of tapering feathers, attached at the shield's shoulder. */
function wing(): string {
  const feathers: string[] = [];
  const count = 7;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = (-14 + t * 74) * (Math.PI / 180); // from up-and-out to down-and-out
    const length = 46 - t * 24;
    const half = 3.6 - t * 1.1;
    const bx = 52;
    const by = 19 + t * 20;
    const tx = bx + Math.cos(angle) * length;
    const ty = by + Math.sin(angle) * length;
    const nx = -Math.sin(angle) * half;
    const ny = Math.cos(angle) * half;
    // Belly of the feather bulges on the lower side.
    const cx = bx + Math.cos(angle) * length * 0.62 + nx * 2.4;
    const cy = by + Math.sin(angle) * length * 0.62 + ny * 2.4;
    feathers.push(
      `<path d="M${n(bx)} ${n(by - half)}L${n(tx)} ${n(ty)}Q${n(cx)} ${n(cy)} ${n(bx)} ${n(by + half)}Z"/>`,
    );
  }
  return feathers.join('');
}

export function markMarkup(): string {
  return `<g fill="currentColor">${halo()}${shield()}</g>`;
}

/** Winged crest on a 164x64 grid (the 64x64 mark sits in the middle). */
export function crestMarkup(): string {
  return `<g fill="currentColor"><g transform="translate(50 0)">${halo()}${shield()}${wing()}<g transform="translate(64 0) scale(-1 1)">${wing()}</g></g></g>`;
}

/** Kept for callers that only need "the logo". */
export const logoMarkup = markMarkup;

/** Irregular blob outline for the wax seal, deterministic so builds are stable. */
export function sealOutline(radius = 46, centre = 50): string {
  const points: string[] = [];
  const steps = 48;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble = Math.sin(a * 3 + 0.7) * 2.2 + Math.sin(a * 7 + 2.1) * 1.3 + Math.sin(a * 13 + 4.2) * 0.7;
    const r = radius + wobble;
    points.push(`${n(centre + Math.cos(a) * r)},${n(centre + Math.sin(a) * r)}`);
  }
  return points.join(' ');
}
