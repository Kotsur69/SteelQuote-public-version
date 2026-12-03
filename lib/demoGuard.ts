// Read-only enforcement for the public demo's guest sessions. Pure and dependency-free so
// middleware.ts (edge runtime) and the unit tests can both use it.
//
// Guest status comes ONLY from the signed JWT (`guest: true`, set by /api/auth/guest). The
// guard applies to every token carrying that claim, whether DEMO_MODE is on or not: if the demo
// switch is turned off while a guest token is still valid, that token must not become a
// writable superuser session. DEMO_MODE only gates issuing guest sessions and the UI.

export const GUEST_READ_ONLY_MESSAGE = 'Demo mode: changes are disabled for guests';

/** The demo guest account. Its password hash is random, so the normal login can never match it. */
export const GUEST_EMAIL = 'guest@steelquote.demo';
export const GUEST_DISPLAY_NAME = 'Guest';

/** Methods that never change state (audited: no GET handler in app/api writes to the DB). */
const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Non-safe requests a guest may still make. Each one computes, exports or only touches the
 * caller's own cookies - see the justification per entry. Exact paths only, no prefixes.
 */
export const GUEST_ALLOWED_MUTATIONS: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  // Clears the session cookies; writes nothing to the database.
  ['/api/auth/logout', new Set(['POST'])],
  // Issues a session cookie for whoever proves a password (or a new guest session); reads only.
  ['/api/auth/login', new Set(['POST'])],
  ['/api/auth/guest', new Set(['POST'])],
  // Renders the offer PDF from the request body; reads the offer/settings, persists nothing.
  ['/api/generate-pdf', new Set(['POST'])],
  // Road distance lookup. The route skips its route_cache INSERT for guest sessions.
  ['/api/transport', new Set(['POST'])],
  // Flow switcher: sets the per-browser active-flow cookie. The route skips its
  // users.last_flow_id UPDATE for guest sessions.
  ['/api/auth/flow', new Set(['POST'])],
]);

export interface GuestRequest {
  method: string;
  pathname: string;
  /** True only when the verified session token carries `guest: true`. */
  isGuest: boolean;
}

function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

/** Whether the request may proceed. Non-guest sessions are never restricted here. */
export function isGuestRequestAllowed({ method, pathname, isGuest }: GuestRequest): boolean {
  if (!isGuest) return true;
  const verb = method.toUpperCase();
  if (SAFE_METHODS.has(verb)) return true;
  return GUEST_ALLOWED_MUTATIONS.get(normalizePath(pathname))?.has(verb) === true;
}

/** Whether a request with this method could change state (so a token check is worth doing). */
export function isMutatingMethod(method: string): boolean {
  return !SAFE_METHODS.has(method.toUpperCase());
}

/** Server switch for issuing guest sessions. */
export function isDemoMode(value: string | undefined = process.env.DEMO_MODE): boolean {
  return value === 'true';
}

/** Reads the guest claim from an already verified JWT payload. */
export function isGuestPayload(payload: unknown): boolean {
  return typeof payload === 'object' && payload !== null && (payload as { guest?: unknown }).guest === true;
}
