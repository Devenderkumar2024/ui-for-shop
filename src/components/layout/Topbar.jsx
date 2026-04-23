import { useState } from 'react';
import { Bell, ChevronDown, Menu, Search, Sparkles } from 'lucide-react';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { notifications } from '@/data/mockData';
import { useAuth } from '@/app/providers';

export default function Topbar({ onOpenMobileSidebar }) {
  const { user, logout } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-[var(--bg)]/80 px-4 py-4 backdrop-blur-xl dark:border-ink-800 sm:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-ink-200/70 bg-white/80 text-ink-800 dark:border-ink-700 dark:bg-ink-900/70 dark:text-ink-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-3xl border border-ink-200/70 bg-white/80 px-4 py-3 shadow-sm dark:border-ink-700 dark:bg-ink-900/70 xl:min-w-[340px]">
            <Search className="h-4 w-4 text-ink-400" />
            <input
              type="text"
              placeholder="Search products, invoices, repair jobs..."
              className="w-full bg-transparent text-sm text-ink-800 placeholder:text-ink-400 dark:text-ink-100"
            />
            <div className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-700 dark:text-brand-200">
              Ctrl K
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="hidden rounded-2xl bg-gradient-to-r from-brand-500/15 to-accent-500/15 px-4 py-2 text-sm font-medium text-ink-700 dark:text-ink-100 md:flex">
              <Sparkles className="mr-2 h-4 w-4 text-brand-500" />
              Store health score: 92%
            </div>
            <ThemeToggle />

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((current) => !current)}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-ink-200/70 bg-white/80 text-ink-800 transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900/70 dark:text-ink-100 dark:hover:bg-ink-800"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-brand-500" />
              </button>

              {notificationsOpen ? (
                <div className="absolute right-0 mt-3 w-[320px] rounded-3xl border border-ink-200/70 bg-white/95 p-3 shadow-soft dark:border-ink-700 dark:bg-ink-900/95">
                  <div className="mb-2 px-2">
                    <p className="font-semibold text-ink-900 dark:text-white">Notifications</p>
                    <p className="text-sm text-[var(--text-soft)]">Operational updates from today</p>
                  </div>
                  <div className="space-y-2">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl px-3 py-3 transition hover:bg-ink-50 dark:hover:bg-ink-800/80"
                      >
                        <p className="text-sm font-semibold text-ink-900 dark:text-white">{item.title}</p>
                        <p className="mt-1 text-sm text-[var(--text-soft)]">{item.detail}</p>
                        <p className="mt-2 text-xs text-[var(--text-soft)]">{item.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((current) => !current)}
              className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white/80 px-3 py-2.5 shadow-sm transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900/70 dark:hover:bg-ink-800"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
                {user?.name?.[0] || 'H'}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-ink-900 dark:text-white">{user?.name}</p>
                <p className="text-xs text-[var(--text-soft)]">{user?.role}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-[var(--text-soft)]" />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-3 w-56 rounded-3xl border border-ink-200/70 bg-white/95 p-2 shadow-soft dark:border-ink-700 dark:bg-ink-900/95">
                <button
                  type="button"
                  className="w-full rounded-2xl px-3 py-2 text-left text-sm text-ink-700 transition hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-ink-800"
                >
                  View profile
                </button>
                <button
                  type="button"
                  className="w-full rounded-2xl px-3 py-2 text-left text-sm text-ink-700 transition hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-ink-800"
                >
                  Account settings
                </button>
                <button
                  type="button"
                  className="w-full rounded-2xl px-3 py-2 text-left text-sm text-red-500 transition hover:bg-red-500/10"
                  onClick={() => void logout()}
                >
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
