import { useEffect, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import FormField from '@/components/forms/FormField';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useAppData } from '@/app/data-provider';
import { useTheme, useToast } from '@/app/providers';
import { settingsDefaults } from '@/data/mockData';

export default function SettingsPage() {
  const { theme, setTheme: setThemeMode } = useTheme();
  const { pushToast } = useToast();
  const { settings: persistedSettings, saveSettings: persistSettings, uploadLogo } = useAppData();
  const [settings, setSettings] = useState({
    ...settingsDefaults,
    logoName: 'shop-logo.png',
    logoUrl: '',
    compactSidebar: false,
  });
  const [selectedLogoFile, setSelectedLogoFile] = useState(null);

  useEffect(() => {
    if (!persistedSettings) return;

    setSettings((current) => ({
      ...current,
      ...persistedSettings,
      logoName: persistedSettings.logoName || current.logoName,
      logoUrl: persistedSettings.logoUrl || '',
      compactSidebar: Boolean(persistedSettings.compactSidebar),
    }));
  }, [persistedSettings]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      let logoUrl = settings.logoUrl || '';

      if (selectedLogoFile) {
        logoUrl = await uploadLogo(selectedLogoFile);
      }

      await persistSettings({
        ...settings,
        logoUrl,
        logoName: selectedLogoFile?.name || settings.logoName,
        theme,
      });

      setSelectedLogoFile(null);
      pushToast({
        title: 'Settings saved',
        description: 'Your Firebase settings document has been updated.',
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save settings.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure shop identity, financial defaults, theme preferences, and admin profile information."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <div>
              <h2 className="section-title">Shop Profile</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Basic shop information used across invoices and reporting</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Shop name">
                <input
                  className="input-base"
                  value={settings.shopName}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, shopName: event.target.value }))
                  }
                />
              </FormField>
              <FormField label="Currency">
                <select
                  className="input-base"
                  value={settings.currency}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, currency: event.target.value }))
                  }
                >
                  <option>PKR</option>
                  <option>USD</option>
                  <option>AED</option>
                </select>
              </FormField>
              <FormField label="Tax %">
                <input
                  type="number"
                  className="input-base"
                  value={settings.taxRate}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, taxRate: event.target.value }))
                  }
                />
              </FormField>
              <FormField label="Logo upload">
                <label className="flex h-11 items-center justify-between rounded-2xl border border-dashed border-ink-300 px-4 text-sm text-[var(--text-soft)] dark:border-ink-700">
                  <span className="truncate">{settings.logoName}</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-brand-700 dark:text-brand-200">
                    <UploadCloud className="h-4 w-4" />
                    Upload
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(event) =>
                      {
                        const nextFile = event.target.files?.[0] || null;
                        setSelectedLogoFile(nextFile);
                        setSettings((current) => ({
                          ...current,
                          logoName: nextFile?.name || current.logoName,
                        }));
                      }
                    }
                  />
                </label>
              </FormField>
            </div>
          </Card>

          <Card className="space-y-5">
            <div>
              <h2 className="section-title">Profile Settings</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Administrator profile shown in the top navigation</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Profile name">
                <input
                  className="input-base"
                  value={settings.profileName}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, profileName: event.target.value }))
                  }
                />
              </FormField>
              <FormField label="Profile email">
                <input
                  className="input-base"
                  value={settings.profileEmail}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, profileEmail: event.target.value }))
                  }
                />
              </FormField>
            </div>
            <FormField label="Receipt footer">
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-ink-200/70 bg-white/80 px-4 py-3 text-sm dark:border-ink-700 dark:bg-ink-900/70"
                value={settings.receiptFooter}
                onChange={(event) =>
                  setSettings((current) => ({ ...current, receiptFooter: event.target.value }))
                }
              />
            </FormField>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-5">
            <div>
              <h2 className="section-title">Theme Settings</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Switch presentation preferences for the admin interface</p>
            </div>

            <div className="flex items-center justify-between rounded-3xl surface-muted px-4 py-4">
              <div>
                <p className="font-semibold text-ink-900 dark:text-white">Dark / light mode</p>
                <p className="mt-1 text-sm text-[var(--text-soft)]">Current theme: {theme}</p>
              </div>
              <ThemeToggle />
            </div>

            <FormField label="Default theme">
              <select
                className="input-base"
                value={theme}
                onChange={(event) => setThemeMode(event.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </FormField>

            <label className="flex items-center justify-between rounded-3xl border border-ink-200/70 px-4 py-4 dark:border-ink-800">
              <div>
                <p className="font-semibold text-ink-900 dark:text-white">Compact sidebar</p>
                <p className="mt-1 text-sm text-[var(--text-soft)]">Keep navigation condensed by default</p>
              </div>
              <input
                type="checkbox"
                checked={settings.compactSidebar}
                onChange={(event) =>
                  setSettings((current) => ({ ...current, compactSidebar: event.target.checked }))
                }
                className="h-5 w-5 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
              />
            </label>
          </Card>

          <Card className="space-y-5">
            <div>
              <h2 className="section-title">Preview</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Quick summary of the current configuration</p>
            </div>

            <div className="rounded-[28px] bg-gradient-to-br from-brand-500/15 via-white to-accent-500/15 p-6 dark:from-brand-500/10 dark:via-ink-900 dark:to-accent-500/10">
              <p className="text-sm text-[var(--text-soft)]">Shop</p>
              <h3 className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{settings.shopName}</h3>
              <p className="mt-3 text-sm text-[var(--text-soft)]">Currency: {settings.currency}</p>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Tax: {settings.taxRate}%</p>
              <p className="mt-6 text-sm text-[var(--text-soft)]">Receipt footer</p>
              <p className="mt-2 text-sm text-ink-700 dark:text-ink-200">{settings.receiptFooter}</p>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              Save Settings
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
}
