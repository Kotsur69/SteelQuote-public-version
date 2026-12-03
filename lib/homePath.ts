// Where a signed-in user lands after login. Reviewers start on their dashboard (Pulpit), not in
// the calculator: the superuser on the admin panel, anyone who may approve in some flow (N+1,
// N+2, ...) on the review queue. Pure and DB-free so middleware.ts (edge runtime) can use it.

export type HomePath = '/admin' | '/senior' | '/calculator';

export const HOME_PATHS: readonly HomePath[] = ['/admin', '/senior', '/calculator'];

export interface HomeFlags {
  isSuperuser: boolean;
  isApprover: boolean;
}

export function homePathFor({ isSuperuser, isApprover }: HomeFlags): HomePath {
  if (isSuperuser) return '/admin';
  if (isApprover) return '/senior';
  return '/calculator';
}

/** Narrows an untrusted value (e.g. a login API response field) to a known home path. */
export function parseHomePath(value: unknown): HomePath {
  return HOME_PATHS.find((p) => p === value) ?? '/calculator';
}
