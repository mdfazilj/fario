import { prisma } from '@/lib/db';

export const revalidate = 0;

export default async function AdminCommentsPage() {
  const comments = await prisma.comment.findMany({
    include: { post: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--hairline)] pb-4">
        <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
          Comment Moderation
        </h1>
        <p className="text-xs text-[var(--slate)]">Approve, reject, or mark submitted reader comments as spam.</p>
      </div>

      <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel overflow-hidden shadow-shelf">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--daylight)] border-b border-[var(--hairline)] font-bold uppercase tracking-wider text-[var(--slate)]">
            <tr>
              <th className="p-4">Author & Email</th>
              <th className="p-4">Comment</th>
              <th className="p-4">Post</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--hairline)]">
            {comments.map((c) => (
              <tr key={c.id}>
                <td className="p-4 font-bold text-[var(--ink)]">
                  {c.authorName}
                  <div className="text-[10px] text-[var(--slate)] font-normal">{c.authorEmail}</div>
                </td>
                <td className="p-4 text-[var(--ink)] max-w-xs">{c.content}</td>
                <td className="p-4 text-[var(--slate)] font-semibold">{c.post.title}</td>
                <td className="p-4">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-pill uppercase bg-amber-100 text-[var(--warning)]">
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
