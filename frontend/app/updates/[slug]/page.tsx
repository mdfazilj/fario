import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import ReadingProgress from '@/components/motion/ReadingProgress';
import { Clock, ArrowLeft } from 'lucide-react';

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
    <>
      <ReadingProgress />

      <article className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
        {/* Top Header Breadcrumb */}
        <div className="flex items-center gap-3 text-xs font-semibold text-[var(--slate)]">
          <Link
            href="/updates"
            className="hover:text-[var(--evergreen)] transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--ink)] font-bold">{post.category?.name || 'General'}</span>
        </div>

        {/* Article Header */}
        <header className="space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--slate)] font-mono">
            <span className="font-semibold text-[var(--evergreen)] uppercase tracking-wider text-[11px]">
              {post.category?.name || 'General'}
            </span>
            <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
            <span>{publishedDate}</span>
            <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--slate)]" />
              {post.readingMinutes} min read
            </span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-5xl text-[var(--ink)] leading-[1.18] tracking-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg sm:text-xl text-[var(--slate)] leading-relaxed font-normal">
              {post.excerpt}
            </p>
          )}
        </header>

        {/* Featured Cover Image if any */}
        {post.thumbnailUrl && (
          <div className="w-full max-h-[480px] overflow-hidden rounded-panel border border-[var(--hairline)] shadow-subtle">
            <img
              src={post.thumbnailUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Main Content Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
          <div className="lg:col-span-8 prose-reading">
            <div
              dangerouslySetInnerHTML={{
                __html: post.contentHtml || post.contentJson || '<p>No content written yet.</p>',
              }}
            />
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 space-y-4 sticky top-24 shadow-subtle">
              <h4 className="font-mono font-semibold text-[11px] uppercase tracking-wider text-[var(--slate)] border-b border-[var(--hairline)] pb-3">
                Article Information
              </h4>
              <dl className="space-y-4 text-xs">
                <div>
                  <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px] font-mono">
                    Published Date
                  </dt>
                  <dd className="mt-1 text-[var(--slate)] font-medium">{publishedDate}</dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px] font-mono">
                    Estimated Reading Time
                  </dt>
                  <dd className="mt-1 text-[var(--slate)] font-medium">
                    {post.readingMinutes} minutes (comfortable pace)
                  </dd>
                </div>
                {post.category && (
                  <div>
                    <dt className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px] font-mono">
                      Subject
                    </dt>
                    <dd className="mt-1 text-[var(--evergreen)] font-semibold">
                      {post.category.name}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
