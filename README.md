# API Everything — website

The public site and hosted dashboard for the API Everything organization.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · [daisyUI 5](https://daisyui.com/components/).

**Still static and sovereign.** The site is exported as plain static files (`output: "export"`): no Node
server at runtime, no web font (system font stacks only), no analytics, no CDN, no external request of any
kind from the pages. Drop the `out/` folder on any static host or use the Docker image (nginx).

## Layout

```
app/
  layout.tsx       Root layout, metadata, theme bootstrap (no flash)
  page.tsx         Landing page
  dashboard/page.tsx      Hosted dashboard shell
  globals.css      Tailwind + daisyUI plugin + the two custom themes
components/
  landing/         Hero + live terminal, connectors explorer, interface, self-host, hosted, principles
  dashboard/       Intro, credential reveals, quota, keys, playground, payments, status & costs
  site/     Header and footer
  ui/       CopyButton, JsonView, ThemeToggle, Logo, Icons, Feedback, Section
lib/ Gateway client, credential storage + guard, JSON tokenizer, samples, config
hooks/      useSyncExternalStore hooks over browser storage
tests/      Vitest: credential guard, accounting, tokenizer, honesty & zero-CDN guards
public/banner.jpg  Organization banner
Dockerfile         Multi-stage: node build -> nginx:alpine static image
```

## Develop

```bash
npm install
npm run dev          # http://localhost:3000
npm run check # typecheck + lint + tests
npm run build # static export in ./out
```

Node 20.9+ is required for development and build. Nothing but static files is needed to serve.

```bash
docker compose up -d --build   # then open http://localhost:8080
```

## Design system

daisyUI components do the heavy lifting (`navbar`, `btn`, `card`, `stats`, `tabs`, `badge`, `alert`, `input`,
`select`, `checkbox`, `progress`, `table`, `steps`, `divider`, `status`, `loading`, `menu`, `dropdown`).

Palette **“Iris & Ink”**, defined as two daisyUI themes in `app/globals.css`:

| Role      | Dark (`aedark`) | Light (`aelight`) |
| --------- | --------------- | ----------------- |
| Base      | `#0f1526`       | `#ffffff`         |
| Primary   | `#8189ff` iris  | `#4f46e5` indigo  |
| Secondary | `#38bdf8` sky   | `#0284c7`         |
| Accent    | `#f5b544` citrine | `#b45309`       |

The theme follows the system preference by default, can be toggled from the header, and is applied by an
inline script before first paint. Code and JSON panels stay on a dark surface in both themes. Motion respects
`prefers-reduced-motion`.

## Hosted dashboard

`/dashboard` is a **real client** for the [`core`](https://github.com/apieverything/core) gateway, not a mock.
Two credentials, kept strictly apart:

1. `POST /v1/signup` creates an account and returns a **16-digit unlock code**, shown **once** (copy, download
   `.txt`, mandatory “I saved it” confirmation). The UI states explicitly that it is **not** an API key.
2. Unlocking (`POST /v1/unlock`, header `X-Unlock-Code`) lets the user create a rotatable **`ae_…` API key**,
   also shown once. It goes in `X-API-Key`.
3. The dashboard reads `GET /v1/usage`, `GET /v1/keys` and `GET /v1/status`; keys can be created, reset
   (rotated) and revoked.
4. **Live playground**: real `GET /v1/*` requests with `X-API-Key`, optional cache bypass, `X-Cache`,
   `X-Credits-Cost`, `X-Charged` and `X-Credits-Remaining` telemetry. A 16-digit unlock code is blocked
   client-side before any request is sent.
5. **Credit packs and vouchers**: probes `GET /v1/payments/packs`; when disabled or unreachable it keeps the
   honest `NO PAYMENT PROVIDER YET` notice. When enabled it creates invoices, supports sandbox settlement or
   provider polling, and redeems the minted voucher via `POST /v1/redeem`.

The unlock code and API key stay in the browser (`sessionStorage`, plus `localStorage` only if “remember on
this device” is ticked). The unlock code is sent **only** as `X-Unlock-Code`, never as `X-API-Key`; the tests
enforce that separation.

### Gateway configuration

`NEXT_PUBLIC_GATEWAY_URL` is read **at build time** and must stay **empty** in the public repository: with it
empty the dashboard shows the honest “not launched” notice instead of faking account creation.

```bash
NEXT_PUBLIC_GATEWAY_URL=https://api.example.com npm run build
docker build --build-arg NEXT_PUBLIC_GATEWAY_URL=https://api.example.com .
```

At runtime, `/dashboard?gateway=http://localhost:9000` or the advanced field also work, and
`?gateway=none` forces the not-launched state. Locally served pages auto-detect a gateway on `localhost:9000`.

## Content notes

- Connector samples are real responses captured from the connectors: illustrative snapshots, not a live feed.
- The hosted tier is marked **PLANNED**; the site claims **no public hosted instance, no pricing and no
  payment provider** until one exists.
- Connector status comes from `connectors/README.md`; keep it in sync when a connector changes state.
- The attribution requirement in the footer reflects the MIT + attribution notice in `LICENSE.md`.

## License

MIT with an attribution notice — see the organization's `LICENSE.md`. Any project reusing this site elsewhere
must visibly credit **API Everything**.
