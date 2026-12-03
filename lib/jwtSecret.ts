// HS256 tokens are only as strong as this secret: a short one can be brute-forced offline.
const MIN_JWT_SECRET_LENGTH = 32;

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set');
}
if (process.env.JWT_SECRET.length < MIN_JWT_SECRET_LENGTH) {
  throw new Error(`JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters (e.g. openssl rand -base64 48)`);
}

export const JWT_SECRET_BYTES = new TextEncoder().encode(process.env.JWT_SECRET);
