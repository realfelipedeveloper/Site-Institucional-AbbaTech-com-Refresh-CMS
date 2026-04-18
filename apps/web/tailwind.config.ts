import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: '#0f172a',
          teal: '#0f766e',
          sand: '#f7f3eb',
          cloud: '#e7edf3',
        },
      },
    },
  },
  plugins: [],
};

export default config;
