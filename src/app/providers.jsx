import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';
import { AppDataProvider } from '@/app/data-provider';
import { ensureUserProfile, observeAuth, signInUser, signOutUser } from '@/services/firebase/auth';
import { firebaseConfigError, isFirebaseConfigured } from '@/services/firebase/client';

const ThemeContext = createContext(null);
const ToastContext = createContext(null);
const AuthContext = createContext(null);

const THEME_KEY = 'msms-theme';

const toastIcons = {
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info,
};

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const stored = window.localStorage.getItem(THEME_KEY);

    if (stored) return stored;

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description, tone = 'info' }) => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((current) => [...current, { id, title, description, tone }]);

      window.setTimeout(() => removeToast(id), 3500);
    },
    [removeToast],
  );

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[70] flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const Icon = toastIcons[toast.tone] || toastIcons.info;
          return (
            <div
              key={toast.id}
              className="pointer-events-auto animate-fade-up rounded-3xl border border-white/10 bg-ink-900/95 px-4 py-4 text-white shadow-soft backdrop-blur"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-2xl bg-white/10 p-2">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-1 text-sm text-white/70">{toast.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      setAuthError(firebaseConfigError);
      return undefined;
    }

    const unsubscribe = observeAuth(async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null);
          setAuthLoading(false);
          return;
        }

        const profile = await ensureUserProfile(firebaseUser);
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: profile?.name || firebaseUser.displayName || 'Shop User',
          role: profile?.role || 'Staff',
          phone: profile?.phone || '',
          status: profile?.status || 'Active',
          profileId: profile?.id || firebaseUser.uid,
        });
        setAuthError(null);
      } catch (error) {
        setAuthError(error.message || 'Unable to load user profile.');
      } finally {
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async ({ email, password, remember }) => {
    setAuthError(null);
    const firebaseUser = await signInUser(email, password, remember);
    const profile = await ensureUserProfile(firebaseUser);
    setUser({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: profile?.name || firebaseUser.displayName || 'Shop User',
      role: profile?.role || 'Staff',
      phone: profile?.phone || '',
      status: profile?.status || 'Active',
      profileId: profile?.id || firebaseUser.uid,
    });
    return firebaseUser;
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      authError,
      login,
      logout,
      firebaseConfigured: isFirebaseConfigured,
      firebaseConfigError,
    }),
    [authError, authLoading, login, logout, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <AppDataProvider>{children}</AppDataProvider>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }

  return context;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
