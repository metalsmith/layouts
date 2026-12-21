import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tsc = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc')

describe('TypeScript declarations', () => {
  it('resolves the CommonJS require export with nodenext module resolution', function () {
    this.timeout(10000)
    const tempDir = mkdtempSync(path.join(root, '.types-tmp-'))
    try {
      const packageDir = path.join(tempDir, 'node_modules', '@metalsmith', 'layouts')
      mkdirSync(path.join(packageDir, 'lib'), { recursive: true })
      copyFileSync(path.join(root, 'package.json'), path.join(packageDir, 'package.json'))
      copyFileSync(path.join(root, 'lib', 'index.d.ts'), path.join(packageDir, 'lib', 'index.d.ts'))

      const cjsTypes = path.join(root, 'lib', 'index.d.cts')
      if (existsSync(cjsTypes)) {
        copyFileSync(cjsTypes, path.join(packageDir, 'lib', 'index.d.cts'))
      }

      writeFileSync(
        path.join(tempDir, 'index.ts'),
        `import layouts = require('@metalsmith/layouts')
import type { Options } from '@metalsmith/layouts'

const options: Options = { transform: 'handlebars' }
layouts(options)
// @ts-expect-error transform is required
layouts({})
`
      )
      writeFileSync(
        path.join(tempDir, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            strict: true,
            noEmit: true,
            verbatimModuleSyntax: true,
            skipLibCheck: true,
            types: []
          },
          files: ['index.ts']
        })
      )

      try {
        execFileSync(process.execPath, [tsc, '--noEmit', '-p', tempDir], { encoding: 'utf8' })
      } catch (error) {
        throw new Error(`tsc failed:\n${error.stdout || ''}${error.stderr || ''}`, { cause: error })
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true })
    }
  })
})
