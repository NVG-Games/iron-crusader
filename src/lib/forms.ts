/**
 * Browser-side form handling. Forms post straight to Supabase's REST API with
 * the public anon key; what anonymous visitors may do is limited by the row
 * level security policies in supabase/migrations.
 */
const SUPABASE_URL = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
const SUPABASE_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';
const configured = Boolean(SUPABASE_URL && SUPABASE_KEY);

function request(path: string, body: unknown): Promise<Response> {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(body),
  });
}

function payloadOf(form: HTMLFormElement): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  // Checkbox groups are named "field[]" and always sent as arrays.
  form.querySelectorAll<HTMLInputElement>('input[name$="[]"]').forEach((input) => {
    payload[input.name.slice(0, -2)] = [];
  });
  for (const [name, raw] of new FormData(form).entries()) {
    if (name === 'website' || typeof raw !== 'string') continue;
    const value = raw.trim();
    if (name.endsWith('[]')) (payload[name.slice(0, -2)] as string[]).push(value);
    else payload[name] = value === '' ? null : value;
  }
  return payload;
}

function initForms(): void {
  document.querySelectorAll<HTMLFormElement>('form[data-table]').forEach((form) => {
    const status = form.querySelector<HTMLElement>('[data-status]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const say = (state: 'ok' | 'error' | 'busy', text: string | undefined) => {
      if (!status) return;
      status.dataset.state = state;
      status.textContent = text ?? '';
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button?.getAttribute('aria-busy') === 'true') return;

      // Honeypot: bots fill the hidden "website" field. Pretend it worked.
      if (new FormData(form).get('website')) {
        say('ok', form.dataset.msgOk);
        form.reset();
        return;
      }
      if (!configured) {
        say('error', form.dataset.msgUnconfigured);
        return;
      }

      button?.setAttribute('aria-busy', 'true');
      say('busy', form.dataset.msgSending);
      try {
        const response = await request(form.dataset.table!, payloadOf(form));
        if (response.ok) {
          say('ok', form.dataset.msgOk);
          form.reset();
          refreshSeats();
        } else if (response.status === 409) {
          // Unique constraint: this contact is already on the list.
          say('ok', form.dataset.msgDuplicate ?? form.dataset.msgOk);
        } else {
          say('error', form.dataset.msgError);
        }
      } catch {
        say('error', form.dataset.msgError);
      } finally {
        button?.removeAttribute('aria-busy');
      }
    });
  });
}

/** Replace "16 seats" with "6 of 16 left" once the sign-up counts are known. */
async function refreshSeats(): Promise<void> {
  const nodes = document.querySelectorAll<HTMLElement>('[data-seats-slug]');
  if (!configured || nodes.length === 0) return;
  try {
    const response = await request('rpc/event_signup_counts', {});
    if (!response.ok) return;
    const rows: { event_slug: string; signups: number }[] = await response.json();
    const counts = new Map(rows.map((row) => [row.event_slug, Number(row.signups)]));
    nodes.forEach((node) => {
      const total = Number(node.dataset.seatsTotal);
      if (!total) return;
      const left = Math.max(0, total - (counts.get(node.dataset.seatsSlug!) ?? 0));
      // Stat boxes on the datasheets only have room for the bare numbers.
      node.textContent =
        node.dataset.seatsShort !== undefined
          ? `${left}/${total}`
          : `${node.dataset.seatsLabel}: ${left} ${node.dataset.seatsOf} ${total}`;
    });
  } catch {
    /* counts are a nicety: keep the static seat total on failure */
  }
}

/** Mark the club as open or closed using the club's own clock, not the visitor's. */
function initOpenStatus(): void {
  document.querySelectorAll<HTMLElement>('[data-open-status]').forEach((node) => {
    const now = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Chisinau',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    const open = now >= node.dataset.open! && now < node.dataset.close!;
    node.classList.toggle('is-open-now', open);
    const label = node.querySelector('[data-open-label]');
    if (label) label.textContent = (open ? node.dataset.labelOpen : node.dataset.labelClosed) ?? '';
    node.hidden = false;
  });
}

initForms();
refreshSeats();
initOpenStatus();
