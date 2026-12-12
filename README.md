# Spendly frontend

React + Vite + TypeScript frontend for the expense tracker API.

The interface is mobile-first with app-style bottom navigation on phones and a compact sidebar on
desktop. It supports private personal expenses, monthly category summaries, and shared group
expenses.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

The frontend expects the API at `http://localhost:8000/api/v1`. Change
`VITE_API_URL` in `.env` when the backend uses another address.

## Useful commands

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Theme colors

All application colors are CSS variables at the top of `src/index.css`.
Change the `--brand-*` values there to rebrand the full interface without
editing individual components.

## Structure

- `src/app`: providers and routes
- `src/components`: reusable UI and layouts
- `src/features`: business features and their API modules
- `src/lib`: API client, query client, and token storage
- `src/types`: shared API response types
- `src/utils`: formatting, error handling, and style helpers
