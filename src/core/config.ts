import type { Config } from './types';

/** Parses and validates BO_CONFIG once per execution; throws listing every problem. */
export function loadConfig(): Config {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

/** Returns the list of problems instead of throwing (used by validateConfig). */
export function validateConfigDocument(doc: unknown): string[] {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function saveConfig(config: Config): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function resetConfigCache(): void {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}
