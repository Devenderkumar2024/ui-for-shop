import { cn } from '@/lib/utils';

export default function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="scrollbar-hidden flex gap-2 overflow-x-auto pb-1">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={cn(
            'whitespace-nowrap rounded-2xl px-4 py-2 text-sm font-medium transition',
            activeTab === tab
              ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
              : 'surface-muted text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800',
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
