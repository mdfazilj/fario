import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="max-w-reading mx-auto px-4 py-12 space-y-8">
      <header className="space-y-3 border-b border-[var(--hairline)] pb-6">
        <h1 className="font-display font-bold text-4xl text-[var(--ink)]">
          About Fairo
        </h1>
        <p className="text-base text-[var(--slate)] font-medium">
          A personal site with two rooms: a quiet blog for reading and a catalogue of digital products.
        </p>
      </header>

      <div className="prose-reading space-y-6">
        <p>
          Fairo is designed around the idea of calm daylight. It rejects busy popups, aggressive countdown timers, and noisy dark-pattern design in favor of readable typography and tactile color spines.
        </p>
        <h2>The Design Philosophy</h2>
        <p>
          Every product category owns a specific color spine. When you browse the shelf, you can identify eBooks, Notion templates, video courses, and datasets at a glance.
        </p>
        <p>
          The Journal is built for uninterrupted long-form reading with generous 19px serif text and margin notes that stay out of your way until you want them.
        </p>
        <div className="p-6 bg-[var(--mint)] border border-[var(--hairline)] rounded-panel space-y-2">
          <h3 className="font-display font-bold text-lg text-[var(--lagoon)]">
            Built to standard v2.0
          </h3>
          <p className="text-sm text-[var(--ink)]">
            This site runs on Next.js 14, Tailwind CSS design tokens, TipTap rich editor, and a protected FastAPI/Next API administration back-office.
          </p>
        </div>
      </div>

      <div className="pt-6 border-t border-[var(--hairline)] flex items-center gap-4">
        <Link href="/journal" className="text-sm font-bold text-[var(--lagoon)] hover:underline">
          Read essays →
        </Link>
        <Link href="/contact" className="text-sm font-bold text-[var(--slate)] hover:underline">
          Get in touch →
        </Link>
      </div>
    </div>
  );
}
