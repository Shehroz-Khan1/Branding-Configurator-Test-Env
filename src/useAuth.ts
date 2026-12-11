import { useCallback, useState } from 'react';

const KEY = 'gato-sample-app:signed-in';

/**
 * A deliberately fake session, so the login screen can be exercised without a real identity
 * provider. It exists only to make the two halves of the app reachable — the branded login page
 * and the branded app shell behind it.
 *
 * Nothing here is a security boundary and it is not pretending to be one: no credentials are
 * checked, nothing is sent anywhere, and a flag in localStorage is the entire "session". Do not
 * copy this file into anything real.
 */
export function useAuth() {
  const [signedIn, setSignedIn] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });

  const signIn = useCallback(() => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* the in-memory flag below still works for this session */
    }
    setSignedIn(true);
  }, []);

  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* same */
    }
    setSignedIn(false);
  }, []);

  return { signedIn, signIn, signOut };
}
