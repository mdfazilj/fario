import { prisma } from '@/lib/db';

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const settings = await prisma.siteSettings.findFirst();

  return (
    <div className="max-w-xl space-y-6">
      <div className="border-b border-[var(--hairline)] pb-4">
        <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
          Site Settings
        </h1>
        <p className="text-xs text-[var(--slate)]">Update website title, tagline, description, and timezone defaults.</p>
      </div>

      <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Site Name (Editable)
          </label>
          <input
            type="text"
            defaultValue={settings?.siteName || 'Fairo'}
            className="w-full px-3 py-2 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-bold"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Tagline
          </label>
          <input
            type="text"
            defaultValue={settings?.tagline || 'Notes on making things, and the things I make.'}
            className="w-full px-3 py-2 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Timezone
          </label>
          <input
            type="text"
            defaultValue={settings?.timezone || 'UTC'}
            className="w-full px-3 py-2 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono"
          />
        </div>

        <button className="px-5 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95">
          Save Site Settings
        </button>
      </div>
    </div>
  );
}
