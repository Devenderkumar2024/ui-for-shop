import { MoonStar, SunMedium } from 'lucide-react';
import { useTheme } from '@/app/providers';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-ink-200/70 bg-white/80 text-ink-800 transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900/70 dark:text-ink-100 dark:hover:bg-ink-800"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <SunMedium className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
    </button>
  );
}
