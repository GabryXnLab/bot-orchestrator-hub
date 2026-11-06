import type { ApiEnvelope, TargetEnvelope } from './types';

export function hmacHex(secret: string, message: string): string {
  throw new Error('Not implemented: see docs/handoff/02-signed-api.md');
}

/** Constant-time comparison; never short-circuits on the first differing byte. */
export function safeEqual(a: string, b: string): boolean {
  throw new Error('Not implemented: see docs/handoff/02-signed-api.md');
}

export function signEnvelope(secret: string, payload: string, ts?: number, nonce?: string): Omit<TargetEnvelope, 'source'> {
  throw new Error('Not implemented: see docs/handoff/02-signed-api.md');
}

/** Checks ts window (+-300 s), nonce replay (10 min, CacheService) and signature. */
export function verifyEnvelope(envelope: ApiEnvelope, secret: string): boolean {
  throw new Error('Not implemented: see docs/handoff/02-signed-api.md');
}
