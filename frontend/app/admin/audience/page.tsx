import { prisma } from '@/lib/db';
import { Download } from 'lucide-react';

export const revalidate = 0;

export default async function AdminAudiencePage() {
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const waitlistEntries = await prisma.waitlistEntry.findMany({
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
            Audience & Inquiries
          </h1>
          <p className="text-xs text-[var(--slate)]">Manage subscribers, product waitlists, and contact messages with CSV exports.</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/api/admin/audience/export?type=subscribers"
            className="px-4 py-2 text-xs font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:bg-black/5 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export Subscribers (CSV)
          </a>
          <a
            href="/api/admin/audience/export?type=waitlist"
            className="px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export Waitlists (CSV)
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Newsletter Subscribers Table */}
        <div className="lg:col-span-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf space-y-4">
          <h2 className="font-display font-bold text-lg text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {subscribers.map((s) => (
              <div key={s.id} className="p-3 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control flex justify-between text-xs">
                <span className="font-bold text-[var(--ink)]">{s.email}</span>
                <span className="text-[var(--slate)]">{new Date(s.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Product Waitlists Table */}
        <div className="lg:col-span-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf space-y-4">
          <h2 className="font-display font-bold text-lg text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
            Product Waitlists ({waitlistEntries.length})
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {waitlistEntries.map((w) => (
              <div key={w.id} className="p-3 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-[var(--ink)]">{w.email}</div>
                  <div className="text-[10px] text-[var(--lagoon)] font-semibold">{w.product.title}</div>
                </div>
                <span className="text-[var(--slate)]">{new Date(w.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Messages Table */}
      <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf space-y-4">
        <h2 className="font-display font-bold text-lg text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
          Contact Form Messages ({messages.length})
        </h2>
        {messages.length === 0 ? (
          <p className="text-xs text-[var(--slate)]">No contact messages received yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="p-4 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--ink)]">{m.name} &lt;{m.email}&gt;</span>
                  <span className="text-[var(--slate)]">{new Date(m.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-[var(--ink)]">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
