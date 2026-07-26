import { chromium } from '/Users/yin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const output = path.join(root, '_qa', 'ui')
await mkdir(output, { recursive: true })
const server = spawn(process.execPath, [
  path.join(root, 'node_modules/vite/bin/vite.js'),
  '--host', '127.0.0.1', '--port', '4191',
], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
let stderr = ''
server.stderr.on('data', (chunk) => { stderr += chunk.toString() })
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Vite did not start')), 15000)
  server.stdout.on('data', (chunk) => {
    if (chunk.toString().includes('Local:')) {
      clearTimeout(timer)
      resolve()
    }
  })
  server.on('exit', (code) => reject(new Error(`Vite exited: ${code}\n${stderr}`)))
})

try {
  const browser = await chromium.launch({ headless: true })
  const errors = []
  for (const viewport of [
    { width: 390, height: 844, name: '390x844' },
    { width: 320, height: 568, name: '320x568' },
  ]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: true })
    page.on('pageerror', (error) => errors.push(`${viewport.name}: ${error.message}`))
    await page.goto(`http://127.0.0.1:4191/?user_name=${encodeURIComponent('LONG HORIZON TRAVELLER 名字很长')}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2600)
    await page.screenshot({ path: path.join(output, `${viewport.name}-start.png`) })

    const centers = await page.locator('.route__beacon').evaluateAll((nodes) => nodes.map((node) => {
      const rect = node.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }))
    await page.mouse.move(centers[0].x - 30, centers[0].y)
    await page.mouse.down()
    for (const center of centers) {
      await page.mouse.move(center.x, center.y, { steps: 12 })
      await page.waitForTimeout(220)
    }
    await page.mouse.up()
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(output, `${viewport.name}-complete.png`) })

    const state = await page.evaluate(() => ({
      locked: document.querySelectorAll('.route__beacon.is-locked').length,
      restartVisible: !(document.querySelector('.guide button')?.hidden),
      canvasWidth: document.querySelector('canvas')?.width,
      canvasHeight: document.querySelector('canvas')?.height,
      title: document.querySelector('.content__title')?.textContent,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
    }))
    if (state.locked !== 3 || !state.restartVisible || !state.canvasWidth || !state.canvasHeight) {
      errors.push(`${viewport.name}: invalid completion ${JSON.stringify(state)}`)
    }
    if (state.scrollWidth > state.innerWidth || !state.title?.includes('名字很长')) {
      errors.push(`${viewport.name}: layout/identity failure ${JSON.stringify(state)}`)
    }
    await page.close()
  }

  const baseline = await browser.newPage({ viewport: { width: 390, height: 844 } })
  baseline.on('pageerror', (error) => errors.push(`baseline: ${error.message}`))
  await baseline.goto('http://127.0.0.1:4191/?baseline=1', { waitUntil: 'networkidle' })
  await baseline.waitForTimeout(2600)
  await baseline.screenshot({ path: path.join(output, '390x844-baseline.png') })
  const baselineState = await baseline.evaluate(() => ({
    title: document.querySelector('.content__title')?.textContent,
    routeDisplay: getComputedStyle(document.querySelector('.route')).display,
    canvasWidth: document.querySelector('canvas')?.width,
  }))
  if (baselineState.title !== 'Upgrade' || baselineState.routeDisplay !== 'none' || !baselineState.canvasWidth) {
    errors.push(`baseline: invalid state ${JSON.stringify(baselineState)}`)
  }
  await baseline.close()
  await browser.close()
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(`QA passed. Screenshots: ${output}`)
} finally {
  server.kill('SIGTERM')
}
