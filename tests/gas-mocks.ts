import { createHmac } from 'node:crypto';

export type RecordedRequest = {
  url: string;
  method: string;
  payload?: unknown;
  headers?: Record<string, string>;
  params: Record<string, unknown>;
};

export type FakeResponse = { code?: number; body?: unknown; headers?: Record<string, string> };

function toResponse(r: FakeResponse) {
  const text = typeof r.body === 'string' ? r.body : JSON.stringify(r.body ?? { ok: true, result: {} });
  return {
    getResponseCode: () => r.code ?? 200,
    getContentText: () => text,
    getHeaders: () => r.headers ?? {},
    getBlob: () => ({ getBytes: () => Array.from(Buffer.from(text)) }),
  };
}

export class FakeUrlFetchApp {
  requests: RecordedRequest[] = [];
  /** Programmed answers, consumed in order; the default is `{ ok: true, result: {} }`. */
  responses: Array<FakeResponse | Error> = [];
  fetchAllCalls = 0;

  private next(req: RecordedRequest) {
    this.requests.push(req);
    const r = this.responses.shift();
    if (r instanceof Error) throw r;
    return toResponse(r ?? {});
  }

  fetch = (url: string, params: Record<string, unknown> = {}) =>
    this.next({
      url,
      method: String(params.method ?? 'get'),
      payload: params.payload,
      headers: params.headers as Record<string, string> | undefined,
      params,
    });

  fetchAll = (requests: Array<string | ({ url: string } & Record<string, unknown>)>) => {
    this.fetchAllCalls += 1;
    return requests.map((r) => (typeof r === 'string' ? this.fetch(r) : this.fetch(r.url, r)));
  };
}

class FakeStore {
  data = new Map<string, string>();
  getProperty = (k: string) => this.data.get(k) ?? null;
  setProperty = (k: string, v: string) => {
    this.data.set(k, v);
    return this;
  };
  setProperties = (o: Record<string, string>) => {
    for (const [k, v] of Object.entries(o)) this.data.set(k, v);
    return this;
  };
  getProperties = () => Object.fromEntries(this.data);
  deleteProperty = (k: string) => {
    this.data.delete(k);
    return this;
  };
}

export class FakePropertiesService {
  script = new FakeStore();
  getScriptProperties = () => this.script;
}

export class FakeCacheService {
  store = new Map<string, string>();
  private cache = {
    get: (k: string) => this.store.get(k) ?? null,
    put: (k: string, v: string) => void this.store.set(k, v),
    remove: (k: string) => void this.store.delete(k),
    getAll: (keys: string[]) =>
      Object.fromEntries(keys.filter((k) => this.store.has(k)).map((k) => [k, this.store.get(k)])),
    putAll: (o: Record<string, string>) => {
      for (const [k, v] of Object.entries(o)) this.store.set(k, v);
    },
  };
  getScriptCache = () => this.cache;
}

export class FakeLockService {
  private lock = {
    waitLock: () => undefined,
    tryLock: () => true,
    releaseLock: () => undefined,
  };
  getScriptLock = () => this.lock;
}

export const FakeUtilities = {
  // Real HMAC so signing tests are meaningful; returns signed bytes like Apps Script.
  computeHmacSha256Signature: (value: string, key: string): number[] =>
    Array.from(createHmac('sha256', key).update(value).digest()).map((b) => (b > 127 ? b - 256 : b)),
  base64Encode: (data: string | number[]) =>
    Buffer.from(typeof data === 'string' ? data : Uint8Array.from(data.map((b) => b & 255))).toString('base64'),
  base64Decode: (s: string) => Array.from(Buffer.from(s, 'base64')).map((b) => (b > 127 ? b - 256 : b)),
  newBlob: (data: number[] | string, mimeType?: string, name?: string) => ({
    getBytes: () => (typeof data === 'string' ? Array.from(Buffer.from(data)) : data),
    getContentType: () => mimeType ?? 'application/octet-stream',
    getName: () => name ?? 'file',
  }),
  getUuid: () => globalThis.crypto.randomUUID(),
  sleep: (_ms: number) => undefined,
};

export type FakeOutput = { kind: 'text' | 'html'; content: string; mimeType?: string };

export const FakeContentService = {
  MimeType: { JSON: 'JSON', TEXT: 'TEXT' },
  createTextOutput: (content = ''): FakeOutput & { setMimeType: (m: string) => FakeOutput } => {
    const out = {
      kind: 'text' as const,
      content,
      mimeType: undefined as string | undefined,
      setMimeType(m: string) {
        out.mimeType = m;
        return out;
      },
    };
    return out;
  },
};

export const FakeHtmlService = {
  createHtmlOutput: (content = ''): FakeOutput => ({ kind: 'html', content }),
};

export class FakeScriptApp {
  url = 'https://script.google.com/macros/s/FAKE_DEPLOYMENT_ID/exec';
  getService = () => ({ getUrl: () => this.url });
}

export type GasMocks = {
  UrlFetchApp: FakeUrlFetchApp;
  PropertiesService: FakePropertiesService;
  CacheService: FakeCacheService;
  LockService: FakeLockService;
  ScriptApp: FakeScriptApp;
};

/** Installs fresh fakes on globalThis and returns the stateful ones for assertions. */
export function installGasMocks(): GasMocks {
  const mocks: GasMocks = {
    UrlFetchApp: new FakeUrlFetchApp(),
    PropertiesService: new FakePropertiesService(),
    CacheService: new FakeCacheService(),
    LockService: new FakeLockService(),
    ScriptApp: new FakeScriptApp(),
  };
  Object.assign(globalThis, mocks, {
    Utilities: FakeUtilities,
    ContentService: FakeContentService,
    HtmlService: FakeHtmlService,
  });
  return mocks;
}

export function uninstallGasMocks(): void {
  for (const k of [
    'UrlFetchApp',
    'PropertiesService',
    'CacheService',
    'LockService',
    'ScriptApp',
    'Utilities',
    'ContentService',
    'HtmlService',
  ]) {
    delete (globalThis as Record<string, unknown>)[k];
  }
}
