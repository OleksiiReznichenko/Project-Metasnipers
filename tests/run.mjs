// Runs the unit tests (tests/*.test.ts) with Node's built-in test runner.
//
// The test files are loaded through Vite's SSR module loader, which compiles
// TypeScript and resolves the "@/" alias with the project's own
// vite.config.ts, so no test framework or extra dependency is needed.
// Loading a file registers its tests; node:test runs them afterwards and sets
// a non-zero exit code if one fails.
import { readdir } from 'node:fs/promises';
import { createServer } from 'vite';

const files = (await readdir(new URL('.', import.meta.url)))
  .filter((file) => file.endsWith('.test.ts'))
  .sort();

const server = await createServer({
  appType: 'custom',
  logLevel: 'warn',
  optimizeDeps: { disabled: true },
  server: { middlewareMode: true, hmr: false, watch: { ignored: ['**/*'] } },
});

try {
  for (const file of files) await server.ssrLoadModule(`/tests/${file}`);
} finally {
  // The modules stay in memory, so the tests can run after the loader is closed.
  await server.close();
}
