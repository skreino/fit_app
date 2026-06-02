# FitDiet

Web app mobile-first per dieta, nutrizione e monitoraggio alimentare. Realizzata con React, Vite, Tailwind CSS e LocalStorage.

## Avvio locale

```bash
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale, normalmente `http://localhost:5173`.

## Build di produzione

```bash
npm run build
npm run preview
```

## Pubblicazione su Vercel

1. Pubblica la cartella `fitdiet_app` in un repository GitHub.
2. Su Vercel seleziona **Add New > Project** e importa il repository.
3. Mantieni il preset **Vite** rilevato automaticamente.
4. Usa `npm run build` come build command e `dist` come output directory.
5. Avvia il deploy.

In alternativa, dalla cartella del progetto puoi usare `npx vercel`.

## Persistenza

I dati vengono salvati nel browser con la chiave LocalStorage versionata `fitdiet:v1`. Il layer di persistenza è isolato in `src/store.jsx`, così potrà essere sostituito con API backend in una fase successiva.
