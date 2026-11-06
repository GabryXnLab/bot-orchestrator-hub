import type { Result, TelegramRequest, TelegramResponse } from './types';

/** Single Bot API call with the retry policy of DESIGN.md (429, 5xx, network). */
export function callBotApi(bot: string, method: string, params: Record<string, unknown>): TelegramResponse {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

/** Independent calls of one update go out in a single fetchAll. */
export function callBotApiBatch(bot: string, requests: TelegramRequest[]): TelegramResponse[] {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function toResult(responses: TelegramResponse[], chatId?: string): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}
