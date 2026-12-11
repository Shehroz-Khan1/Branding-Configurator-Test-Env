import { useBranding } from '@logicielservices/branding';
import { useRuntimeConfig } from '../RuntimeConfig';
import { useThemeMode, type Mode } from '../ThemeMode';

/**
 * What the provider actually resolved — the page to open first when something looks wrong.
 *
 * It answers the three questions worth asking of a branded app: which org and version am I on,
 * which assets came back, and did the stylesheet load at all. Showing the raw values rather than
 * only the rendered result is the difference between "the colours look off" and "version v4.3
 * resolved but logoDark is empty".
 */
export default function BrandingInfo() {
  const b = useBranding();
  const { config } = useRuntimeConfig();
  const { mode, setMode } = useThemeMode();

  const linkHrefs = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    .map((l) => l.href)
    .filter((h) => /theme|styles|branding/i.test(h));

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="page__title">Branding state</h1>
        <p className="page__sub">Straight from <code>useBranding()</code>, no interpretation.</p>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Mode</h2>
        </div>
        <div className="btn-row">
          {(['light', 'dark', 'system'] as Mode[]).map((m) => (
            <button
              key={m}
              className={`btn ${mode === m ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <p className="page__sub">
          Host-owned and passed to <code>BrandingProvider</code>, which writes{' '}
          <code>data-theme</code> on <code>&lt;html&gt;</code>. Resolved to{' '}
          <strong>{b.mode ?? '—'}</strong>
          {mode === 'system' ? ' (following the OS)' : ''}.
        </p>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Resolution</h2>
        </div>
        <dl className="facts">
          <dt>Organization</dt><dd><code>{config.tenantKey}</code></dd>
          <dt>Product key</dt><dd><code>{config.productKey}</code></dd>
          <dt>Source</dt><dd>{config.cdnBaseUrl ? `CDN — ${config.cdnBaseUrl}` : `API — ${config.apiBaseUrl}`}</dd>
          <dt>Version resolved</dt><dd><code>{b.version ?? '—'}</code></dd>
          <dt>Loading</dt><dd>{String(b.isLoading)}</dd>
          <dt>Error</dt><dd>{b.error ? b.error.message : 'none'}</dd>
        </dl>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Assets</h2>
        </div>
        <ul className="assets">
          {(['logo', 'logoDark', 'logoSecondary', 'favicon', 'loginLogo', 'loaderLogo'] as const).map((k) => (
            <li key={k} className="asset">
              <code className="asset__name">{k}</code>
              {b[k] ? (
                <>
                  <img className="asset__img" src={b[k] as string} alt={k} />
                  <span className="asset__url">{b[k] as string}</span>
                </>
              ) : (
                <span className="asset__url asset__url--empty">not published</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Stylesheets on the page</h2>
        </div>
        {linkHrefs.length ? (
          <ul className="facts facts--list">
            {linkHrefs.map((h) => (
              <li key={h}><code>{h}</code></li>
            ))}
          </ul>
        ) : (
          <p className="notice notice--error">
            No branding stylesheet is linked. In API mode the provider injects theme.css and
            styles.css as real <code>&lt;link&gt;</code> elements — if this list is empty, nothing
            branded will render.
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Theme document</h2>
        </div>
        {b.theme ? (
          <pre className="code">{JSON.stringify(b.theme, null, 2)}</pre>
        ) : (
          <p className="page__sub">
            Not available. Expected when <code>cdnBaseUrl</code> is set: CDN mode never calls the
            API, and the bucket has no static JSON equivalent of the theme document.
          </p>
        )}
      </section>
    </div>
  );
}
