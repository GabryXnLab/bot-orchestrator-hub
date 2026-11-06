import type { BotEvent, TelegramUpdate } from '../core/types';

/** Maps a raw Telegram update to the normalized event; undefined for unsupported kinds. */
export function normalizeUpdate(bot: string, update: TelegramUpdate): BotEvent | undefined {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/** Cache-only de-duplication of update_id (6 h), no LockService on the hot path. */
export function isDuplicateUpdate(bot: string, updateId: number): boolean {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/** Always returns normally: Telegram must get a 200 whatever happens inside. */
export function handleWebhook(bot: string, secret: string | undefined, body: string): void {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}
