/**
 * Club mark: a sword rising through a spiked halo. Drawn on a 64x64 grid and
 * coloured with currentColor, so it can be reused for the header, the hero
 * watermark and the favicon.
 */
const CX = 32;
const CY = 36;
const R = 17;

const point = (radius: number, deg: number) => {
  const rad = (deg * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)] as const;
};
const n = (value: number) => Number(value.toFixed(2));

function spike(deg: number, length: number): string {
  const [ax, ay] = point(R + 1.2, deg - 9);
  const [bx, by] = point(R + 1.2, deg + 9);
  const [tx, ty] = point(R + length, deg);
  return `<polygon points="${n(ax)},${n(ay)} ${n(tx)},${n(ty)} ${n(bx)},${n(by)}"/>`;
}

export function logoMarkup(): string {
  const [sx, sy] = point(R, -172);
  const [ex, ey] = point(R, -8);
  const halo = `<path d="M${n(sx)} ${n(sy)}A${R} ${R} 0 0 1 ${n(ex)} ${n(ey)}" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="butt"/>`;
  const spikes = [-156, -126, -54, -24].map((deg) => spike(deg, 11.5)).join('');
  const sword = [
    '<polygon points="32,2 35.4,9.5 35.4,44 28.6,44 28.6,9.5"/>',
    '<rect x="20.5" y="43.4" width="23" height="4.6" rx="0.6"/>',
    '<rect x="29.8" y="48" width="4.4" height="8.4"/>',
    '<circle cx="32" cy="59" r="3.2"/>',
  ].join('');
  return `<g fill="currentColor">${halo}${spikes}${sword}</g>`;
}

export function logoSvg(color = 'currentColor', size = 64): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" color="${color}">${logoMarkup()}</svg>`;
}
