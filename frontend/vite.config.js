import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server runs on port 3000 to match CORS_ORIGIN in the backend
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, host: true },
  preview: { port: 3000 },
});
