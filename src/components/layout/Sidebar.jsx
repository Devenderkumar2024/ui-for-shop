import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Smartphone } from 'lucide-react';
import { sidebarItems } from '@/data/navigation';
import { cn } from '@/lib/utils';

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-ink-950/60 backdrop-blur-sm transition lg:hidden',
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'sidebar-surface fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/10 text-white transition-all duration-300 lg:translate-x-0',
          collapsed ? 'w-[92px]' : 'w-[280px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-white/10 text-brand-200 backdrop-blur">
              <Smartphone className="h-6 w-6" />
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate font-heading text-base font-semibold text-white">Mobile Shop</p>
                <p className="truncate text-sm text-white/75">Management System</p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="hidden rounded-2xl bg-white/10 p-2 text-white/80 transition hover:bg-white/15 lg:inline-flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="scrollbar-hidden flex-1 overflow-y-auto px-4 pb-6">
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;

              if (item.path === '/logout') {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={onLogout}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                      collapsed ? 'justify-center px-2' : '',
                      item.danger
                        ? 'text-red-200 hover:bg-red-500/10 hover:text-red-100'
                        : 'text-white/80 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!collapsed ? <span>{item.label}</span> : null}
                  </button>
                );
              }

              return (
                <NavLink
                  key={item.label}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                      collapsed ? 'justify-center px-2' : '',
                      isActive
                        ? 'border border-white/10 bg-white/20 text-white shadow-[0_18px_40px_-26px_rgba(16,181,140,0.55)]'
                        : 'text-white/80 hover:bg-white/10 hover:text-white',
                    )
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed ? <span>{item.label}</span> : null}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="mx-4 mb-5 rounded-3xl border border-white/10 bg-white/10 p-4 text-sm text-white/80 backdrop-blur">
          {!collapsed ? (
            <>
              <p className="font-semibold text-white">Retail Pulse</p>
              <p className="mt-1">Daily target progress is currently tracking above average.</p>
            </>
          ) : (
            <div className="mx-auto h-2 w-2 rounded-full bg-brand-300" />
          )}
        </div>
      </aside>
    </>
  );
}
