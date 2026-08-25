/**
 * Declaration emit for dsh-cost-panel: the type face consumers import,
 * built from the same sources as the two bundles.
 */
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tsc = resolve(root, 'node_modules', 'typescript', 'lib', 'tsc.js')

const result = spawnSync(process.execPath, [tsc, '-p', 'tsconfig.emit.json'], {
  cwd: root,
  stdio: 'inherit',
})
if (result.status !== 0) process.exit(result.status ?? 1)
