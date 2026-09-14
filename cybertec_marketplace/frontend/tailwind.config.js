/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#061735',
        foreground: '#F4F8FF',
        primary: '#1685F5',
        'primary-foreground': '#FFFFFF',
        secondary: '#0B2349',
        'secondary-foreground': '#F4F8FF',
        destructive: '#CF4D5B',
        'destructive-foreground': '#FFFFFF',
        input: 'rgba(60, 136, 234, 0.3)',
        ring: '#1685F5',
        accent: '#0B2349',
        'accent-foreground': '#F4F8FF',
        // paleta editorial quente — nada de bege+laranja nem azul-neon
        ink: '#211F1C', // texto principal, quase preto mas quente
        paper: '#F4F1EA', // fundo da página, off-white quente
        surface: '#FFFFFF', // cards
        line: '#E4DFD3', // bordas
          muted: '#5F5953', // texto secundário com contraste reforçado
        moss: {
          DEFAULT: '#3E5C4E', // verde-musgo — marca / links / botão secundário
          dark: '#2C4238',
          light: '#EAF0EC',
        },
        rust: {
          DEFAULT: '#B4552F', // terracota — CTA principal
          dark: '#8F4225',
          light: '#F7E9E1',
        },
        gold: {
          DEFAULT: '#B4872F', // dourado discreto — destaque/selo
          light: '#F6EDDB',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
