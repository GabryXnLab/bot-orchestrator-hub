import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { installGasMocks, uninstallGasMocks } from './gas-mocks';

const TOP_LEVEL = [
  'doGet',
  'doPost',
  'send',
  'sendDocument',
  'sendPhoto',
  'edit',
  'remove',
  'answerCallback',
  'callApi',
  'escapeHtml',
  'escapeMarkdownV2',
  'setupBot',
  'setWebhook',
  'deleteWebhook',
  'webhookInfo',
  'addClient',
  'addTarget',
  'rotateSecret',
  'validateConfig',
  'selfTest',
];

describe('gas mocks', () => {
  afterEach(uninstallGasMocks);

  it('install on globalThis and behave like the platform', () => {
    const m = installGasMocks();
    m.PropertiesService.script.setProperty('a', '1');
    expect(PropertiesService.getScriptProperties().getProperties()).toEqual({ a: '1' });

    CacheService.getScriptCache().put('k', 'v');
    expect(CacheService.getScriptCache().get('k')).toBe('v');

    m.UrlFetchApp.responses.push({ body: { ok: true, result: { message_id: 7 } } });
    const res = UrlFetchApp.fetchAll([{ url: 'https://example.test/x', method: 'post' }, 'https://example.test/y']);
    expect(res).toHaveLength(2);
    expect(JSON.parse(res[0]!.getContentText()).result.message_id).toBe(7);
    expect(m.UrlFetchApp.requests.map((r) => r.url)).toEqual(['https://example.test/x', 'https://example.test/y']);
    expect(m.UrlFetchApp.fetchAllCalls).toBe(1);

    // RFC 4231 test case 2
    const sig = Utilities.computeHmacSha256Signature('what do ya want for nothing?', 'Jefe');
    const hex = sig.map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
    expect(hex).toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
    expect(Utilities.base64Encode('hi')).toBe('aGk=');
  });
});

describe('build bundle', () => {
  beforeAll(() => {
    execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });
  });

  it('exposes the expected top-level functions', () => {
    const code = readFileSync('dist/Code.js', 'utf8');
    for (const name of TOP_LEVEL) {
      expect(code, name).toMatch(new RegExp(`^function ${name}\\(`, 'm'));
    }
    expect(code).toMatch(/var __BO = /);
  });
});
