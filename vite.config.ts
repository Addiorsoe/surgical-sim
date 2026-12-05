import { defineConfig } from 'vitest/config';
// GitHub Pages 以 /<repo>/ 為子路徑；CI 會設定 BASE_PATH
export default defineConfig({ base: process.env.BASE_PATH ?? '/', test: { include: ['tests/**/*.test.ts'] } });
