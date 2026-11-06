import type { SecretKind } from './core/types';

export function setupBot(name: string, token: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function setWebhook(bot: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function deleteWebhook(bot: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function webhookInfo(bot: string): object {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function addClient(name: string, destinations: string[], actions: string[]): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function addTarget(name: string, url: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function rotateSecret(kind: SecretKind, name: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function validateConfig(): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}

export function selfTest(destination?: string): void {
  throw new Error('Not implemented: see docs/handoff/04-admin.md');
}
