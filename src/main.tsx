import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { BrandingLoader, BrandingProvider } from '@logicielservices/branding';

// The navbar ships its own stylesheet. It contains no colours — every colour is a var(--token)
// resolved from the organization's theme.css, which BrandingProvider loads below.
// The login package bundles its styles, so it needs no CSS import (per the Branding Integration Guide).
import '@logicielservices/navbar/styles.css';

import './index.css';
import App from './App';
import { ThemeModeProvider, useStoredMode } from './ThemeMode';
import { RuntimeConfigProvider, useRuntimeConfig } from './RuntimeConfig';

function Root() {
  // Held here rather than inside BrandingProvider's subtree, because the provider needs it as a
  // prop and the navbar needs the same value — one source of truth, no drift.
  const [mode, setMode] = useStoredMode();
  const { config } = useRuntimeConfig();

  return (
    <BrandingProvider
      tenantKey={config.tenantKey}
      productKey={config.productKey}
      apiBaseUrl={config.apiBaseUrl}
      cdnBaseUrl={config.cdnBaseUrl || undefined}
      accessToken={config.accessToken || undefined}
      // The language. BrandingProvider loads that locale's translation files, and the navbar and the
      // login page read them from it, so changing this switches all three.
      locale={config.locale}
      // Writes data-theme on <html>, so the org's own light/dark values apply to THIS app's
      // screens too — not just to the packages, which scope themselves.
      mode={mode}
      // Shown instead of the app until the first branding load resolves, so no translation keys flash.
      loading={<BrandingLoader fullscreen />}
    >
      <ThemeModeProvider value={{ mode, setMode }}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeModeProvider>
    </BrandingProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RuntimeConfigProvider>
      <Root />
    </RuntimeConfigProvider>
  </StrictMode>,
);
