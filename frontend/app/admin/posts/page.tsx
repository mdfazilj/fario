import Link from 'next/link';
import { prisma } from '@/lib/db';

export const revalidate = 0;

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    include: { category: true, author: true },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
            Advanced Posts Management
          </h1>
          <p className="text-xs text-[var(--slate)]">
            Create, edit, draft, preview, schedule, and configure SEO for your articles.
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="px-4 py-2.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
        >
          + Create New Post
        </Link>
      </div>

      <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel overflow-hidden shadow-shelf">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--daylight)] border-b border-[var(--hairline)] font-bold uppercase tracking-wider text-[var(--slate)]">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Reading Time</th>
              <th className="p-4">Status</th>
              <th className="p-4">Views</th>
              <th className="p-4">Updated</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--hairline)]">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-black/5 transition-colors">
                <td className="p-4 font-semibold text-[var(--ink)] align-middle">
                  <div className="text-sm font-bold max-w-sm">{post.title}</div>
                </td>
                <td className="p-4 text-[var(--slate)] align-middle whitespace-nowrap">
                  <span className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--daylight)] border border-[var(--hairline)] rounded-control">
                    {post.category?.name || 'Uncategorised'}
                  </span>
                </td>
                <td className="p-4 text-[var(--slate)] font-mono align-middle whitespace-nowrap">
                  {post.readingMinutes || 3} min
                </td>
                <td className="p-4 align-middle whitespace-nowrap">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-pill uppercase tracking-wider ${post.status === 'published'
                        ? 'bg-[var(--mint)] text-[var(--success)]'
                        : post.status === 'scheduled'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-[var(--warning)]'
                      }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="p-4 text-[var(--slate)] font-mono align-middle whitespace-nowrap">
                  {post.views}
                </td>
                <td className="p-4 text-[var(--slate)] align-middle whitespace-nowrap">
                  {new Date(post.updatedAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="p-4 text-right align-middle whitespace-nowrap">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/updates/${post.slug}`}
                      target="_blank"
                      className="text-xs font-semibold text-[var(--slate)] hover:text-[var(--ink)] transition-colors whitespace-nowrap"
                    >
                      Preview ↗
                    </Link>
                    <Link
                      href={`/admin/posts/edit/${post.id}`}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity whitespace-nowrap"
                    >
                      Edit
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
