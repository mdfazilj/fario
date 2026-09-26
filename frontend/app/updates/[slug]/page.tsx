import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import Sidenote from '@/components/ui/Sidenote';

export const revalidate = 60;

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      category: true,
    },
  });

  if (!post) {
    notFound();
  }

  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Draft';

  return (
    <article className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-3 text-xs font-medium text-[var(--slate)]">
        <Link href="/updates" className="hover:text-[var(--lagoon)] transition-colors">
          ← Back to Updates
        </Link>
        <span>/</span>
        <span>{post.category?.name || 'General'}</span>
      </div>

      {/* Article Header */}
      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-3 text-xs text-[var(--slate)]">
          <span className="w-2 h-2 rounded-full bg-[var(--lagoon)]" />
          <span className="font-semibold text-[var(--ink)]">{post.category?.name || 'General'}</span>
          <span>•</span>
          <span>{publishedDate}</span>
          <span>•</span>
          <span>{post.readingMinutes} min read</span>
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-5xl text-[var(--ink)] leading-tight">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-lg text-[var(--slate)] leading-relaxed">
            {post.excerpt}
          </p>
        )}
      </header>

      {/* Featured Cover Image if any */}
      {post.thumbnailUrl && (
        <div className="w-full max-h-[460px] overflow-hidden rounded-panel border border-[var(--hairline)] shadow-shelf">
          <img
            src={post.thumbnailUrl}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Main Content Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
        <div className="lg:col-span-8 prose prose-slate max-w-none text-[var(--ink)] leading-relaxed space-y-6">
          <div
            dangerouslySetInnerHTML={{ __html: post.contentHtml || post.contentJson || '<p>No content written yet.</p>' }}
          />
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--slate)]">
              Article Metadata
            </h4>
            <dl className="space-y-3 text-xs text-[var(--slate)]">
              <div>
                <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px]">Published</dt>
                <dd className="mt-0.5">{publishedDate}</dd>
              </div>
              <div>
                <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px]">Reading Time</dt>
                <dd className="mt-0.5">{post.readingMinutes} minutes</dd>
              </div>
              {post.category && (
                <div>
                  <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px]">Topic</dt>
                  <dd className="mt-0.5">{post.category.name}</dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </article>
  );
}
