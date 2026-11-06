import type { SecretKind } from './types';

/** Single `getProperties()` per execution; memoized so later reads are free. */
export function allProperties(): Record<string, string> {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function secretKey(kind: SecretKind, name: string): string {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function getSecret(kind: SecretKind, name: string): string | undefined {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function setProperty(key: string, value: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

/** Drops the memoized properties (tests and admin writes). */
export function resetPropertiesCache(): void {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}
