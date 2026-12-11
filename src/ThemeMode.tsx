import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Mode = 'light' | 'dark' | 'system';

interface ThemeModeValue {
  mode: Mode;
  setMode: (m: Mode) => void;
}

const Ctx = createContext<ThemeModeValue>({ mode: 'light', setMode: () => {} });

export const ThemeModeProvider = Ctx.Provider;
export const useThemeMode = () => useContext(Ctx);

const KEY = 'gato-sample-app:mode';

/**
 * Light/dark, remembered across reloads.
 *
 * Owned by the host app rather than by BrandingProvider on purpose: that is how a real consumer
 * works — the app has its own toggle somewhere in settings, and passes the result down. The
 * provider turns it into the `data-theme` attribute the stylesheets are scoped to.
 */
export function useStoredMode(): [Mode, (m: Mode) => void] {
  const [mode, set] = useState<Mode>(() => {
    try {
      const stored = localStorage.getItem(KEY);
      return stored === 'dark' || stored === 'light' || stored === 'system' ? stored : 'light';
    } catch {
      // Private windows and blocked site data throw here; a default is better than a crash.
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, mode);
    } catch {
      /* not worth surfacing — the mode still applies for this session */
    }
  }, [mode]);

  return [mode, useCallback((m: Mode) => set(m), [])];
}
