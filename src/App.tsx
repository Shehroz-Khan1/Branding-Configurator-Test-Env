import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AppShell from './AppShell';
import Dashboard from './pages/Dashboard';
import Components from './pages/Components';
import BrandingInfo from './pages/BrandingInfo';
import LoginScreen from './pages/LoginScreen';
import { useAuth } from './useAuth';
import TScope from './pages/TScope';
import { useBranding } from '@logicielservices/branding';
import { useRuntimeConfig, type Locale } from './RuntimeConfig';

export default function App() {
  const { signedIn, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { addLanguage, changeLanguage } = useBranding();
  const { config, setConfig } = useRuntimeConfig();

  /** The one place the app changes language: load the files, switch, then save the choice. */
  const onLocaleChange = async (inp: Locale) => {
    await addLanguage(inp);
    await changeLanguage(inp);
    setConfig({ ...config, locale: inp });
  };

  if (!signedIn) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <LoginScreen
              onSignedIn={() => {
                signIn();
                navigate('/', { replace: true });
              }}
              onLocaleChange={onLocaleChange}
            />
          }
        />
        {/* Anything else while signed out lands on the login screen — which is the point of having
            centralized-login here: it is the first branded thing a user ever sees. */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppShell onSignOut={signOut} onLocaleChange={onLocaleChange}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/components" element={<Components />} />
        <Route path="/branding" element={<BrandingInfo />} />
        <Route path="/t-scope" element={<TScope />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
