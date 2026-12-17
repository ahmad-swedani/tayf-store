# Tayf store — متجر طيف الإلكتروني

The online store of طيف, built on the shop's POS (POS-be's public store API,
`/api/v1/store/tayf`). Arabic first (`/ar`, right to left) and English (`/en`).
Shoppers order over WhatsApp without an account; every order is saved in the
POS first.

Design: POS-be `docs/superpowers/specs/2026-12-17-tayf-storefront-design.md`.

## Run

```bash
cp .env.example .env.local   # point STORE_API_URL at a POS-be server
pnpm install
pnpm dev -p 3005
```

For a local copy of production to build against, see POS-be
`docs/local-storefront-env.md`.

## Test

```bash
pnpm test    # node --test on src/**/*.test.mjs
pnpm build
```
