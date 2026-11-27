import type { APIRoute } from 'astro';
import { markMarkup } from '@/lib/logo';

export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="9" fill="#a30e19"/><g color="#ebe4d3" transform="translate(7.7 6.4) scale(0.76)">${markMarkup()}</g></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
