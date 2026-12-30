import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    // Dataset files read public endpoints from .env, as they do in Next.js.
    env: loadEnv('test', process.cwd(), 'NEXT_PUBLIC_API_'),
    // Playwright E2E specs live in e2e/ and run with `yarn e2e`, not Vitest.
    include: ['__test__/**/*.spec.{ts,tsx}'],
  },
});
