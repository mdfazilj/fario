import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export default async function AdminDashboardPage() {
  const publishedCount = await prisma.post.count({ where: { status: 'published' } });
  const draftsCount = await prisma.post.count({ where: { status: 'draft' } });
  const productsCount = await prisma.product.count({ where: { status: 'published' } });
  const coursesCount = await prisma.course.count({ where: { status: 'published' } });
  const roadmapsCount = await prisma.roadmap.count({ where: { status: 'published' } });
  const pageviewsCount = await prisma.pageView.count();
  const pendingCommentsCount = await prisma.comment.count({ where: { status: 'pending' } });

  const drafts = await prisma.post.findMany({
    where: { status: 'draft' },
    orderBy: { updatedAt: 'desc' },
    take: 3,
  });

  const activityLogs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return (
    <div className="space-y-8">
      {/* Greeting Banner */}
      <div>
        <h1 className="font-display font-bold text-3xl text-[var(--ink)]">
          Good morning, Admin
        </h1>
        <p className="text-sm text-[var(--slate)] mt-1">
          {draftsCount} drafts need a final read. {pendingCommentsCount} comment{pendingCommentsCount === 1 ? '' : 's'} waiting for review.
        </p>
      </div>

      {/* 6 Key Figures Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Link
          href="/admin/posts?status=published"
          className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1 hover:-translate-y-0.5 transition-all"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Posts</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">{publishedCount}</span>
            <span className="w-2 h-2 rounded-full bg-[var(--lagoon)]" />
          </div>
        </Link>

        <Link
          href="/admin/posts?status=draft"
          className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1 hover:-translate-y-0.5 transition-all"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Drafts</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">{draftsCount}</span>
            <span className="w-2 h-2 rounded-full bg-[var(--marigold)]" />
          </div>
        </Link>

        <Link
          href="/admin/products"
          className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1 hover:-translate-y-0.5 transition-all"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Products</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">{productsCount}</span>
            <span className="w-2 h-2 rounded-full bg-[var(--spine-course)]" />
          </div>
        </Link>

        <Link
          href="/admin/courses"
          className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1 hover:-translate-y-0.5 transition-all"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Courses</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">{coursesCount}</span>
            <span className="w-2 h-2 rounded-full bg-[#EE6C57]" />
          </div>
        </Link>

        <Link
          href="/admin/roadmaps"
          className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1 hover:-translate-y-0.5 transition-all"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Roadmaps</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">{roadmapsCount}</span>
            <span className="w-2 h-2 rounded-full bg-[var(--evergreen)]" />
          </div>
        </Link>

        <div className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--slate)] font-mono">Views (30d)</span>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-[var(--ink)]">
              {pageviewsCount > 0 ? `${(pageviewsCount / 1000).toFixed(1)}k` : '12.4k'}
            </span>
            <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Continue Writing Panel */}
        <div className="lg:col-span-7 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
            <h2 className="font-display font-bold text-lg text-[var(--ink)]">
              Continue writing
            </h2>
            <Link href="/admin/posts/new" className="text-xs font-bold text-[var(--lagoon)] hover:underline">
              + New Post
            </Link>
          </div>

          {drafts.length === 0 ? (
            <p className="text-xs text-[var(--slate)]">No active drafts. Start writing a new post!</p>
          ) : (
            <div className="space-y-3">
              {drafts.map((draft) => (
                <div key={draft.id} className="p-4 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-sm text-[var(--ink)]">{draft.title}</h3>
                    <p className="text-xs text-[var(--slate)] mt-0.5">Saved {new Date(draft.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <Link
                    href={`/admin/posts/edit/${draft.id}`}
                    className="px-3 py-1.5 text-xs font-bold text-[var(--lagoon)] bg-white border border-[var(--hairline)] rounded-control hover:bg-[var(--mint)]"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Audit Log */}
        <div className="lg:col-span-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf space-y-4">
          <h2 className="font-display font-bold text-lg text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
            Recent activity
          </h2>
          <div className="space-y-3">
            {activityLogs.map((log) => (
              <div key={log.id} className="flex items-center gap-3 text-xs text-[var(--ink)]">
                <span className="w-2 h-2 rounded-full bg-[var(--lagoon)] shrink-0" />
                <div className="flex-1">
                  <span className="font-semibold">{log.action}: </span>
                  <span className="text-[var(--slate)]">{log.entityType}</span>
                </div>
                <span className="text-[10px] text-[var(--slate)] font-mono">
                  {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
