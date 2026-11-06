// Everything src/entry.js calls through the `__BO` global must be exported here.
export { send, sendDocument, sendPhoto, edit, remove, answerCallback, callApi, escapeHtml, escapeMarkdownV2 } from './library';
export {
  setupBot,
  setWebhook,
  deleteWebhook,
  webhookInfo,
  addClient,
  addTarget,
  rotateSecret,
  validateConfig,
  selfTest,
} from './admin';
export { handleGet, handlePost } from './webapp/router';
