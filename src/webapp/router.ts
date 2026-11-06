import type { BotEvent, Config, RouteConfig, TargetReply } from '../core/types';

export function findRoute(config: Config, event: BotEvent): RouteConfig | undefined {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/** Deny by default: route allow list, else the bot's top-level allow list. */
export function isAllowed(config: Config, event: BotEvent, route?: RouteConfig): boolean {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

export function callTarget(config: Config, route: RouteConfig, event: BotEvent): TargetReply | undefined {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/** All Bot API calls for the reply go out in one fetchAll. */
export function applyReply(config: Config, event: BotEvent, reply: TargetReply | undefined): void {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

export function routeEvent(config: Config, event: BotEvent): void {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

export function helpText(config: Config, event: BotEvent): string {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/** `doGet` dispatch: `?health` only; nothing about the configuration is ever exposed. */
export function handleGet(e: GoogleAppsScript.Events.DoGet): GoogleAppsScript.Content.TextOutput {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}

/**
 * `doPost` dispatch: `?webhook=<bot>` -> webhook branch (HtmlService, no 302),
 * otherwise the signed API branch (ContentService JSON).
 */
export function handlePost(
  e: GoogleAppsScript.Events.DoPost,
): GoogleAppsScript.Content.TextOutput | GoogleAppsScript.HTML.HtmlOutput {
  throw new Error('Not implemented: see docs/handoff/03-webhook-router.md');
}
