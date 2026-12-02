/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './login.html', './admin.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
