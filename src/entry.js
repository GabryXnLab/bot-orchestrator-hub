// Top-level stubs: Apps Script only exposes top-level functions to libraries, the editor
// and `clasp run`. Appended after the bundle (global `__BO`) by scripts/build.mjs.

/**
 * Web app GET handler. `?health` returns a JSON status.
 * @param {GoogleAppsScript.Events.DoGet} e
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  return __BO.handleGet(e);
}

/**
 * Web app POST handler: Telegram webhook (`?webhook=<bot>`) or signed HTTP API.
 * @param {GoogleAppsScript.Events.DoPost} e
 * @return {GoogleAppsScript.Content.TextOutput|GoogleAppsScript.HTML.HtmlOutput}
 */
function doPost(e) {
  return __BO.handlePost(e);
}

/**
 * Sends a text message. Long texts are split in 4096-character chunks.
 * @param {string} text Message text.
 * @param {{to?: (string|{bot?: string, chatId: (string|number), threadId?: number}), parseMode?: ('HTML'|'MarkdownV2'|'Markdown'|'none'), buttons?: Array, silent?: boolean, replyTo?: number, disablePreview?: boolean}} [options]
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function send(text, options) {
  return __BO.send(text, options);
}

/**
 * Sends a file as a document.
 * @param {GoogleAppsScript.Base.Blob} blob File to send.
 * @param {Object} [options] Same as send(), plus `caption`.
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function sendDocument(blob, options) {
  return __BO.sendDocument(blob, options);
}

/**
 * Sends an image as a photo.
 * @param {GoogleAppsScript.Base.Blob} blob Image to send.
 * @param {Object} [options] Same as send(), plus `caption`.
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function sendPhoto(blob, options) {
  return __BO.sendPhoto(blob, options);
}

/**
 * Edits the text (and optionally the buttons) of a sent message.
 * @param {{chatId: (string|number), messageId: number, bot?: string}} ref Message to edit.
 * @param {string} text New text.
 * @param {Object} [options] `parseMode`, `buttons`, `disablePreview`.
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function edit(ref, text, options) {
  return __BO.edit(ref, text, options);
}

/**
 * Deletes a message.
 * @param {{chatId: (string|number), messageId: number, bot?: string}} ref Message to delete.
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function remove(ref) {
  return __BO.remove(ref);
}

/**
 * Answers a callback query (stops the button spinner).
 * @param {string} callbackId Callback query id.
 * @param {string} [text] Optional notification text.
 * @param {{showAlert?: boolean, bot?: string}} [options]
 * @return {{ok: boolean, messageIds: number[], chatId?: string, error?: string, errorCode?: number, retryAfter?: number}}
 */
function answerCallback(callbackId, text, options) {
  return __BO.answerCallback(callbackId, text, options);
}

/**
 * Raw Bot API passthrough.
 * @param {string} method Bot API method name.
 * @param {Object} params Method parameters.
 * @param {string} [bot] Bot name; defaults to the configured default bot.
 * @return {Object} The Bot API response.
 */
function callApi(method, params, bot) {
  return __BO.callApi(method, params, bot);
}

/**
 * Escapes text for parse mode HTML.
 * @param {string} text
 * @return {string}
 */
function escapeHtml(text) {
  return __BO.escapeHtml(text);
}

/**
 * Escapes text for parse mode MarkdownV2.
 * @param {string} text
 * @return {string}
 */
function escapeMarkdownV2(text) {
  return __BO.escapeMarkdownV2(text);
}

/**
 * Admin: stores a bot token, generates the webhook secret and verifies the bot with getMe.
 * @param {string} name Bot name used in the configuration.
 * @param {string} token Bot API token.
 */
function setupBot(name, token) {
  return __BO.setupBot(name, token);
}

/**
 * Admin: registers the web app URL as the webhook of a bot.
 * @param {string} bot Bot name.
 */
function setWebhook(bot) {
  return __BO.setWebhook(bot);
}

/**
 * Admin: removes the webhook of a bot.
 * @param {string} bot Bot name.
 */
function deleteWebhook(bot) {
  return __BO.deleteWebhook(bot);
}

/**
 * Admin: returns Telegram's getWebhookInfo for a bot (secrets redacted).
 * @param {string} bot Bot name.
 * @return {Object}
 */
function webhookInfo(bot) {
  return __BO.webhookInfo(bot);
}

/**
 * Admin: creates an API client; the secret is printed once in the execution log.
 * @param {string} name Client name.
 * @param {string[]} destinations Allowed destination names.
 * @param {string[]} actions Allowed actions.
 */
function addClient(name, destinations, actions) {
  return __BO.addClient(name, destinations, actions);
}

/**
 * Admin: creates an http route target; the signing secret is printed once in the execution log.
 * @param {string} name Target name.
 * @param {string} url Target URL.
 */
function addTarget(name, url) {
  return __BO.addTarget(name, url);
}

/**
 * Admin: replaces a secret with a new random one, printed once in the execution log.
 * @param {'bot'|'webhook'|'client'|'target'} kind Secret kind.
 * @param {string} name Bot, client or target name.
 */
function rotateSecret(kind, name) {
  return __BO.rotateSecret(kind, name);
}

/**
 * Admin: validates BO_CONFIG and logs every problem found.
 */
function validateConfig() {
  return __BO.validateConfig();
}

/**
 * Admin: sends a test message to a destination.
 * @param {string} [destination] Destination name; defaults to the default destination.
 */
function selfTest(destination) {
  return __BO.selfTest(destination);
}
