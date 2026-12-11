import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Navbar } from "@logicielservices/navbar";
import { BrandingLoader, useBranding } from "@logicielservices/branding";
import { navbarPackageCssUrl } from "./branding.config";
import { useRuntimeConfig, type Locale } from "./RuntimeConfig";
import { useThemeMode } from "./ThemeMode";

const ROUTE_LOADER_MS = 2000;

/**
 * The signed-in chrome: the real centralized-navbar across the top, this app's pages below.
 *
 * Nothing here sets a colour. The navbar paints itself from the organization's theme.css, which
 * BrandingProvider has already loaded — so switching TENANT_KEY re-brands this shell with no code
 * change, which is the behaviour worth testing.
 */
export default function AppShell({
  children,
  onSignOut,
  onLocaleChange,
}: {
  children: ReactNode;
  onSignOut: () => void;
  /** Switches the language for the whole app. Owned by App, which also saves the choice. */
  onLocaleChange: (locale: Locale) => Promise<void>;
}) {
  const { mode } = useThemeMode();
  const { config: runtimeConfig } = useRuntimeConfig();
  const branding = useBranding();
  const { translationDetails, t } = branding;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [switching, setSwitching] = useState(false);
  // The language the app is in. The provider's `t`, the navbar and the login page all follow
  // `translationDetails.language`, so changing it switches all three.
  const locale = runtimeConfig.locale;
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    setSwitching(true);
    const timer = setTimeout(() => setSwitching(false), ROUTE_LOADER_MS);
    return () => clearTimeout(timer);
  }, [pathname]);

  const config = useMemo(
    () => ({
      // Kept in step with BrandingProvider's own mode by reading the same state, rather than
      // holding a second copy that can drift.
      theme: {
        mode: mode === "system" ? undefined : mode,
        attachTo: "self" as const,
      },
      layout: { sticky: true },

      // The navbar's own strings come from BrandingProvider's translations, not from this app.
      // i18n: {
      //   locale: translationDetails.language === "zh-CN" ? "zh-CN" : "en-GB",
      // },
      // actions: {
      //   language: {
      //     visible: true,
      //     current: locale,
      //     options: [
      //       { code: "en", label: "English", flag: "🇬🇧" },
      //       { code: "zh-CN", label: "中文", flag: "🇨🇳" },
      //       { code: "fr", label: "Français", flag: "🇫🇷" },
      //     ],
      //     // The navbar's runtime passes the option object, while its published typings say a
      //     // string; accept either so the choice is read correctly.
      //     onChange: (value: string | { code: string }) =>
      //       void onLocaleChange((typeof value === "string" ? value : value.code) as Locale),
      //   },
      // },

      branding: {
        // The org's logo, straight from the branding the provider loaded. `logoDark` is preferred
        // in dark mode because a logo drawn for a light background usually disappears on a dark
        // one; the navbar is given whichever applies rather than being left to guess.
        appCode: runtimeConfig.productKey,
        // The firm's CDN folder and base, so a per-language navbar logo (`logo.navbar`) can be resolved.
        firmKey: runtimeConfig.tenantKey,
        cdnBaseUrl: runtimeConfig.cdnBaseUrl || undefined,

        appLauncher: {
          visible: true,
          cdnUrl: runtimeConfig.cdnBaseUrl || undefined,
          source: {
            //url: `${runtimeConfig.apiBaseUrl}/firms/${runtimeConfig.tenantKey}/apps`,
            url: `${runtimeConfig.apiBaseUrl}/v2/firms/${runtimeConfig.tenantKey}/apps`,
            accessToken: runtimeConfig.accessToken,
          },
        },
      },

      navigation: {
        items: [
          { id: "dashboard", label: "Dashboard", href: "/", activeMatch: "/" },
          { id: "components", label: "Components", href: "/components" },
          { id: "branding", label: "Branding", href: "/branding" },
          { id: "t-scope", label: "T Scope", href: "/t-scope" },
        ],
      },

      user: {
        visible: true,
        name: "Jordan Davis",
        role: "Admin",
        email: "jordan.davis@example.com",
        avatar: { initials: "JD", shape: "circle" as const },
        menu: [
          { id: "profile", label: "Profile", href: "/branding" },
          { id: 'sep', divider: true },
          { id: "signout", label: "Sign out", danger: true },
        ],
      },

      // Without this, every nav click is a full page load and the SPA remounts — including
      // BrandingProvider, which would refetch the theme on every navigation.
      router: {
        adapter: { Link, useLocation, navigate: (to: string) => navigate(to) },
      },

      events: {
        onUserMenuClick: (item: { id: string }) => {
          if (item.id === "signout") onSignOut();
        },
      },
    }),
    [mode, locale, translationDetails.language, onLocaleChange, branding.logo, branding.logoDark, navigate, onSignOut, runtimeConfig],
  );

  return (
    <div className="shell">
      {/* packageCssUrl is the org's own navbar override (spacing/layout, not colour), served live
          from the API so those tweaks do not need a redeploy of this app. */}
      <Navbar config={config} t={t} packageCssUrl={navbarPackageCssUrl(runtimeConfig.apiBaseUrl, runtimeConfig.tenantKey)} />
      <main className="shell__main">{children}</main>
      {switching && <BrandingLoader fullscreen overlay background='transparent'/>}
      <footer className="shell__footer">
        Sample consumer app · organization <code>{runtimeConfig.tenantKey}</code> · theme
        version <code>{branding.version ?? "—"}</code>
      </footer>
    </div>
  );
}
