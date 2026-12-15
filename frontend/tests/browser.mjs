import { chromium } from '@playwright/test'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
function installedChromium() {
  if (process.env.CHROMIUM) return process.env.CHROMIUM
  if (process.platform !== 'win32' || !process.env.LOCALAPPDATA) return
  const root = join(process.env.LOCALAPPDATA, 'ms-playwright')
  if (!existsSync(root)) return
  return readdirSync(root)
    .filter((dir) => /^chromium_headless_shell-\d+$/.test(dir))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
    .map((dir) => join(root, dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'))
    .find((path) => existsSync(path))
}
export const launch = () =>
  chromium.launch({
    headless: true,
    executablePath: installedChromium(),
    args: ['--enable-unsafe-swiftshader'],
  })
