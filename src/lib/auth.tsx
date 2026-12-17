import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { isDemoMode, supabase } from './supabase';

export const DEMO_CODE = '123456';
const DEMO_KEY = 'demo-signed-in-email';

type AuthState = {
  ready: boolean;
  email: string | null;
  /** Step 1: email a 6-digit sign-in code. Only emails on the member list get one. */
  sendCode: (email: string) => Promise<void>;
  /** Step 2: check the code from the email. */
  verifyCode: (email: string, code: string) => Promise<void>;
  /** For the App Store / Google Play review account only. */
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Turns Supabase errors into messages a member can act on. */
function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes('signups not allowed') || m.includes('user not found')) {
    return "That email isn't on the member list. Check for typos, or ask your choir leader to add you.";
  }
  if (m.includes('expired') || m.includes('invalid')) {
    return "That code didn't work or has expired. Ask for a new one and try again.";
  }
  if (m.includes('rate limit') || m.includes('security purposes')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (m.includes('invalid login credentials')) return 'Wrong email or password.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) {
      // Storage can be unavailable (e.g. some embedded browsers): just start signed out.
      AsyncStorage.getItem(DEMO_KEY)
        .catch(() => null)
        .then((v) => {
          setEmail(v);
          setReady(true);
        });
      return;
    }
    supabase!.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setReady(true);
    });
    const { data } = supabase!.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      ready,
      email,
      async sendCode(address) {
        if (isDemoMode) return;
        const { error } = await supabase!.auth.signInWithOtp({
          email: address,
          // Never create new accounts: only people already on the member list can sign in.
          options: { shouldCreateUser: false },
        });
        if (error) throw new Error(friendly(error.message));
      },
      async verifyCode(address, code) {
        if (isDemoMode) {
          if (code !== DEMO_CODE) throw new Error(`In demo mode the code is ${DEMO_CODE}.`);
          await AsyncStorage.setItem(DEMO_KEY, address).catch(() => {});
          setEmail(address);
          return;
        }
        const { error } = await supabase!.auth.verifyOtp({
          email: address,
          token: code,
          type: 'email',
        });
        if (error) throw new Error(friendly(error.message));
      },
      async signInWithPassword(address, password) {
        if (isDemoMode) throw new Error('Password sign-in needs the online setup (see SETUP.md).');
        const { error } = await supabase!.auth.signInWithPassword({ email: address, password });
        if (error) throw new Error(friendly(error.message));
      },
      async signOut() {
        if (isDemoMode) {
          await AsyncStorage.removeItem(DEMO_KEY).catch(() => {});
          setEmail(null);
          return;
        }
        await supabase!.auth.signOut();
      },
    }),
    [ready, email],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
