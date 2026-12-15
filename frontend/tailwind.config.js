/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        // --- Amber Slate Core Tokens ---
        canvas: '#E8EBED',        // Cool Slate background (makes white cards pop)
        surface: '#FFFFFF',       // Pure White card surface
        line: '#D1D8DF',          // Crisp slate hairline border
        ink: '#182230',           // Deep Slate Charcoal (primary text)
        muted: '#5B6B7F',         // Muted Slate Gray (secondary text)

        // Primary CTA — Warm Amber
        amberbrand: {
          DEFAULT: '#DF6035',
          hover: '#C85028',
          tint: '#FDF0EB',
        },

        // Dark Anchor — Deep Slate Blue (Hero banners, dark cards, secondary CTAs)
        anchor: {
          DEFAULT: '#2F4B79',
          hover: '#243B61',
          dark: '#1D3254',
        },

        // Soft Ice Accent (Active tab pills, subtle highlights)
        ice: {
          DEFAULT: '#D6E4F0',
          soft: '#EAF1F8',
        },

        // Mapped legacy tokens so existing components automatically adopt Amber Slate
        forest: {
          DEFAULT: '#DF6035',
          hover: '#C85028',
        },
        esg: {
          DEFAULT: '#2F4B79',
          tint: '#D6E4F0',
        },
        brand: {
          50: '#FDF0EB',
          100: '#F9DDD3',
          500: '#DF6035',
          600: '#DF6035',
          700: '#C85028',
        },

        // Status Semantics (kept intuitive for expiry & food safety)
        safe: { DEFAULT: '#15803D', bg: '#DCFCE7' },
        warn: { DEFAULT: '#D97706', bg: '#FEF3C7' },
        danger: { DEFAULT: '#DC2626', bg: '#FEE2E2' },
        teal: { rescue: '#2F4B79' },
      },
      fontFamily: {
        sans: ['"Outfit"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 16px -2px rgba(24, 34, 48, 0.06), 0 1px 3px rgba(24, 34, 48, 0.04)',
        'card-hover': '0 10px 28px -4px rgba(47, 75, 121, 0.12), 0 2px 6px rgba(24, 34, 48, 0.05)',
        amber: '0 6px 20px -4px rgba(223, 96, 53, 0.42)',
      },
    },
  },
  plugins: [],
}