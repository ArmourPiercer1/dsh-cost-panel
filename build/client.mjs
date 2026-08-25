/**
 * Browser half of dsh-cost-panel: bundle the client entry into lib/client.js
 * in the module-table closure format the web shell loads.
 *
 * The artifact is a lazy CJS factory: it calls
 * `window.__ModuleLoader__.load({ id, factory })` and resolves every external
 * through the injected `require` (the loader module table — platform seeds,
 * preloaded client rows, and other plugin bundles). Nothing is fetched or
 * global: a specifier the table cannot answer is a build-time error here,
 * because it would throw at materialization in the browser.
 *
 * The stylesheet is one global sheet; the CSS plugin turns it into a module
 * that injects a tagged `<style>` tag at factory execution (idempotent per
 * tag id, like the shell's own plugin styles) and exports an identity class
 * map, so the components' `css.name` reads are plain class names.
 */
import { build } from 'esbuild'
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** The package name, stamped into the loader handoff and the style tags. */
const id = 'dsh-cost-panel'

/**
 * The module-table specifiers this bundle may require: the implicit shell
 * baseline (the platform seed words plus the preloaded client row). The
 * package declares no extra externals, so nothing beyond the baseline may
 * reach the require.
 */
const EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-runtime/client',
]

/** Class prefix every sheet selector carries; the map is identity over it. */
const CLASS_PREFIX = 'dsh-costp-'

const CSS_NAMESPACE = 'dsh-costp-css'

/**
 * Bundle purity gate (build-time mirror of the module-edge rules): a value
 * import of a client package that is not a declared module-table request is a
 * cross-plugin value import — forbidden, because it would either inline a
 * duplicate runtime instance or require a specifier the table cannot answer.
 * Type-only imports are erased and never reach the gate.
 */
const purityGate = {
  name: 'dsh-costp-purity',
  setup(build) {
    build.onResolve({ filter: /^@deepseek-ai\// }, (args) => {
      if (EXTERNALS.includes(args.path)) return null // module-table row: external wins
      return { errors: [{
        text: `client bundle purity: "${args.path}" is not in the default client externals — `
          + 'cross-plugin value imports are forbidden; collaborate through cordis services '
          + '(type-only imports are erased and never reach this gate)',
      }] }
    })
  },
}

/** The plugin-owned global stylesheet as an injecting JS module. */
const globalCss = {
  name: 'dsh-costp-global-css',
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, (args) => {
      if (args.path.startsWith('\0') || args.importer === '') return null
      const abs = resolve(dirname(args.importer), args.path)
      if (!existsSync(abs)) return null
      return { namespace: CSS_NAMESPACE, path: abs }
    })
    build.onLoad({ filter: /.*/, namespace: CSS_NAMESPACE }, (args) => {
      const fileId = args.path
      const css = readFileSync(fileId, 'utf8')
      const classes = {}
      for (const match of css.matchAll(new RegExp(`\\.${CLASS_PREFIX}([A-Za-z0-9_]+)`, 'g'))) {
        classes[match[1]] = `${CLASS_PREFIX}${match[1]}`
      }
      const tagId = `${id}/${basename(fileId)}`
      const source = [
        `const cssText = ${JSON.stringify(css)};`,
        `const tagId = ${JSON.stringify(tagId)};`,
        // tagId is JSON-stringified at factory execution (like the shell's
        // styleInjectionModule) so the attribute value is quoted: unquoted,
        // "dsh-cost-panel/cost.css" is not a valid selector.
        'if (typeof document !== "undefined" && document.querySelector(\'style[data-plugin-css=\' + JSON.stringify(tagId) + \']\') === null) {',
        '  const tag = document.createElement(\'style\');',
        `  tag.dataset.plugin = ${JSON.stringify(id)};`,
        '  tag.dataset.pluginCss = tagId;',
        '  tag.textContent = cssText;',
        '  document.head.appendChild(tag);',
        '}',
        `const classes = ${JSON.stringify(classes)};`,
        'module.exports = classes;',
        'module.exports.default = classes;',
      ]
      return { contents: source.join('\n'), loader: 'js', resolveDir: dirname(fileId) }
    })
  },
}

await build({
  entryPoints: [resolve(root, 'src/client/index.ts')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  outfile: resolve(root, 'lib/client.js'),
  sourcemap: true,
  external: EXTERNALS,
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env': JSON.stringify({ MODE: process.env.NODE_ENV ?? 'production' }),
  },
  banner: {
    js: [
      `window.__ModuleLoader__.load({ id: ${JSON.stringify(id)}, factory: (require) => {`,
      'var module = { exports: {} }; var exports = module.exports;',
    ].join('\n'),
  },
  footer: {
    js: 'return module.exports; } });',
  },
  plugins: [purityGate, globalCss],
  logLevel: 'warning',
})
