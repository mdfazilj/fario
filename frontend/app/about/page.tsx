import Link from 'next/link';
import MaskedHeading from '@/components/motion/MaskedHeading';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-4 border-b border-[var(--hairline)] pb-8 text-center flex flex-col items-center">
        <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          Origin & Principles
        </span>
        <MaskedHeading
          lines={['About Fairo']}
          as="h1"
          className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight text-center"
        />
        <p className="text-lg text-[var(--slate)] font-normal leading-relaxed max-w-2xl text-center">
          A personal site with two rooms: a quiet journal for calm reading and a tactile catalogue of digital products.
        </p>
      </header>

      <div className="prose-reading space-y-6 w-full">
        <p>
          Fairo is designed around the idea of calm daylight. It rejects busy popups, aggressive countdown timers, and noisy dark-pattern design in favor of readable typography and tactile color spines.
        </p>

        <h2>The Design Philosophy</h2>
        <p>
          Every product category owns a specific color spine. When you browse the shelf, you can identify eBooks, Notion templates, courses, and datasets at a glance.
        </p>
        <p>
          The Journal is built for uninterrupted long-form reading with generous 19px serif text and margin notes that stay out of your way until you want them.
        </p>

        <div className="p-6 sm:p-7 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-panel space-y-2 shadow-subtle">
          <h3 className="font-display font-bold text-lg text-[var(--evergreen)] mt-0 mb-1">
            Crafted to the Highest Standards
          </h3>
          <p className="text-sm text-[var(--ink)] leading-relaxed m-0">
            This site runs on Next.js 14, Tailwind CSS design tokens, TipTap rich text editing, and a protected Prisma SQLite administration back-office with zero external dependencies.
          </p>
        </div>
      </div>

      <div className="pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/updates"
          className="btn-outline-hover-green text-xs font-semibold"
        >
          <span>Read essays</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/courses"
          className="btn-outline-hover-green text-xs font-semibold"
        >
          <span>Explore Courses</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/contact"
          className="btn-outline-hover-green text-xs font-semibold"
        >
          <span>Get in touch</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
