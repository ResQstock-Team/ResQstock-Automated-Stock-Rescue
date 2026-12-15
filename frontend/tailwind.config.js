/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        // --- Gradient Mesh + Frosted Glass tokens ---
        canvas: '#EEF5F0',        // Soft sage-tinted base behind the mesh
        surface: '#FFFFFF',       // Glass card base
        line: '#D8E5DD',          // Subtle sage-tinted hairline border
        ink: '#0F172A',           // Deep Slate (sharper contrast on glass)
        muted: '#64748B',         // Cool Slate Gray
        forest: {
          DEFAULT: '#059669',     // Vibrant Emerald CTA
          hover: '#047857',
        },
        esg: {
          DEFAULT: '#0D9488',     // Teal-Emerald accent
          tint: '#CCFBF1',
        },
        safe: { DEFAULT: '#15803D', bg: '#DCFCE7' },
        warn: { DEFAULT: '#D97706', bg: '#FEF3C7' },
        danger: { DEFAULT: '#DC2626', bg: '#FEE2E2' },
        teal: { rescue: '#0F766E' },

        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        'glass-hover': '0 14px 40px rgba(5, 150, 105, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        glow: '0 8px 24px -4px rgba(5, 150, 105, 0.35)',
      },
    },
  },
  plugins: [],
}