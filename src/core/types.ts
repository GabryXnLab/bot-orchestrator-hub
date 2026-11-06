export type Button = { text: string; url?: string; callbackData?: string };
export type Buttons = Button[] | Button[][];

export type ParseMode = 'HTML' | 'MarkdownV2' | 'Markdown' | 'none';

export type Target =
  | string
  | { bot?: string; chatId: string | number; threadId?: number };

export type SendOptions = {
  to?: Target;
  parseMode?: ParseMode;
  buttons?: Buttons;
  silent?: boolean;
  replyTo?: number;
  disablePreview?: boolean;
};

export type FileSendOptions = SendOptions & { caption?: string };

export type MessageRef = { chatId: string | number; messageId: number; bot?: string };

export type EditOptions = Pick<SendOptions, 'parseMode' | 'buttons' | 'disablePreview'>;

export type AnswerCallbackOptions = { showAlert?: boolean; bot?: string };

export type Result = {
  ok: boolean;
  messageIds: number[];
  chatId?: string;
  error?: string;
  errorCode?: number;
  retryAfter?: number;
};

export type BotConfig = {
  apiBase?: string;
  parseMode?: Exclude<ParseMode, 'none'>;
  allowedUpdates?: string[];
};

export type DestinationConfig = {
  bot: string;
  chatId: string;
  threadId?: number;
};

export type ClientAction =
  | 'send'
  | 'sendDocument'
  | 'sendPhoto'
  | 'edit'
  | 'remove'
  | 'answerCallback';

export type ClientConfig = {
  destinations: string[];
  actions: ClientAction[];
};

export type TargetConfig =
  | { type: 'http'; url: string }
  | { type: 'function'; name: string };

export type RouteMatch =
  | { command: string }
  | { callbackPrefix: string }
  | { text: string }
  | { any: true };

export type AllowList = { userIds?: number[]; chatIds?: string[] };

export type RouteConfig = {
  bot: string;
  match: RouteMatch;
  target: string;
  allow?: AllowList;
  description?: string;
  ackFirst?: boolean;
};

export type Config = {
  defaultBot?: string;
  bots: Record<string, BotConfig>;
  defaultDestination?: string;
  destinations: Record<string, DestinationConfig>;
  clients: Record<string, ClientConfig>;
  targets: Record<string, TargetConfig>;
  routes: RouteConfig[];
  allow: Record<string, AllowList>;
  unknownCommandText?: string;
};

export type EventKind = 'command' | 'callback' | 'message';

export type BotEvent = {
  v: 1;
  bot: string;
  updateId: number;
  kind: EventKind;
  command?: string;
  args?: string;
  text?: string;
  callbackData?: string;
  callbackId?: string;
  chat: { id: string; type: string };
  threadId?: number;
  messageId?: number;
  user: { id: number; username?: string; languageCode?: string };
  date: number;
};

export type TargetReply = {
  reply?: { text: string; parseMode?: ParseMode; buttons?: Buttons };
  edit?: { text?: string; parseMode?: ParseMode; buttons?: Buttons };
  answer?: { text?: string; showAlert?: boolean };
  delete?: boolean;
};

/** Signed request body of the HTTP API (client -> orchestrator). */
export type ApiEnvelope = {
  client: string;
  ts: number;
  nonce: string;
  payload: string;
  sig: string;
};

/** Signed request body sent to `http` route targets (orchestrator -> target). */
export type TargetEnvelope = {
  source: 'bot-orchestrator';
  ts: number;
  nonce: string;
  payload: string;
  sig: string;
};

export type FilePayload = { base64: string; name: string; mimeType: string };

/** Decoded `payload` of an API envelope. */
export type ApiPayload = {
  action: ClientAction;
  to?: string;
  text?: string;
  caption?: string;
  file?: FilePayload;
  options?: Omit<SendOptions, 'to'>;
  ref?: MessageRef;
  callbackId?: string;
  dryRun?: boolean;
};

export type SecretKind = 'bot' | 'webhook' | 'client' | 'target';

export type TelegramResponse = {
  ok: boolean;
  result?: unknown;
  description?: string;
  error_code?: number;
  parameters?: { retry_after?: number };
};

export type TelegramRequest = { method: string; params: Record<string, unknown> };

export type TelegramUpdate = Record<string, unknown> & { update_id: number };
