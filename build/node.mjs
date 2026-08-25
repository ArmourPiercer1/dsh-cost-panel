/**
 * Node half of dsh-cost-panel: bundle the host entry into lib/index.js.
 *
 * Production dependencies stay bare imports (the profile's install
 * materializes them next to the artifact); the two sibling modules inline.
 */
import { build } from 'esbuild'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

await build({
  entryPoints: [resolve(root, 'src/index.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  outdir: resolve(root, 'lib'),
  external: [
    '@deepseek-ai/cordis',
    '@deepseek-ai/dsh-settings',
    '@deepseek-ai/dsh-home-paths',
    '@deepseek-ai/schemastery',
  ],
  logLevel: 'warning',
})
