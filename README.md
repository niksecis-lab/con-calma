# Con calma 3.0 — Personale e Famiglia

PWA in italiano, installabile su smartphone. Il codice non contiene chiavi private.

## Pubblicazione: GitHub + Cloudflare Workers

GitHub conserva il sorgente. **GitHub Pages da solo non esegue il chatbot, il database o i promemoria push.** L'indirizzo da installare sarà quello del Worker Cloudflare. Per un piccolo nucleo familiare il piano Free può bastare, ma le quote sono limitate e il servizio può interrompersi al raggiungimento dei limiti. Non attivare piani a pagamento se non desideri costi.

### 1. Carica lo ZIP su GitHub

Estrai il file. Crea un repository (preferibilmente privato) su https://github.com/new, poi carica il contenuto della cartella estratta, inclusi `public/`, `worker.mjs`, `chat.mjs`, `push.mjs`, `schema.sql`, `wrangler.jsonc`, `package.json`, `genera-chiavi.mjs`, `test.mjs` e `.gitignore`. I file devono essere alla radice del repository; non caricare lo ZIP come unico file. Non caricare mai le chiavi generate in seguito.

### 2. Configurazione iniziale sul Mac (Terminale)

Installa Node.js 22 LTS o successivo da https://nodejs.org/ se non lo hai. Apri Terminale, digita `cd ` (con spazio), trascina la cartella estratta nella finestra, premi Invio. Esegui:

```sh
npm install
npx wrangler login
npx wrangler d1 create con-calma
```

Accedi a un account Cloudflare gratuito quando richiesto. Copia l'ID del database restituito in `wrangler.jsonc` al posto di `INSERISCI_ID_DATABASE` (lascia le virgolette). Se Wrangler ha già scritto l'ID, verifica che sia quello corretto. Salva e aggiorna anche il file nel repository GitHub (il database ID non è una chiave segreta).

```sh
npx wrangler d1 execute con-calma --remote --file=./schema.sql
npm run keys
```

Il secondo comando stampa tre valori generati e un contatto di esempio. Conserva APP_CODE in un gestore password: è il codice d'accesso da comunicare privatamente ai familiari. Conserva anche le chiavi VAPID in modo sicuro. Non rigenerarle a ogni aggiornamento: le vecchie iscrizioni push potrebbero smettere di funzionare.

```sh
npx wrangler deploy
npx wrangler secret put APP_CODE
npx wrangler secret put VAPID_PUBLIC
npx wrangler secret put VAPID_PRIVATE
npx wrangler secret put VAPID_SUBJECT
```

Per ogni comando `secret put`, incolla il solo valore dopo il segno `=` (per VAPID_PRIVATE, tutto il JSON su una riga); per VAPID_SUBJECT usa `mailto:tuamail@example.com` sostituendo l'indirizzo con il tuo. Non aggiungere virgolette esterne. Se Cloudflare richiede l'attivazione di Workers AI, abilitala sulla dashboard, mantenendo il piano gratuito. Il Worker usa il modello `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.

Apri l'URL `https://con-calma-famiglia.<tuo-sottodominio>.workers.dev` restituito dal deploy (usa quello effettivo). Su iPhone usa Safari > Condividi > Aggiungi alla schermata Home; su Android Chrome > menu > Installa app. Non installare il sito GitHub Pages se vuoi le funzioni online.

### 3. Aggiornamenti da GitHub (facoltativo)

Dopo il primo deploy puoi aggiornare manualmente con `npx wrangler deploy`, oppure collegare il repository al Worker esistente dalla dashboard Cloudflare, Workers & Pages > con-calma-famiglia > Settings > Builds, collegando GitHub. Root: radice del repository; deploy command: `npx wrangler deploy`. Mantieni l'ID del database nel file di configurazione; i segreti restano in Cloudflare, non in GitHub. Non creare un secondo Worker con nome differente per errore.

## Uso

