/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './frontend/app/**/*.{js,ts,jsx,tsx,mdx}',
    './frontend/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        daylight: 'var(--daylight)',
        paper: 'var(--paper)',
        'paper-warm': 'var(--paper-warm)',
        ink: 'var(--ink)',
        slate: 'var(--slate)',
        evergreen: 'var(--evergreen)',
        'evergreen-hover': 'var(--evergreen-hover)',
        lagoon: 'var(--lagoon)',
        marigold: 'var(--marigold)',
        persimmon: 'var(--persimmon)',
        citron: 'var(--citron)',
        lilac: 'var(--lilac)',
        mint: 'var(--mint)',
        hairline: 'var(--hairline)',
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        spine: {
          ebook: 'var(--spine-ebook)',
          template: 'var(--spine-template)',
          course: 'var(--spine-course)',
          dataset: 'var(--spine-dataset)',
          software: 'var(--spine-software)',
          prompts: 'var(--spine-prompts)',
          design: 'var(--spine-design)',
          other: 'var(--spine-other)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        reading: ['var(--font-reading)', 'Georgia', 'serif'],
        code: ['var(--font-code)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        control: 'var(--radius-control)',
        panel: 'var(--radius-panel)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        shelf: 'var(--shadow-1)',
        subtle: '0 1px 3px rgba(32, 35, 31, 0.04), 0 4px 14px rgba(32, 35, 31, 0.03)',
        card: '0 1px 3px rgba(32, 35, 31, 0.04), 0 6px 18px rgba(32, 35, 31, 0.04)',
      },
      maxWidth: {
        reading: '680px',
        container: '1200px',
      },
    },
  },
  plugins: [],
};
