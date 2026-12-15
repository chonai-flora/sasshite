import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: {
        bindings: { AI_MODE: 'sakura', AI_PUBLIC_LIMIT: '2', AI_TIMEOUT_MS: '500', SAKURA_AI_TOKEN: 'local-test-token' },
      },
    }),
  ],
  test: { include: ['tests/worker/*.test.ts'] },
});
