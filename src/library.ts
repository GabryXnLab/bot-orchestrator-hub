import type {
  AnswerCallbackOptions,
  EditOptions,
  FileSendOptions,
  MessageRef,
  Result,
  SendOptions,
} from './core/types';

export function send(text: string, options?: SendOptions): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function sendDocument(blob: GoogleAppsScript.Base.Blob, options?: FileSendOptions): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function sendPhoto(blob: GoogleAppsScript.Base.Blob, options?: FileSendOptions): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function edit(ref: MessageRef, text: string, options?: EditOptions): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function remove(ref: MessageRef): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function answerCallback(callbackId: string, text?: string, options?: AnswerCallbackOptions): Result {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export function callApi(method: string, params: object, bot?: string): object {
  throw new Error('Not implemented: see docs/handoff/01-core.md');
}

export { escapeHtml, escapeMarkdownV2 } from './core/format';
