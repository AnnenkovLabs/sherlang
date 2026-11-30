import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `npm run demo` serves this folder; the lab imports the library straight from ../src.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { fs: { allow: ['..'] } },
});
