# Stato del progetto e ipotesi di rilancio

Analisi del 2026-11-05 sulla versione Python/Cloud Run (ultima versione: tag
`python-cloudrun-final`). Decisione del 2026-11-06: il progetto rinasce come orchestratore
**Google Apps Script** (libreria + web app, invio e ricezione Telegram), open source; il codice
Python esce dall'albero. Deploy Cloud Run disattivato; i servizi restano accesi solo finché lo
spoke delle spese non passa al nuovo orchestratore (sessione dedicata), poi si eliminano.

## Perché è stato dismesso

L'hub era nato come controller unico in webhook per un bot Telegram che inoltrava comandi e
pulsanti agli script Google Apps Script (lo «spoke» delle automazioni spese) e faceva da proxy
verso Gemini e Cloud Vision. A novembre 2026 lo stato era:

| Funzione | Stato |
| :--- | :--- |
| Comandi e pulsanti Telegram (`/webhook`) | fermi: token del bot revocato |
| Invio messaggi (`/api/send`, `/api/edit`) | fermi per lo stesso motivo; l'endpoint rispondeva comunque HTTP 200 con `success: false` nel corpo |
| OCR (`/api/services/vision/ocr`) | funzionante, unica parte ancora usata |
| Gemini (`/api/services/gemini/analyze`) | in errore lato API (chiave senza credito) |
| Deploy da GitHub Actions | rotto: Workload Identity rifiutata dopo il trasferimento del repo all'organizzazione, immagini ancora su `gcr.io`, revisioni recenti che cercavano i secret con i vecchi nomi |

Due servizi Cloud Run (`europe-west1`, rimasto orfano, ed `europe-west8`) restavano esposti
senza autenticazione con questi problemi:

- `/admin/set-webhook` e `/admin/webhook-info` senza alcuna autenticazione: con un token valido
  chiunque poteva spostare il webhook del bot;
- `/webhook` senza verifica dell'header `X-Telegram-Bot-Api-Secret-Token` e senza allowlist di
  utenti: chiunque scrivesse al bot poteva lanciare i comandi degli script;
- segreto condiviso nel corpo delle richieste, confrontato con `!=`, con default `dev-secret-key`;
- `GEMINI_API_KEY` passata come variabile in chiaro e non come secret;
- nessun test (solo `tests/conftest.py`).

Nel frattempo l'architettura dei bot personali è cambiata: un bot per ogni funzione che deve
*ricevere* (un solo lettore per token, in long polling su un server proprio) e bot condivisi per
le sole notifiche in uscita. Un dispatcher unico in webhook per tutti i comandi va nella
direzione opposta, e il bot CI personale copre già il caso «pulsante su Telegram → azione su un
altro sistema».

## Cosa è stato deciso

- Opzione 1 (spoke che chiama direttamente le API) preparata ma non distribuita: lo spoke
  passerà invece alla libreria del nuovo orchestratore Apps Script in una sessione dedicata.
- Opzione 2 (gateway Python open source) superata: le stesse funzioni generali (invio, webhook
  con instradamento di comandi e pulsanti, sicurezza) si realizzano in Apps Script, senza server
  da mantenere. La lista di sicurezza qui sotto resta il riferimento dei requisiti.

## Opzione 2 — rilancio come strumento open source

Ha senso solo se torna un uso reale (per esempio i pulsanti interattivi delle spese). La nicchia
è concreta: **un gateway webhook Telegram per Google Apps Script**. Apps Script gestisce male i
webhook di Telegram: `doPost` risponde con un redirect 302 che Telegram non segue, l'avvio a
freddo è lento e provoca i tentativi ripetuti, e manca l'esecuzione asincrona. Questo codice
risolve già il punto centrale (HTTP 200 immediato, lavoro in `BackgroundTasks`).

Nome di lavoro: `gas-telegram-gateway`. Cosa serve, in ordine:

1. **Sicurezza prima di tutto**
   - verifica di `X-Telegram-Bot-Api-Secret-Token` su `/webhook` (impostato con `setWebhook`);
   - allowlist di `user_id`/`chat_id` (ed eventualmente `message_thread_id`) da configurazione;
   - endpoint admin protetti o rimossi (il webhook si imposta da CLI all'avvio del deploy);
   - firma HMAC-SHA256 con timestamp sulle chiamate gateway → script e script → gateway, con
     confronto a tempo costante, al posto della chiave nel corpo; nessun default del segreto.
2. **Configurazione dichiarativa**: un file YAML (o una variabile d'ambiente JSON) che mappa
   comandi e prefissi dei `callback_data` a `{url dello script, azione}`, al posto del
   `COMMAND_REGISTRY` scritto nel codice con i comandi personali. Il routing dei callback, oggi
   cablato su `confirm_fam`/`reject_fam`, passa dalla stessa configurazione.
3. **Risposte fedeli**: `answerCallbackQuery` sempre, modifica del messaggio originale
   (togliere i pulsanti) restituita dallo script, errori dell'API Telegram propagati come errori
   e non come HTTP 200.
4. **Plugin facoltativi**: OCR e LLM fuori dal nucleo (o eliminati); il gateway fa solo
   instradamento e invio.
5. **Pulizia per un pubblico esterno**: via `Project Plan.md`, `SYSTEM_OVERVIEW.md`,
   `.agent/skills`, workflow di Jules, icona Android, `requirements*.txt` duplicati di
   `pyproject.toml`, script PowerShell personali; README in inglese con un esempio di script
   Apps Script minimo (`doPost` che verifica la firma e risponde con il protocollo JSON).
6. **Test veri** con `pytest-asyncio` e `httpx.MockTransport`: firma, allowlist, routing,
   timeout dello script, risposta immediata del webhook.
7. **Deploy riproducibile**: Artifact Registry al posto di `gcr.io`, una sola regione,
   `min-instances 0`, secret da Secret Manager; un comando unico (`deploy.sh` o un modulo
   Terraform minimo) e un `docker compose` per chi vuole ospitarlo altrove.

Stima: riscrittura di circa il 40% delle ~1.700 righe attuali. Prima di partire: decidere se
il bot interattivo delle spese serve davvero, perché senza un utente reale il progetto diventa
solo manutenzione.

> Seguito: il nuovo progetto (orchestratore in Google Apps Script) è definito in `docs/DESIGN.md`; le fasi di implementazione sono in `docs/handoff/`.
