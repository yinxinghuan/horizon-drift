import { callAigramAPI } from './shared/runtime/bridge'
import { waitForAigramIdentity } from './shared/runtime/identity-ready'

const params = new URLSearchParams(location.search)
const baseline = params.get('baseline') === '1'
const locale = alteruLocalStorage.getItem('game_locale') === 'en'
  || (!alteruLocalStorage.getItem('game_locale') && !navigator.language.toLowerCase().startsWith('zh'))
  ? 'en'
  : 'zh'

const title = document.querySelector<HTMLElement>('.content__title')!
const subtitle = document.querySelector<HTMLElement>('.content__subtitle')!
const route = document.querySelector<HTMLElement>('.route')!
const guide = document.querySelector<HTMLElement>('.guide p')!
const restart = document.querySelector<HTMLButtonElement>('.guide button')!
const progressLabel = document.querySelector<HTMLElement>('.hud__progress')!
const beacons = [...document.querySelectorAll<HTMLElement>('.route__beacon')]
const overlay = document.querySelector<HTMLElement>('.overlay')!

const copy = locale === 'zh'
  ? { subtitle: '描绘你的地平线', guide: '按住并穿过发光信标', done: '路线已留在地平线', restart: '重新描绘' }
  : { subtitle: 'Trace your horizon', guide: 'Hold and cross the glowing beacons', done: 'Your route lives on the horizon', restart: 'Trace again' }

function handoffFirstFrame() {
  if (document.body.dataset.visualReady === 'true') return
  document.body.dataset.visualReady = 'true'
  overlay.classList.add('is-ready')
  const boot = document.querySelector<HTMLElement>('.boot-bridge')
  boot?.classList.add('is-ready')
  window.setTimeout(() => boot?.remove(), 480)
}

window.addEventListener('horizon-first-frame', handoffFirstFrame, { once: true })
if ((window as unknown as { __horizonVisualReady?: boolean }).__horizonVisualReady) handoffFirstFrame()

function fitName(name: string) {
  const clean = name.trim().slice(0, 36) || 'AlterU'
  title.textContent = ''
  for (const char of clean) {
    const span = document.createElement('span')
    span.textContent = char
    title.append(span)
  }
  title.style.setProperty('--name-size', clean.length > 24 ? 'clamp(28px,7vw,54px)' : clean.length > 14 ? 'clamp(34px,9vw,68px)' : 'clamp(46px,13vw,104px)')
}

async function resolveName() {
  const queryName = params.get('user_name')?.trim()
  let platformName = ''
  const telegramId = queryName ? null : await waitForAigramIdentity()
  if (!queryName && telegramId) {
    try {
      const profile = await callAigramAPI<{ retcode: number; data?: { name?: string; user_name?: string } }>(
        `/note/telegram/user/get/info/by/telegram_id?telegram_id=${telegramId}`,
        'GET',
      )
      platformName = profile?.data?.name?.trim() || profile?.data?.user_name?.trim() || ''
    } catch {
      platformName = ''
    }
  }
  fitName(queryName || platformName || 'AlterU')
}

let progress = 0
let pressed = false

function renderProgress() {
  progressLabel.textContent = `${progress} / 3`
  beacons.forEach((beacon, index) => {
    beacon.classList.toggle('is-locked', index < progress)
    beacon.classList.toggle('is-current', index === progress)
  })
  if (progress === beacons.length) {
    guide.textContent = copy.done
    restart.hidden = false
  }
}

function checkBeacon(x: number, y: number) {
  if (!pressed || progress >= beacons.length) return
  const rect = beacons[progress].getBoundingClientRect()
  const distance = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2))
  if (distance <= 36) {
    progress += 1
    renderProgress()
  }
}

window.addEventListener('pointerdown', (event) => {
  if ((event.target as Element).closest('button, a')) return
  pressed = true
  checkBeacon(event.clientX, event.clientY)
})
window.addEventListener('pointermove', (event) => checkBeacon(event.clientX, event.clientY))
window.addEventListener('pointerup', () => { pressed = false })
window.addEventListener('pointercancel', () => { pressed = false })

restart.addEventListener('pointerdown', () => {
  progress = 0
  restart.hidden = true
  guide.textContent = copy.guide
  renderProgress()
})

if (baseline) {
  document.body.classList.add('is-baseline')
} else {
  subtitle.textContent = copy.subtitle
  guide.textContent = copy.guide
  restart.textContent = copy.restart
  route.hidden = false
  renderProgress()
  void resolveName()
}
