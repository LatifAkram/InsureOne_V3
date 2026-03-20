import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ui: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        /* ── HTC Primary ─────────────────────────── */
        'htc-primary': {
          DEFAULT: '#2F2960',
          dark: '#1E1A40',
          light: '#3D3578',
        },
        'htc-orange': {
          DEFAULT: '#EF7C31',
          light: '#F5A56A',
          dark: '#D06820',
        },
        /* ── HTC Secondary ────────────────────────── */
        'htc-purple': {
          DEFAULT: '#A25CCC',
          light: '#B87DD9',
        },
        'htc-magenta': '#F357F6',
        'htc-blue': {
          DEFAULT: '#50A9D3',
          light: '#7ABFE0',
        },
        'htc-yellow': '#F4D23B',
        /* ── HTC Button Colors ────────────────────── */
        'htc-btn': {
          DEFAULT: '#388FCD',
          hover: '#033F63',
          focus: '#388FCD',
          disabled: '#E7ECF2',
        },
        'htc-btn-secondary': {
          DEFAULT: '#388FCD',
          hover: '#ECF5FB',
          disabled: '#F3F5F8',
        },
        /* ── HTC Greys ────────────────────────────── */
        'htc-grey': {
          1: '#EAEAEA',
          2: '#777777',
          3: '#151515',
        },
        /* ── HTC Backgrounds ──────────────────────── */
        surface: '#FFFFFF',
        app: '#F7F7F7',
        'bg-2': '#F7F7F7',
        'bg-3': '#EAEAEA',
        'bg-4': '#EFF0FC',
        /* ── Semantic Text ────────────────────────── */
        'text-main': '#000000',
        'text-muted': '#777777',
        'text-light': '#808080',
        'text-inverse': '#FFFFFF',
        /* ── Semantic Colors (mapped to HTC) ──────── */
        purple: {
          50: '#EFF0FC',
          100: '#D6D3F0',
          200: '#B8B2E0',
          500: '#A25CCC',
          600: '#2F2960',
          700: '#1E1A40',
        },
        blue: {
          50: '#ECF5FB',
          500: '#388FCD',
          600: '#033F63',
        },
        green: {
          50: '#ECFDF5',
          500: '#10B981',
        },
        red: {
          50: '#FEF2F2',
          500: '#EF4444',
        },
      },
      borderRadius: {
        sm: '8px',
        md: '14px',
        lg: '20px',
        xl: '28px',
      },
      fontSize: {
        /* HTC Desktop Headings */
        'htc-h1': ['64px', { lineHeight: '80px', fontWeight: '700' }],
        'htc-h2': ['48px', { lineHeight: '64px', fontWeight: '700' }],
        'htc-h3': ['32px', { lineHeight: '48px', fontWeight: '600' }],
        'htc-h4': ['24px', { lineHeight: '36px', fontWeight: '700' }],
        'htc-h5': ['20px', { lineHeight: '30px', fontWeight: '500' }],
        'htc-h6': ['18px', { lineHeight: '24px', fontWeight: '500' }],
        /* HTC Body */
        'htc-subtitle1': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'htc-subtitle2': ['14px', { lineHeight: '22px', fontWeight: '600' }],
        'htc-body1': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'htc-body2': ['14px', { lineHeight: '22px', fontWeight: '500' }],
        'htc-caption': ['12px', { lineHeight: '18px', fontWeight: '500' }],
        'htc-overline': ['12px', { lineHeight: '18px', fontWeight: '700', letterSpacing: '1.2px' }],
        /* HTC Mobile Headings */
        'htc-mob-hero': ['38px', { lineHeight: '44px', fontWeight: '500' }],
        'htc-mob-h1': ['24px', { lineHeight: '34px', fontWeight: '500' }],
        'htc-mob-h2': ['22px', { lineHeight: '30px', fontWeight: '500' }],
        'htc-mob-h3': ['18px', { lineHeight: '24px', fontWeight: '500' }],
        /* HTC Mobile Body */
        'htc-mob-subtitle1': ['16px', { lineHeight: '20px', fontWeight: '500' }],
        'htc-mob-subtitle2': ['16px', { lineHeight: '20px', fontWeight: '400' }],
        'htc-mob-body1': ['12px', { lineHeight: '16px', fontWeight: '500' }],
        'htc-mob-body2': ['14px', { lineHeight: '18px', fontWeight: '700' }],
        'htc-mob-caption': ['10px', { lineHeight: '16px', fontWeight: '500' }],
        'htc-mob-overline': ['10px', { lineHeight: '16px', fontWeight: '700' }],
      },
      boxShadow: {
        card: '0 4px 12px rgba(47,41,96,0.04), 0 1px 3px rgba(47,41,96,0.02)',
        hover: '0 12px 32px rgba(47,41,96,0.08), 0 0 0 1px rgba(47,41,96,0.06)',
        glow: '0 20px 60px rgba(47,41,96,0.15)',
        nav: '0 8px 32px rgba(47,41,96,0.06), 0 1px 2px rgba(47,41,96,0.04)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        bounce: 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config
