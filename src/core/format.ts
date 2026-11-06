import type { Button, Buttons } from './types';

export const TELEGRAM_MAX_TEXT = 4096;

export function escapeHtml(text: string): string {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function escapeMarkdownV2(text: string): string {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

/** Splits on line boundaries; hard split for single lines longer than the limit. */
export function chunkText(text: string, limit?: number): string[] {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

/** Normalizes one row or rows of buttons into Telegram's inline_keyboard. */
export function toInlineKeyboard(buttons: Buttons): Array<Array<Record<string, string>>> {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function validateButton(button: Button): string | undefined {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}
