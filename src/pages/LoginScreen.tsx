import { useEffect, useState } from 'react';
import { CentralizedLoginPage } from '@logicielservices/login';
import { BrandingLoader, useBranding } from '@logicielservices/branding';
import { loginPackageCssUrl } from '../branding.config';
import { useRuntimeConfig, type Locale, type RuntimeConfig } from '../RuntimeConfig';

const LOGIN_LOADER_MS = 5000;


/**
 * The real centralized-login page, wired the way a product would wire it.
 *
 * Only three things are passed: where its branding lives, where the organization's own
 * layout/spacing override lives, and what to do on submit. Colours, radii and typography come from
 * the theme.css BrandingProvider already loaded, which is why nothing here configures appearance.
 */
/** A language the firm has translations for, as published to the CDN by the configurator. */
interface FirmLanguage {
  code: string;
  label: string;
}

export default function LoginScreen({
  onSignedIn,
  onLocaleChange,
}: {
  onSignedIn: () => void;
  onLocaleChange: (locale: Locale) => Promise<void>;
}) {
  const branding = useBranding();
  const { t } = branding;
  const { config, setConfig } = useRuntimeConfig();
  const [draft, setDraft] = useState<RuntimeConfig>(config);
  const [loggingIn, setLoggingIn] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [languages, setLanguages] = useState<FirmLanguage[]>([]);

  useEffect(() => setDraft(config), [config]);

  // The language menu lists the locales the firm has set up in the configurator. The menu only shows
  // when there is more than one, so a firm with one language gets no switcher.
  useEffect(() => {
    if (!config.cdnBaseUrl || !config.tenantKey) return;
    let cancelled = false;
    // The live manifest names the languages of the published version. Translations off means no languages.
    const url = `${config.cdnBaseUrl.replace(/\/+$/, '')}/${encodeURIComponent(config.tenantKey)}/translations/manifest.json`;
    fetch(url, { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((manifest: { enabled?: boolean; languages?: unknown } | null) => {
        const list = manifest?.enabled === true && Array.isArray(manifest.languages) ? manifest.languages : [];
        if (!cancelled) setLanguages(list as FirmLanguage[]);
      })
      .catch(() => {
        if (!cancelled) setLanguages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [config.cdnBaseUrl, config.tenantKey]);

  console.log(branding)
  useEffect(() => {
    if (!loggingIn) return;
    const timer = setTimeout(onSignedIn, LOGIN_LOADER_MS);
    return () => clearTimeout(timer);
  }, [loggingIn, onSignedIn]);

  if (loggingIn) {
    return <BrandingLoader fullscreen />;
  }

  const updateField = (field: keyof RuntimeConfig, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  return (
    <>
      <aside
        className={`runtime-config ${settingsExpanded ? 'runtime-config--expanded' : 'runtime-config--collapsed'}`}
        aria-label="Runtime integration settings"
      >
        <div className="runtime-config__header">
          {settingsExpanded && <strong className="runtime-config__title">Integration settings</strong>}
          <button
            type="button"
            className="runtime-config__toggle"
            aria-expanded={settingsExpanded}
            aria-label={settingsExpanded ? 'Collapse integration settings' : 'Expand integration settings'}
            title={settingsExpanded ? 'Collapse settings' : 'Expand settings'}
            onClick={() => setSettingsExpanded((expanded) => !expanded)}
          >
            {settingsExpanded ? '‹' : '⚙'}
          </button>
        </div>
        {settingsExpanded && <>
        <div className="runtime-config__grid">
          <div className="runtime-config__small-fields">
            <label>TENANT_KEY<input value={draft.tenantKey} onChange={(event) => updateField('tenantKey', event.target.value)} /></label>
            <label>PRODUCT_KEY<input value={draft.productKey} onChange={(event) => updateField('productKey', event.target.value)} /></label>
            <label>LOCALE
              <select value={draft.locale} onChange={(event) => setDraft((current) => ({ ...current, locale: event.target.value as Locale }))}>
                <option value="en">English</option>
                <option value="zh-CN">中文</option>
                <option value="fr">Français</option>
              </select>
            </label>
          </div>
          <label>API_BASE_URL<input value={draft.apiBaseUrl} onChange={(event) => updateField('apiBaseUrl', event.target.value)} /></label>
          <label>CDN_BASE_URL<input value={draft.cdnBaseUrl} onChange={(event) => updateField('cdnBaseUrl', event.target.value)} placeholder="Optional" /></label>
          <label>Access-Token<input type="password" value={draft.accessToken} onChange={(event) => updateField('accessToken', event.target.value)} /></label>
        </div>
        <div className="runtime-config__actions">
          <button type="button" className="runtime-config__apply" onClick={() => setConfig(draft)}>Apply</button>
        </div>
        </>}
      </aside>
      <CentralizedLoginPage
        t={t}
        locale={config.locale}
        languages={languages}
        onLanguageChange={(code) => void onLocaleChange(code as Locale)}
        // brandingUrl={loginBrandingUrl(config.apiBaseUrl, config.productKey, config.tenantKey)}
        brandingUrl={`${config.apiBaseUrl}/v2/products/${config.productKey}/branding?firmKey=${config.tenantKey}`}
        cdnBaseUrl={config.cdnBaseUrl || undefined}
        packageCssUrl={loginPackageCssUrl(config.apiBaseUrl, config.tenantKey)}
        onLogin={() => setLoggingIn(true)}
        config={{
          branding: branding.loginLogo
            ? { formLogo: { src: branding.loginLogo, alt: `${config.tenantKey} logo` } }
            : undefined,
        }}
      />
    </>
  );
}
