import { useBranding } from '@logicielservices/branding';

/**
 * The translation scope the page is reading, and the `t()` lookups made against it.
 *
 * `App.x` and `branding.app.name` are the sample keys. A key that is not in the active language's
 * scope shows "(missing)" here, so it is clear whether the scope data is there or not.
 */
export default function TScope() {
  const { t, translationDetails } = useBranding();
  const entries = Object.entries(translationDetails.translations).sort(([a], [b]) => a.localeCompare(b));

  return (
    <section>
      <h1>{t('product.title', 'T Scope')}</h1>
      <p>
        Language <code>{translationDetails.language}</code> · namespace <code>{translationDetails.namespace}</code> ·{' '}
        {translationDetails.loaded ? `${entries.length} keys loaded` : 'not loaded yet'}
      </p>

      <h2>Lookups</h2>
      <table>
        <tbody>
          <tr>
            <td><code>t('App.x')</code></td>
            <td>{t('App.x', '(missing)')}</td>
          </tr>
          <tr>
            <td><code>t('branding.app.name')</code></td>
            <td>{t('branding.app.name', '(missing)')}</td>
          </tr>
        </tbody>
      </table>

      <h2>Scope data</h2>
      <table>
        <thead>
          <tr><th>Key</th><th>Value</th></tr>
        </thead>
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key}>
              <td><code>{key}</code></td>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
