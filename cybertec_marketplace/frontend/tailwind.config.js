/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#F6F8FB',
        foreground: '#0A1630',
        primary: '#0A5FE0',
        'primary-foreground': '#FFFFFF',
        secondary: '#EEF2F7',
        'secondary-foreground': '#0A1630',
        destructive: '#B42318',
        'destructive-foreground': '#FFFFFF',
        input: '#D5DCE7',
        ring: '#0A5FE0',
        accent: '#EEF2F7',
        'accent-foreground': '#0A1630',
        // paleta Rolist: azul e verde da logo sobre neutros frios
        ink: '#0A1630',
        paper: '#F6F8FB',
        surface: '#FFFFFF',
        line: '#E1E6EE',
        muted: '#5A6678',
        moss: {
          DEFAULT: '#0A5FE0',
          dark: '#0848B3',
          light: '#E8F0FD',
        },
        rust: {
          DEFAULT: '#0A5FE0',
          dark: '#0848B3',
          light: '#E8F0FD',
        },
        gold: {
          DEFAULT: '#2A9D16',
          ink: '#1F7D12',
          light: '#E7F5E3',
        },
      },
      fontFamily: {
        display: ['"Outfit"', 'sans-serif'],
        body: ['"Geist"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
