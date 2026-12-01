/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    // A fake key so code under test behaves as in a normal setup — tests never
    // reach the real API (fetch is always mocked). Tests about a *missing*
    // key override it with vi.stubEnv.
    env: { VITE_UNSPLASH_ACCESS_KEY: 'test-key' },
  },
})
