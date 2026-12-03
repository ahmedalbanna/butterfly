import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-noto-kufi)', 'var(--font-playfair)', 'Playfair Display', 'serif'],
        headline: ['var(--font-noto-kufi)', 'var(--font-playfair)', 'Playfair Display', 'serif'],
        body: ['var(--font-raleway)', 'var(--font-noto-kufi)', 'Raleway', 'sans-serif'],
        sans: ['var(--font-raleway)', 'var(--font-noto-kufi)', 'Raleway', 'sans-serif'],
        mono: ['var(--font-spline-mono)', 'Spline Sans Mono', 'monospace'],
        code: ['var(--font-spline-mono)', 'Spline Sans Mono', 'monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        gold: 'hsl(var(--gold))',
        espresso: 'hsl(var(--espresso))',
        surface: {
          DEFAULT: 'hsl(var(--surface))',
          dim: 'hsl(var(--surface-dim))',
          'container-lowest': 'hsl(var(--surface-container-lowest))',
          'container-low': 'hsl(var(--surface-container-low))',
          container: 'hsl(var(--surface-container))',
          'container-high': 'hsl(var(--surface-container-high))',
          'container-highest': 'hsl(var(--surface-container-highest))',
        },
        outline: {
          DEFAULT: 'hsl(var(--outline))',
          variant: 'hsl(var(--border))',
        },
      },
      borderRadius: {
        lg: '8px',
        md: '4px',
        DEFAULT: '4px',
        sm: '2px',
      },
      transitionDuration: {
        state: '150ms',
        reveal: '600ms',
        drawer: '350ms',
      },
      transitionTimingFunction: {
        state: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        reveal: 'cubic-bezier(0.16, 1, 0.3, 1)',
        drawer: 'cubic-bezier(0.2, 0, 0, 1)',
      },
      maxWidth: {
        maison: '1440px',
      },
      letterSpacing: {
        eyebrow: '0.15em',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
