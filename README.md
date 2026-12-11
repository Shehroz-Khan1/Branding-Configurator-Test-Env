# gato-sample-app

A stand-in for a real product that consumes the Centralized Branding platform. It exists to answer
one question: **does an organization's published theme actually brand a consuming app?**

It uses the three packages the way a live application does — nothing is mocked, stubbed, or
reimplemented:

| package | used for |
| --- | --- |
| `@logicielservices/branding` | resolves the org's active theme version and injects `theme.css` + `styles.css` |
| `@logicielservices/navbar` | the real navbar across the top of every signed-in page |
| `@logicielservices/login` | the real login page, the first branded thing a user sees |

## Run it

```bash
npm install
npm run dev          # http://localhost:5180
```

Out of the box it points at the **QA API** and the **`test`** organization, so it works with no
setup. The app always talks to a same-origin `/api`, which `vite.config.ts` proxies to
`VITE_API_TARGET` — so running it never requires relaxing CORS on a shared API.

> **The QA API is port 8002, not 8001.** Port 8001 on the same host is the Configurator UI. Its
> `/api/...` paths return the SPA shell with a **200**, which looks like success and leaves you
> with an empty theme and no error — a genuinely confusing failure, so it is worth knowing.

## The one thing worth changing

`.env`:

```dotenv
VITE_TENANT_KEY=test                      # any org: gato, velocity-cap, vtc-canada, ...
VITE_API_TARGET=http://10.0.10.173:8002   # QA; or http://127.0.0.1:5152 for a local API
VITE_PRODUCT_KEY=test-tclarity            # a product in the Configurator's Products tab
```

Change `VITE_TENANT_KEY`, restart, and the entire app re-brands — colours, typography, radii,
logos, navbar, login page — with **no code change**. That is the behaviour this app exists to
prove. If something does not re-brand, that is a bug worth reporting.

### The product key is the slug, not the display name

`VITE_PRODUCT_KEY` must match a product in the Configurator's **Products** tab, and it is the
slug: **"Test tClarity" is `test-tclarity`**, not `tclarity`. Two things hang off it —

- the **login page's content**: product tagline, description, icon, and the category's
  illustration and gradient all come from that catalog entry;
- **per-product version pins**: an org can pin a theme version to one product from "Activate for
  product", and that pin then wins over the org default.

A wrong key fails quietly. The API answers **200** with `{success: false, data: null}`, so the
login page simply falls back to generic copy and nothing looks broken. If the login panel shows no
product tagline, check the key first.

## The three pages

- **Dashboard** — a realistic product screen (stats, table, badges, buttons) built *only* from
  semantic tokens. There is not one hardcoded brand colour in `src/index.css`. If a token is
  missing or wrong, something here visibly breaks instead of quietly falling back.
- **Token inventory** — every token family a consumer reads, with the value it resolved to. A
  crosshatched swatch means **the published theme does not declare that token**. This is the page
  to open when colours look wrong.
- **Branding state** — what `useBranding()` actually returned: org, resolved version, assets,
  which stylesheets are on the page, and the raw theme document. Open this first when something
  looks broken; it distinguishes "the theme is wrong" from "the theme never loaded".

Plus a **light / dark / system** switch on the Branding page. Mode is owned by this app and handed
to `BrandingProvider`, which writes `data-theme` on `<html>` — the same value is passed to the
navbar, so the two cannot drift.

## Findings this app surfaced

**Against QA / `test` (v1.1) every one of the 67 tokens resolves — no gaps.**

**Against the LOCAL API, the `gato` theme (v4.1) predates the `--main` token rename.** Its `theme.css` declares
`--primary-700--main-`, `--secondary-400--main-` and `--accent-900--main-`, and **no**
`--primary-main` / `--secondary-main` / `--accent-main`. The Token inventory shows those six as
undeclared.

Nothing is visibly broken, because the packages read them through fallbacks — but a consumer
reading `--primary-main` directly gets nothing. **Republish each organization's theme** from the
Configurator to pick up the new names.

**`GET /api/themes/latest?firmKey=...` took ~16s against the local API** — the provider's very
first call, so the app sat on its loading state that long. The QA API answers the same call in
~1.5s, so this is environmental rather than a defect in the endpoint.

## Notes for whoever maintains this

- The packages are `file:` dependencies pointing into
  `../Theme Configurator/CentralizedBrandingTheme-Frontend/packages`. After changing a package, run
  `npm run build:packages` in that repo; `optimizeDeps.exclude` in `vite.config.ts` means the
  rebuild is picked up on the next reload rather than served from a stale pre-bundle.
- `src/useAuth.ts` is a fake session — a flag in `localStorage`, no credentials, nothing sent
  anywhere. It exists only so both halves of the app are reachable. It is **not** a security
  boundary and must not be copied into anything real.
- `src/branding.config.ts` is the only file that mentions the platform's URLs or keys. Everything
  else imports components and reads CSS tokens, which is how a consuming app should be arranged.
- CDN mode: set `VITE_CDN_BASE_URL` and the provider resolves everything from static files and
  never calls the API — what production should do. The trade-off is that the theme *document*
  becomes unavailable in JS, so the Branding page's last panel will say so.

### Two integration traps worth knowing

Both cost time while building this, and neither produces a type error:

- **`formLogo` must be the object form.** `LoginMedia` is `ReactNode | { src, alt? }`, and a bare
  string is a valid `ReactNode` — so passing a URL directly renders the URL *as text* where the
  logo should be. Pass `{ src, alt }`.
- **`--cn-*` tokens are not on `:root`.** The navbar is configured `attachTo: 'self'`, so its scale
  lives on its own element and deliberately cannot leak into the host page. Reading those from
  `document.documentElement` reports every one as undeclared. See `navbarScope()` in
  `src/pages/Components.tsx`.
