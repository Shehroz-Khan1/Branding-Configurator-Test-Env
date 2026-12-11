import { useBranding } from '@logicielservices/branding';
import { useRuntimeConfig } from '../RuntimeConfig';

/**
 * A realistic-looking product screen, built ONLY from the organization's semantic tokens.
 *
 * There is not one hardcoded colour, font or radius on this page — every value comes from
 * theme.css/styles.css via `var(--token)`. That is what makes it a useful test surface: if a token
 * is missing, misnamed, or resolves to the wrong value, something here visibly breaks rather than
 * quietly falling back to a browser default.
 */
export default function Dashboard() {
  const branding = useBranding();
  const { config } = useRuntimeConfig();

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="page__title">Welcome back, Jordan</h1>
        <p className="page__sub">
          Everything below is painted from <code>{config.tenantKey}</code>'s published tokens.
        </p>
      </div>

      <section className="stats">
        {[
          { label: 'Active Users', value: '1,284', tone: 'primary' },
          { label: 'Sessions', value: '347', tone: 'success' },
          { label: 'Alerts', value: '3', tone: 'error' },
          { label: 'Pending', value: '18', tone: 'warning' },
        ].map((s) => (
          <article key={s.label} className="stat">
            <span className={`stat__dot stat__dot--${s.tone}`} aria-hidden="true" />
            <strong className="stat__value">{s.value}</strong>
            <span className="stat__label">{s.label}</span>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Recent activity</h2>
          <div className="btn-row">
            <button className="btn btn--secondary">Export</button>
            <button className="btn btn--primary">New record</button>
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Entity</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Maya Lark', 'contact@randomemail.com', 'Theme', 'Dec 05, 2025', 'Pending'],
              ['Ethan Voss', 'hello@myemail.com', 'Theme', 'Jan 15, 2026', 'Approved'],
              ['Priya Raman', 'priya@example.org', 'Package', 'Feb 02, 2026', 'Rejected'],
            ].map(([name, email, entity, date, status]) => (
              <tr key={email}>
                <td className="table__strong">{name}</td>
                <td>
                  <a className="link" href={`mailto:${email}`}>
                    {email}
                  </a>
                </td>
                <td>{entity}</td>
                <td>{date}</td>
                <td>
                  <span className={`badge badge--${status.toLowerCase()}`}>{status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {branding.error && (
        <p className="notice notice--error">
          Branding failed to load: {branding.error.message}. The page is rendering unbranded —
          which is the packages' intended fallback, not a crash.
        </p>
      )}
    </div>
  );
}
