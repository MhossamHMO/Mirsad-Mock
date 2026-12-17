import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built site works from any folder,
// including a GitHub Pages repo subpath (https://user.github.io/repo/).
// Set VITE_BASE to override, e.g. VITE_BASE=/repo-name/
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || './',
});
