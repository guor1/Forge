// 将 dist/ 的内容打包成可上传到 Edge / Chrome 商店的 zip。
// 零依赖：Windows 走 PowerShell Compress-Archive，其他平台走系统 zip。
// 用法：pnpm zip （先确保已执行 pnpm build）
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, readFileSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = resolve(root, 'dist')
const releaseDir = resolve(root, 'release')

if (!existsSync(distDir)) {
  console.error('✗ 未找到 dist/，请先执行 pnpm build')
  process.exit(1)
}

const { version, name } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
if (!existsSync(releaseDir)) mkdirSync(releaseDir)

const outFile = resolve(releaseDir, `${name}-${version}.zip`)
if (existsSync(outFile)) rmSync(outFile)

// 关键：打包 dist 内部文件，让 zip 根目录直接是 manifest.json（不套 dist/ 一层）
if (process.platform === 'win32') {
  execFileSync('powershell', [
    '-NoProfile', '-Command',
    `Compress-Archive -Path '${distDir}\\*' -DestinationPath '${outFile}' -Force`,
  ], { stdio: 'inherit' })
} else {
  execFileSync('zip', ['-r', '-9', outFile, '.'], { cwd: distDir, stdio: 'inherit' })
}

const kb = (statSync(outFile).size / 1024).toFixed(1)
console.log(`✓ 已生成 release/${name}-${version}.zip (${kb} KB)`)
console.log('  上传到 Microsoft Partner Center 时直接选这个 zip 即可。')
