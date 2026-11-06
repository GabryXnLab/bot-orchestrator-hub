import type { Result } from '../core/types';

/** Handles a signed envelope body; `timing` adds in-script timings (authenticated calls only). */
export function handleApiRequest(body: string, timing: boolean): Result | Record<string, unknown> {
  throw new Error('Not implemented: see docs/handoff/02-signed-api.md');
}
