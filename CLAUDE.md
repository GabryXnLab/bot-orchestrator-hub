# CLAUDE.md — Bot Orchestrator

## Cos'è

Orchestratore Telegram open source che gira interamente su **Google Apps Script**. Un solo
progetto Apps Script usato come libreria (`BotOrchestrator.send(...)`) e come web app (API HTTP
firmata + webhook Telegram con routing verso target). Contratto completo: `docs/DESIGN.md`.
Stato: architettura pronta (scaffold con stub), implementazione per fasi in `docs/handoff/`.

## Stack

TypeScript strict (target ES2019), `@types/google-apps-script`, esbuild, vitest, pnpm. `clasp`
è globale (non è una dipendenza). Nessuna dipendenza runtime nel bundle. Mai `npm`/`yarn`.

## Struttura

- `src/core/` — config (load+validate), telegram (client Bot API), signing (HMAC, nonce, ts), format (escape, chunking, bottoni), properties (segreti), types
- `src/library.ts` — API pubblica della libreria
- `src/webapp/` — `api.ts` (API firmata), `webhook.ts` (normalizzazione, dedupe), `router.ts` (match, allow, target, reply; dispatch `handleGet`/`handlePost`)
- `src/admin.ts` — funzioni di amministrazione
- `src/entry.js` — stub top-level (`doGet`, `doPost`, libreria, admin) che chiamano il bundle `__BO`
- `src/index.ts` — esporta ciò che `entry.js` usa
- `scripts/build.mjs` — esbuild → `dist/Code.js` (IIFE) + `entry.js` + `appsscript.json`
- `tests/` — vitest; `tests/gas-mocks.ts` simula i servizi Apps Script
- `docs/DESIGN.md` — contratto; `docs/handoff/` — una fase per file, ordine in `docs/handoff/README.md`
- `docs/STATO-E-FUTURO.md` — analisi storica della versione Python
- `examples/` — client API e receiver (da creare nella fase 05)

## Comandi

```bash
pnpm install
pnpm typecheck     # tsc --noEmit
pnpm test          # vitest run
pnpm build         # dist/Code.js + dist/appsscript.json
pnpm push          # build + clasp push (richiede .clasp.json locale)
pnpm deploy        # build + clasp push + clasp deploy
```

## Note architetturali importanti

- `doPost(e)` non legge gli header: ogni autenticazione sta nel body o nella query.
- `ContentService` risponde con un 302 verso `script.googleusercontent.com`: i client API devono
  seguire i redirect (`curl -L`). Telegram non li segue, quindi il ramo webhook risponde con
  `HtmlService.createHtmlOutput('ok')` (200 diretto).
- Solo le funzioni top-level sono richiamabili come `Library.fn()` o da editor/`clasp run`:
  per questo il bundle è un IIFE e `src/entry.js` dichiara gli stub. Ogni export usato da
  `entry.js` va anche in `src/index.ts`.
- Una libreria **condivide le script properties del progetto libreria** con ogni script che la
  include: la configurazione si imposta una volta sola, nel progetto orchestratore.
- Prestazioni misurate (tabella in DESIGN.md) e regole **obbligatorie**: un solo
  `getProperties()` per esecuzione con config memoizzata; dedupe solo con `CacheService` (niente
  lock); una sola `fetchAll` per tutte le chiamate Bot API indipendenti di un update; `ackFirst`
  default `true`; nessun lavoro al caricamento del modulo oltre alle definizioni; budget ≤ 300 ms
  di codice nostro per i target `function`.
- Autorizzazione in ingresso deny-by-default; segreti mai loggati né restituiti da API.
- La versione Python/Cloud Run è nel tag `python-cloudrun-final`. I servizi Cloud Run restano
  accesi finché lo spoke delle spese non migra alla libreria: non spegnerli prima.
- Le funzioni non implementate lanciano `Not implemented: see docs/handoff/0X-...md`.

## Convenzioni

- Codice, commenti e documentazione in **inglese**; commit in **italiano**, atomici, e riga
  finale `Co-Authored-By` del modello usato.
- Commenti solo per il "perché" non ovvio. Nessuna feature, fallback o validazione fuori dai
  confini del sistema che il DESIGN non preveda.
- `.clasp.json` è ignorato (contiene lo script id); si usa `.clasp.json.example`.
- `.github/workflows/jules_agent.yml` è gestito da un altro repo: non modificarlo.

## ⚠️ Repository Pubblica — Sicurezza

Questo progetto ha una **repository GitHub pubblica**. Rispettare sempre queste regole:

- **Non includere mai** chiavi API, token, password, credenziali o segreti nel codice o nei commit
- Usare **Script Properties** per tutti i valori sensibili; mai nel repo
- Verificare che `.gitignore` escluda `.env`, `*.key`, `*.pem`, `.clasp.json` e qualsiasi file con segreti
- **Non loggare** dati sensibili (token, segreti, URL contenenti token, risposte API con dati privati)
- Non includere chat id reali, script id, URL di deployment, URL interni, IP privati, nomi di
  server o progetti personali nel codice, nei test, negli esempi o nei commenti
- I messaggi di commit devono essere appropriati per una audience pubblica
- Revisionare ogni diff prima del push per escludere esposizioni accidentali di dati sensibili