- **Personale**: crea una scelta, inserisci opzioni e pro/contro, imposta il timer, scegli manualmente o a caso. Solo le decisioni personali sono salvate in localStorage e non sincronizzate; il servizio push riceve soltanto ID e orari di scadenza, non il testo.
- **Famiglia**: crea il gruppo inserendo nome e APP_CODE. Copia l'invito privato e invialo all'altra persona, che entra con invito, nome e APP_CODE. Ogni telefono conserva il proprio accesso locale. Un nuovo invito invalida il precedente. Non esiste un recupero account via email né una gestione avanzata dei membri; non condividere invito o codice pubblicamente. Uscire dal dispositivo non cancella le preferenze già registrate.
- **Condividi con la famiglia**: solo su richiesta esplicita, sposta la decisione personale corrente (oppure una decisione in sospeso nello storico) nel database della famiglia, con opzioni, pro/contro e scadenza. Il trasferimento cancella la copia locale soltanto dopo la conferma del server. Per una scadenza condivisa, imposta prima il timer personale. Il gruppo può aggiungere opzioni e considerazioni, votare (una preferenza per partecipante, modificabile) e confermare la scelta dopo essersi accordato. Chiunque nel gruppo può concludere una decisione. Aggiorna manualmente o riapri la schermata per vedere i cambiamenti; non c'è sincronizzazione istantanea in tempo reale. Le decisioni concluse rimangono nello storico dello spazio famiglia. La famiglia richiede Internet.
- **Assistente AI**: inserisci APP_CODE, scegli categoria, scrivi il messaggio. Puoi includere esplicitamente la decisione personale o quella familiare selezionata. Il bot non ha ricerca web dal vivo: verifica prezzi, orari, disponibilità e luoghi. La chat non viene salvata dall'app dopo ricarica. Il servizio Cloudflare elabora i messaggi e il contesto inviato.
- **Richiami**: in Promemoria attiva le notifiche in background, usando APP_CODE, su ogni smartphone. Su iPhone è necessario installare la PWA nella Home (iOS/iPadOS 16.4 o successivo); autorizza le notifiche. Dopo la scadenza il server prova a inviare il primo avviso e poi altri ogni due ore finché la decisione è aperta. Il controllo è ogni 5 minuti, con possibili ulteriori ritardi o mancate consegne per quote, sistema operativo, rete e permessi; non è una sveglia esatta. La conferma familiare ferma gli avvisi per tutti; la conferma personale deve essere sincronizzata online per fermare il server. Se decidi offline, riapri l'app online appena possibile. Anche fermare il timer, cancellare una decisione o disabilitare i push interrompe i richiami corrispondenti. L'app aperta continua a gestire localmente il timer. Suoni e vibrazione locali dipendono dal browser; su iPhone la vibrazione web non è generalmente supportata.
- **Due promemoria quotidiani**: scegli gli orari, scarica il file .ics, importalo nel calendario del telefono e verifica le notifiche native. Gli eventi del calendario non si cancellano automaticamente quando decidi (sono inviti generali quotidiani). Il promemoria singolo è anch'esso esportabile.
- **Backup**: esporta lo storico personale dal vecchio indirizzo e importalo nel nuovo: localStorage è separato per dominio. Il backup personale non contiene le decisioni familiari o i token di accesso. La cancellazione dati del browser può eliminare lo storico personale e l'accesso al gruppo.

## Verifiche e limiti

`npm test` con Node 22 esegue test locali su SQLite e API AI simulata: creazione e isolamento dei gruppi, voti, conflitti, note, conclusione, annullamento dei richiami, autenticazione AI e formato push. Il test non prova la consegna reale dei push, i limiti Cloudflare, l'AI reale o l'installazione iOS. I promemoria server sono progettati per un piccolo gruppo, non per un servizio pubblico ad alto traffico. I dati familiari sono protetti da token casuali e HTTPS, ma non cifrati end-to-end. Prima di affidarti a una notifica, prova il timer con una scadenza breve su entrambi i telefoni. 

Documentazione: https://developers.cloudflare.com/workers/ ; https://developers.cloudflare.com/d1/ ; https://developers.cloudflare.com/workers-ai/ ; https://developers.cloudflare.com/workers/configuration/cron-triggers/
