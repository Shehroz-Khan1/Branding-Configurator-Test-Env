/**
 * Everything this app needs to know about the Centralized Branding platform, in one place.
 *
 * This is deliberately the ONLY file that mentions the platform's URLs or keys. A real consuming
 * app wants exactly that: the rest of the code imports components and reads CSS tokens, and never
 * hardcodes where branding came from.
 */

/**
 * The organization whose branding this app renders — the API's `firmKey`.
 *
 * Change this to any org that exists in the Configurator ("gato", "test", "velocity-cap", ...)
 * and the whole app re-brands: colours, typography, radii, logos, the navbar and the login page.
 * That is the single thing worth testing here.
 */
export const TENANT_KEY = import.meta.env.VITE_TENANT_KEY ?? 'gato';

/**
 * The Theme Configurator API. Used because `CDN_BASE_URL` is left unset below — see the comment
 * there for why this sample takes the API route rather than the CDN one.
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

/**
 * Left undefined on purpose.
 *
 * With a `cdnBaseUrl` the provider resolves everything from static files and never calls the API —
 * which is what production should do — but `theme` (the parsed document with colours and
 * typography) is then unavailable in JS, because the bucket has no static JSON equivalent of it.
 * This sample shows those raw values on the Branding page to prove what loaded, so it needs API
 * mode. Set VITE_CDN_BASE_URL to try the CDN path; the Branding page will tell you `theme` is gone.
 */
export const CDN_BASE_URL = import.meta.env.VITE_CDN_BASE_URL || undefined;

/**
 * This app's own key in the catalog. An org can pin a specific theme version per product from the
 * Configurator's "Activate for product" action; with this set, that pin wins over the org default.
 */
export const PRODUCT_KEY = import.meta.env.VITE_PRODUCT_KEY ?? 'sample-app';

/**
 * The navbar's small per-organization override file, published from the Configurator's "Navbar"
 * tab. It carries layout/spacing tokens (`--cn-*-override`), not colours — the colours come from
 * theme.css like everything else. Pointing at the live URL means those tweaks land without a
 * redeploy of this app.
 */
export const navbarPackageCssUrl = (
  apiBaseUrl = API_BASE_URL,
  tenantKey = TENANT_KEY,
) => `${apiBaseUrl}/themes/packages/navbar/stylesheet?firmKey=${encodeURIComponent(tenantKey)}`;

/** The login page fetches its own catalog branding (product name, logos) from this endpoint. */
export const loginBrandingUrl = (
  apiBaseUrl = API_BASE_URL,
  productKey = PRODUCT_KEY,
  tenantKey = TENANT_KEY,
) => `${apiBaseUrl}/products/${encodeURIComponent(productKey)}/branding?firmKey=${encodeURIComponent(tenantKey)}`;

/** The login page's equivalent of the navbar override, from the Configurator's "Login Page" tab. */
export const loginPackageCssUrl = (
  apiBaseUrl = API_BASE_URL,
  tenantKey = TENANT_KEY,
) => `${apiBaseUrl}/themes/packages/login/stylesheet?firmKey=${encodeURIComponent(tenantKey)}`;
