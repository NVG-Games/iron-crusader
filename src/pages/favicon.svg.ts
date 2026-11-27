import type { APIRoute } from 'astro';
import { logoMarkup } from '@/lib/logo';

export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#0b0b0c"/><g color="#e0464b" transform="translate(6.4 5.4) scale(0.8)">${logoMarkup()}</g></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
