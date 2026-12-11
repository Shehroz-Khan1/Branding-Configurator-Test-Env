import { useEffect, useState } from 'react';

/**
 * A flat inventory of the token families a consuming app actually reads, so a mis-published token
 * is obvious at a glance rather than something you hunt for on a product screen.
 *
 * Each swatch prints the token NAME next to the colour it resolved to. An empty or black swatch
 * means that token is missing from the published theme — which is exactly the failure this whole
 * platform exists to prevent, so it is worth being able to see it directly.
 */
const GROUPS: { title: string; tokens: string[] }[] = [
  {
    title: 'Brand',
    tokens: ['--brand-primary', '--brand-secondary', '--brand-accent'],
  },
  {
    title: 'Primary scale',
    tokens: [
      '--primary-50', '--primary-100', '--primary-200', '--primary-300', '--primary-400',
      '--primary-500', '--primary-600', '--primary-700', '--primary-800', '--primary-900',
      '--primary-main',
    ],
  },
  {
    title: 'Secondary scale',
    tokens: [
      '--secondary-50', '--secondary-200', '--secondary-400', '--secondary-500',
      '--secondary-700', '--secondary-900', '--secondary-main',
    ],
  },
  {
    title: 'Accent scale',
    tokens: ['--accent-50', '--accent-200', '--accent-500', '--accent-900', '--accent-950', '--accent-main'],
  },
  {
    title: 'Surfaces & text',
    tokens: [
      '--bg-app', '--bg-surface', '--bg-card', '--bg-topbar',
      '--text-headings', '--text-body', '--text-muted', '--text-link', '--text-inverse',
    ],
  },
  {
    title: 'Borders & icons',
    tokens: ['--border-default', '--border-subtle', '--border-strong', '--icon-default', '--icon-primary'],
  },
  {
    title: 'Status',
    tokens: ['--status-success', '--status-warning', '--status-error', '--status-info', '--status-default'],
  },
  {
    title: 'Buttons',
    tokens: [
      '--btn-primary-bg', '--btn-primary-text', '--btn-primary-hover',
      '--btn-secondary-color-bg', '--btn-secondary-color-text',
      '--btn-danger-bg', '--btn-link-default',
    ],
  },
  {
    title: 'Navbar (--cn-*, supplied by the package from the theme)',
    tokens: ['--cn-color-bg', '--cn-color-fg', '--cn-color-border', '--cn-radius-xs', '--cn-radius-m', '--cn-radius-lg', '--cn-radius-xl'],
  },
  {
    title: 'Typography & shape',
    tokens: [
      '--typography-font-family', '--typography-font-size-m', '--typography-line-height-m',
      '--border-radius-xs', '--border-radius-m', '--border-radius-lg', '--border-radius-xl',
    ],
  },
];

/**
 * Where a token is resolved from matters.
 *
 * Theme tokens live on `:root`, but the navbar's `--cn-*` are set on the navbar's OWN element — it
 * is configured with `attachTo: 'self'` so it cannot leak its scale into the host page. Reading
 * those from the document root reports every one of them as undeclared, which looks alarming and
 * is simply the wrong place to look.
 */
function navbarScope(): Element {
  // Found by the tokens it carries rather than by tag or class. `querySelector('header')` matched
  // this page's own title block, and the package's class names are content-hashed CSS-module
  // identifiers that change on every build — neither is a stable handle.
  const carrier = Array.from(document.querySelectorAll<HTMLElement>('[style]')).find((e) =>
    e.getAttribute('style')!.includes('--cn-'),
  );
  return carrier ?? document.documentElement;
}

function resolve(token: string): string {
  const scope = token.startsWith('--cn-') ? navbarScope() : document.documentElement;
  return getComputedStyle(scope).getPropertyValue(token).trim();
}

export default function Components() {
  // Resolved after mount, not during render. getComputedStyle only sees what is already in the
  // document, and the navbar is committed in the same pass as this page — so reading it inline
  // reported every --cn-* token as undeclared while the header sat right there on screen.
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const read = () =>
      setValues(Object.fromEntries(GROUPS.flatMap((g) => g.tokens).map((t) => [t, resolve(t)])));
    read();
    // The theme is delivered as <link> elements, so a token can still be unresolved on the first
    // frame after mount. One re-read on the next tick covers that without polling.
    const id = setTimeout(read, 250);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="page__title">Token inventory</h1>
        <p className="page__sub">
          Every value read live from the document. A blank value means the published theme does not
          declare that token.
        </p>
      </div>

      {GROUPS.map((g) => (
        <section className="panel" key={g.title}>
          <div className="panel__head">
            <h2 className="panel__title">{g.title}</h2>
          </div>
          <ul className="swatches">
            {g.tokens.map((t) => {
              const value = values[t] ?? '';
              const isColour = /^(#|rgb|hsl|color-mix)/i.test(value);
              return (
                <li className="swatch" key={t}>
                  <span
                    className={`swatch__chip${value ? '' : ' swatch__chip--empty'}`}
                    style={isColour ? { background: value } : undefined}
                    aria-hidden="true"
                  >
                    {!isColour && value ? <span className="swatch__text">{value}</span> : null}
                  </span>
                  <code className="swatch__name">{t}</code>
                  <span className="swatch__value">{value || 'not declared'}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
