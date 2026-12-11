import { createContext, useContext, useState, type ReactNode } from 'react';
import { API_BASE_URL, CDN_BASE_URL, PRODUCT_KEY, TENANT_KEY } from './branding.config';

export type Locale = 'en' | 'zh-CN' | 'fr';

export interface RuntimeConfig {
  tenantKey: string;
  apiBaseUrl: string;
  productKey: string;
  cdnBaseUrl: string;
  accessToken: string;
  locale: Locale;
}

const STORAGE_KEY = 'gato-sample-app:runtime-config';

function initialConfig(): RuntimeConfig {
  const fallback: RuntimeConfig = {
    tenantKey: TENANT_KEY,
    apiBaseUrl: API_BASE_URL,
    productKey: PRODUCT_KEY,
    cdnBaseUrl: CDN_BASE_URL ?? '',
    accessToken: import.meta.env.VITE_ACCESS_TOKEN ?? '',
    locale: 'en',
  };

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return fallback;
    const merged: RuntimeConfig = { ...fallback, ...JSON.parse(stored) };
    // Drop a locale saved under an older key (e.g. 'zh') so the form and the login page agree.
    if (merged.locale !== 'en' && merged.locale !== 'zh-CN' && merged.locale !== 'fr') merged.locale = 'en';
    return merged;
  } catch {
    return fallback;
  }
}

interface RuntimeConfigValue {
  config: RuntimeConfig;
  setConfig: (config: RuntimeConfig) => void;
}

const Ctx = createContext<RuntimeConfigValue | null>(null);

export function RuntimeConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<RuntimeConfig>(initialConfig);

  const setConfig = (next: RuntimeConfig) => {
    setConfigState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The active configuration still works for this session if storage is unavailable.
    }
  };

  return <Ctx.Provider value={{ config, setConfig }}>{children}</Ctx.Provider>;
}

export function useRuntimeConfig() {
  const value = useContext(Ctx);
  if (!value) throw new Error('useRuntimeConfig must be used inside RuntimeConfigProvider');
  return value;
}
