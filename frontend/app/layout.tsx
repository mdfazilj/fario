import type { Metadata } from 'next';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import MotionProvider from '@/components/motion/MotionProvider';
import CustomCursor from '@/components/motion/CustomCursor';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Fairo | Editorial Studio & Curated Digital Library',
  description: 'Notes on making things, and the things I make. A calm journal, learning hub, and tactile product shelf.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/fairo-icon-hd.png', type: 'image/png' },
    ],
    apple: [
      { url: '/fairo-icon-hd.png', type: 'image/png' },
    ],
    shortcut: ['/fairo-icon-hd.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen w-full flex flex-col bg-[var(--daylight)] text-[var(--ink)] antialiased selection:bg-[var(--citron)] selection:text-[var(--ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:p-4 focus:bg-white focus:text-[var(--evergreen)] focus:z-50 focus:rounded-md focus:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--evergreen)]"
        >
          Skip to content
        </a>
        <MotionProvider>
          <CustomCursor />
          <Header />
          <main id="main-content" className="flex-1 w-full">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
