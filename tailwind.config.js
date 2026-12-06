/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './login.html', './register.html', './admin.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        ar: ['"IBM Plex Sans Arabic"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        en: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        cairo: ['"IBM Plex Sans Arabic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: {
          ground: '#070709',
          card: '#0d0d11',
          input: '#0b0b0f',
          hover: '#1c1c22',
          pressed: '#08080b',
        },
        vex: {
          crimson: '#f43f5e',
          sky: '#38bdf8',
          emerald: '#10b981',
          ink: '#fafafa',
          muted: '#8e8e9a',
        },
      },
    },
  },
  plugins: [],
};
