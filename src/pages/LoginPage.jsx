import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import Button from '@/components/ui/Button';
import FormField from '@/components/forms/FormField';
import { useAuth, useToast } from '@/app/providers';

export default function LoginPage() {
  const {
    isAuthenticated,
    login,
    authLoading,
    firebaseConfigured,
    firebaseConfigError,
  } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: 'admin@mobileshop.local',
    password: 'password123',
    remember: true,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = useMemo(() => location.state?.from?.pathname || '/dashboard', [location]);

  if (authLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) nextErrors.email = 'Email or username is required.';
    if (!form.password.trim()) nextErrors.password = 'Password is required.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      await login({
        email: form.email,
        password: form.password,
        remember: form.remember,
      });
      pushToast({
        title: 'Welcome back',
        description: 'Your Firebase dashboard session is ready.',
        tone: 'success',
      });
      navigate(redirectPath, { replace: true });
    } catch (error) {
      pushToast({
        title: 'Login failed',
        description: error.message || 'Please check your Firebase Auth credentials.',
        tone: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 p-4 text-white sm:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 shadow-soft backdrop-blur md:grid-cols-[1.02fr_1fr]">
        <div className="flex flex-col justify-between bg-white px-6 py-8 text-ink-900 sm:px-10 lg:px-14">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full bg-brand-500/10 px-4 py-2 text-sm font-semibold text-brand-700">
              <Smartphone className="h-4 w-4" />
              Mobile Shop Management System
            </div>

            <div className="mt-8 max-w-lg">
              <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Professional retail control for phones, accessories, and service operations.
              </h1>
              <p className="mt-4 text-base leading-7 text-ink-600">
                Sign in to manage stock, track repairs, handle recharge services, monitor profit,
                and keep your shop running from one modern dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-10 max-w-lg space-y-5">
              <FormField label="Email or username" error={errors.email}>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    className="input-base pl-10"
                    placeholder="admin@mobileshop.local"
                  />
                </div>
              </FormField>

              <FormField label="Password" error={errors.password}>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, password: event.target.value }))
                    }
                    className="input-base pl-10"
                    placeholder="Enter your password"
                  />
                </div>
              </FormField>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-3 text-sm text-ink-600">
                  <input
                    type="checkbox"
                    checked={form.remember}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, remember: event.target.checked }))
                    }
                    className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
                  />
                  Remember me
                </label>

                <Link to="/login" className="text-sm font-semibold text-brand-700 transition hover:text-brand-800">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="secondary"
                loading={submitting}
                disabled={!firebaseConfigured}
                className="w-full"
              >
                Login to Dashboard
              </Button>

              <div className="rounded-3xl bg-ink-50 p-4 text-sm text-ink-600">
                {firebaseConfigured ? (
                  <>
                    Firebase sign-in:
                    <span className="ml-2 font-semibold text-ink-900">
                      Create an Auth user in Firebase, then sign in here.
                    </span>
                  </>
                ) : (
                  <>
                    Firebase setup required:
                    <span className="ml-2 font-semibold text-ink-900">{firebaseConfigError}</span>
                  </>
                )}
              </div>
            </form>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Secure Access', note: 'Role-based staff controls' },
              { icon: Sparkles, title: 'Realtime Insights', note: 'Track sales and repair flow' },
              { icon: Smartphone, title: 'Retail Focus', note: 'Built for mobile businesses' },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-ink-200/70 p-4">
                <item.icon className="h-5 w-5 text-brand-600" />
                <p className="mt-3 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-ink-600">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="relative hidden overflow-hidden bg-cover bg-center md:block"
          style={{ backgroundImage: "url('/mobile-shop-scene.svg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-ink-950/30 via-ink-900/10 to-brand-900/30" />
          <div className="absolute left-10 top-10 max-w-sm rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-soft backdrop-blur-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-100">Store Snapshot</p>
            <h2 className="mt-3 text-3xl font-semibold">All key shop operations in one control room.</h2>
            <p className="mt-4 text-sm leading-7 text-white/80">
              Monitor inventory, point-of-sale, recharge services, repairs, supplier records, and
              team activity with a dashboard designed for electronics retail.
            </p>
          </div>

          <div className="absolute bottom-10 left-10 right-10 grid gap-4 lg:grid-cols-3">
            {[
              { label: 'Today Sales', value: 'PKR 248.5k' },
              { label: 'Repair Queue', value: '14 Active Jobs' },
              { label: 'Recharge Margin', value: 'PKR 68.4k' },
            ].map((item) => (
              <div key={item.label} className="rounded-[28px] border border-white/10 bg-ink-950/35 p-5 backdrop-blur-xl">
                <p className="text-sm text-white/70">{item.label}</p>
                <p className="mt-3 text-2xl font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
