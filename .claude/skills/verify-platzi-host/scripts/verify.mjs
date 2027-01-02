#!/usr/bin/env node
// Harness de verificación de platzi-host, sin dependencias nuevas.
// `launch` es dueño de Vite y de Chrome; los demás comandos le hablan por un socket Unix.
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const LOADING_TEXT = 'Cargando alojamientos...'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const [command, ...rest] = process.argv.slice(2)
const args = {}
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith('--')) fail(`argumento inesperado: ${rest[i]}`)
  const key = rest[i].slice(2)
  args[key] = rest[i + 1] === undefined || rest[i + 1].startsWith('--') ? true : rest[++i]
}
const session = args.session ?? 'default'
if (!/^[\w-]{1,24}$/.test(session)) fail('--session admite letras, números, _ y - (máximo 24)')
const uid = os.userInfo().uid
const SOCK = path.join('/tmp', `verify-platzi-host-${uid}-${session}.sock`)

function fail(message) {
  console.error(`ERROR: ${message}`)
  process.exit(1)
}

function call(cmd, params = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ socketPath: SOCK, method: 'POST', path: `/${cmd}` }, (res) => {
      let body = ''
      res.on('data', (c) => (body += c))
      res.on('end', () => resolve(JSON.parse(body)))
    })
    req.on('error', reject)
    req.end(JSON.stringify(params))
  })
}

// Espera a que se cumpla una condición, en lugar de usar pausas fijas.
async function until(check, what, timeout = 10000) {
  const end = Date.now() + timeout
  for (;;) {
    const value = await check()
    if (value) return value
    if (Date.now() > end) throw new Error(`tiempo agotado esperando: ${what}`)
    await sleep(100)
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer().once('error', reject)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    let id = 0
    const pending = new Map()
    const listeners = []
    ws.onerror = () => reject(new Error('no se pudo conectar con Chrome'))
    ws.onclose = () => pending.forEach((p) => p.reject(new Error('Chrome se cerró')))
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data)
      if (!m.id) return listeners.forEach((l) => l(m))
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) p.reject(new Error(m.error.message))
      else p.resolve(m.result)
    }
    ws.onopen = () =>
      resolve({
        on: (l) => listeners.push(l),
        send: (method, params = {}, sessionId) =>
          new Promise((res, rej) => {
            pending.set(++id, { resolve: res, reject: rej })
            ws.send(JSON.stringify({ id, method, params, sessionId }))
          }),
      })
  })
}

async function launch() {
  if (fs.existsSync(SOCK)) {
    const alive = await call('doctor').catch(() => null)
    if (alive) fail(`la sesión "${session}" ya está en uso. Usa otra con --session <nombre>.`)
    fs.unlinkSync(SOCK) // socket huérfano de una ejecución interrumpida
  }
  const chromePath = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => p && fs.existsSync(p))
  if (!chromePath) fail('no encuentro Chrome. Indica su ruta en CHROME_PATH.')
  const viteEntry = path.join(ROOT, 'node_modules/vite/dist/node/index.js')
  if (!fs.existsSync(viteEntry)) fail('faltan dependencias. Ejecuta npm install.')

  const runId = `${new Date().toISOString().replace(/[:.]/g, '-')}-${session}`
  const token = randomUUID()
  const evidence = path.join(ROOT, 'verify-evidence.local', runId)
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-platzi-host-'))
  const cacheDir = path.join(ROOT, 'node_modules', `.vite-verify-${session}`)
  fs.mkdirSync(evidence, { recursive: true })

  let vite, chrome, cdp, control
  let closing = false
  async function shutdown(code = 0) {
    if (closing) return
    closing = true
    if (chrome && chrome.exitCode === null) {
      const exited = new Promise((r) => chrome.once('exit', () => r(true)))
      await cdp?.send('Browser.close').catch(() => {})
      if (!(await Promise.race([exited, sleep(8000)]))) {
        console.error(`AVISO: Chrome (PID ${chrome.pid}) no se cerró; ciérralo a mano.`)
        code = 1
      }
    }
    await vite?.close()
    fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    fs.rmSync(cacheDir, { recursive: true, force: true })
    // El socket, al final: `stop` da el cierre por terminado cuando desaparece.
    control?.close()
    fs.rmSync(SOCK, { force: true })
    console.log(`STOPPED evidencia=${evidence}`)
    process.exit(code)
  }
  process.on('SIGINT', () => shutdown())
  process.on('SIGTERM', () => shutdown())

  try {
    // Mismo vite.config.js que `npm run dev`, con puerto y caché propios.
    const { createServer } = await import(pathToFileURL(viteEntry))
    const port = await freePort()
    vite = await createServer({
      root: ROOT,
      cacheDir,
      server: { host: '127.0.0.1', port, strictPort: true, open: false },
      plugins: [
        {
          name: 'verify-token',
          configureServer(s) {
            s.middlewares.use('/__verify', (_req, res) => res.end(token))
          },
        },
      ],
    })
    await vite.listen()
    const url = `http://127.0.0.1:${port}/`

    const profile = path.join(scratch, 'chrome')
    chrome = spawn(
      chromePath,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--window-size=1280,900',
        'about:blank',
      ],
      { stdio: 'ignore' },
    )
    chrome.once('exit', () => {
      if (closing) return
      console.error('ERROR: Chrome terminó de forma inesperada')
      shutdown(1)
    })
    const portFile = path.join(profile, 'DevToolsActivePort')
    const [dbgPort, wsPath] = await until(() => {
      const lines = fs.existsSync(portFile) ? fs.readFileSync(portFile, 'utf8').split('\n') : []
      return lines.length >= 2 && lines
    }, 'puerto de depuración de Chrome')
    cdp = await connect(`ws://127.0.0.1:${dbgPort}${wsPath}`)

    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
    const page = (method, params) => cdp.send(method, params, sessionId)
    const problems = []
    const opened = [] // URL pedida por cada clic, antes de cualquier redirección
    let dataMode = 'ok' // respuesta de /properties.json en la carga actual: ok, error o pending
    cdp.on((m) => {
      if (m.sessionId !== sessionId) return
      if (m.method === 'Fetch.requestPaused' && dataMode === 'error') {
        // StrictMode aborta la primera petición: responderla puede fallar y no importa.
        page('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 500 }).catch(() => {})
      }
      if (m.method === 'Page.windowOpen') opened.push(m.params.url)
      let text
      if (m.method === 'Runtime.exceptionThrown') {
        const d = m.params.exceptionDetails
        text = d.exception?.description ?? d.text
      } else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) {
        text = m.params.args.map((a) => a.value ?? a.description).join(' ')
      } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
        text = `${m.params.entry.text} ${m.params.entry.url ?? ''}`
      }
      if (text) problems.push(text)
    })
    await Promise.all(['Page', 'Runtime', 'Log', 'DOM', 'Accessibility'].map((d) => page(`${d}.enable`)))
    const setViewport = (width, height) =>
      page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    const setScheme = (value) =>
      page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] })
    // Punto de partida fijo: no depende del tema del sistema.
    await setViewport(1280, 900)
    await setScheme('light')

    const evaluate = async (expression) => {
      const r = await page('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'error al evaluar')
      return r.result.value
    }
    const tree = async () => {
      const { nodes } = await page('Accessibility.getFullAXTree')
      const byId = new Map(nodes.map((n) => [n.nodeId, n]))
      // Título de la tarjeta (article) que contiene el nodo; los corazones se llaman todos igual.
      const articleOf = (n) => {
        for (let p = n; p; p = byId.get(p.parentId)) if (p.role?.value === 'article') return p.nodeId
      }
      const titles = new Map()
      for (const n of nodes) if (!n.ignored && n.role?.value === 'heading') titles.set(articleOf(n), n.name?.value)
      return nodes
        .filter((n) => !n.ignored)
        .map((n) => {
          const article = articleOf(n)
          return {
            role: n.role?.value,
            name: n.name?.value ?? '',
            value: n.value?.value,
            card: article && titles.get(article),
            backendId: n.backendDOMNodeId,
          }
        })
    }
    const lines = async () =>
      (await tree())
        .filter((n) => n.name && !['InlineTextBox', 'StaticText'].includes(n.role))
        .map((n) => `${n.role} "${n.name}"${n.value === undefined ? '' : ` value="${n.value}"`}${n.card && n.role !== 'heading' ? ` en "${n.card}"` : ''}`)
        .join('\n')
    const matches = async (role, name, card) =>
      (await tree()).filter((n) => n.role === role && n.name === name && (card === undefined || n.card === card))
    const label = (role, name, card) => `${role} "${name}"${card === undefined ? '' : ` en "${card}"`}`
    const find = async (role, name, card) => {
      const hits = await matches(role, name, card)
      if (hits.length === 1) return hits[0]
      throw new Error(`${hits.length} elementos ${label(role, name, card)}. Página:\n${await lines()}`)
    }
    // Líneas de texto visibles, de toda la página o de una tarjeta.
    const visible = async (card) => {
      const text = await evaluate(
        card === undefined
          ? 'document.body.innerText'
          : `[...document.querySelectorAll('article')].filter((a) => a.querySelector('h2')?.innerText === ${JSON.stringify(card)}).map((a) => a.innerText).join('\\n')`,
      )
      return text.split('\n').map((l) => l.trim()).filter(Boolean)
    }
    const cards = () => evaluate(`[...document.querySelectorAll('article h2')].map((h) => h.innerText)`)
    // Listo = título renderizado y carga terminada (con datos o con error).
    const ready = () =>
      until(
        async () => (await matches('heading', 'Platzi Host')).length === 1 && (await visible()).includes(LOADING_TEXT) === (dataMode === 'pending'),
        'título "Platzi Host" y fin de la carga',
      )
    const popups = async () =>
      (await cdp.send('Target.getTargets')).targetInfos.filter((t) => t.type === 'page' && t.targetId !== targetId && t.openerId === targetId)
    const file = (name, ext) => {
      if (typeof name !== 'string' || !/^[\w-]+$/.test(name)) throw new Error('--name debe usar letras, números, _ o -')
      return path.join(evidence, name + ext)
    }

    const commands = {
      async doctor() {
        const served = await fetch(`${url}__verify`).then((r) => r.text(), () => '')
        const heading = await matches('heading', 'Platzi Host')
        const text = await visible()
        const location = await evaluate('location.href')
        const checks = {
          'servidor propio (token)': served === token,
          'página en la app': location === url,
          'título "Platzi Host"': heading.length === 1,
          'alojamientos cargados': !text.some((l) => l === LOADING_TEXT || l.startsWith('Error:')),
          'sin errores de consola': problems.length === 0,
        }
        const out = Object.entries(checks).map(([k, v]) => `${v ? 'OK  ' : 'FAIL'} ${k}`)
        out.push(`tarjetas visibles=${(await cards()).length}`, `url=${url}`, `root=${ROOT}`, `evidencia=${evidence}`, ...problems.map((p) => `consola: ${p}`))
        return { ok: Object.values(checks).every(Boolean), out: out.join('\n') }
      },
      async snapshot({ name }) {
        const text = `${await lines()}\n--- texto visible ---\n${(await visible()).join('\n')}`
        if (name) fs.writeFileSync(file(name, '.aria.txt'), `url: ${url}\n${text}\n`)
        return { out: text }
      },
      async screenshot({ name }) {
        const target = file(name, '.png')
        const { data } = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
        fs.writeFileSync(target, Buffer.from(data, 'base64'))
        return { out: target }
      },
      async click({ role, name, in: card }) {
        const { backendId } = await find(role, name, card)
        await page('DOM.scrollIntoViewIfNeeded', { backendNodeId: backendId })
        const { model } = await page('DOM.getBoxModel', { backendNodeId: backendId })
        const q = model.border
        const x = (q[0] + q[4]) / 2
        const y = (q[1] + q[5]) / 2
        const mouse = (type, extra) => page('Input.dispatchMouseEvent', { type, x, y, ...extra })
        await mouse('mouseMoved')
        await mouse('mousePressed', { button: 'left', clickCount: 1 })
        await mouse('mouseReleased', { button: 'left', clickCount: 1 })
        return { out: `clic en ${label(role, name, card)}` }
      },
      async fill({ role, name, value }) {
        if (typeof value !== 'string') throw new Error('usa --value "<texto>"; con "" se borra')
        await commands.click({ role, name })
        const key = (type, extra) => page('Input.dispatchKeyEvent', { type, ...extra })
        await key('rawKeyDown', { key: 'a', code: 'KeyA', commands: ['selectAll'] })
        await key('keyUp', { key: 'a', code: 'KeyA' })
        if (value) await page('Input.insertText', { text: value })
        else {
          const backspace = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }
          await key('rawKeyDown', backspace)
          await key('keyUp', backspace)
        }
        await until(async () => ((await find(role, name)).value ?? '') === value, `valor "${value}" en ${role} "${name}"`, 5000)
        return { out: `${role} "${name}" = "${value}"` }
      },
      async press({ key }) {
        const keys = { Tab: ['Tab', 9], Enter: ['Enter', 13, '\r'], Space: [' ', 32, ' '] }
        if (!keys[key]) throw new Error('--key admite Tab, Enter o Space')
        const [k, code, text] = keys[key]
        const base = { key: k, code: key, windowsVirtualKeyCode: code }
        await page('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, text })
        await page('Input.dispatchKeyEvent', { type: 'keyUp', ...base })
        const focus = await evaluate(`(() => {
          const e = document.activeElement
          if (e === document.body) return '(ninguno)'
          const card = e.closest('article')?.querySelector('h2')?.innerText
          return (e.innerText.trim() || e.placeholder || e.tagName).slice(0, 60) + (card ? ' en "' + card + '"' : '')
        })()`)
        return { out: `tecla ${key}; foco: ${focus}` }
      },
      async expect({ role, name, in: card }) {
        const what = label(role, name, card)
        await until(async () => (await matches(role, name, card)).length > 0, what, 5000).catch(async (e) => {
          throw new Error(`${e.message}. Página:\n${await lines()}`)
        })
        return { out: `OK ${what}` }
      },
      async 'expect-text'({ value, in: card }) {
        if (typeof value !== 'string' || !value) throw new Error('usa --value "<línea completa>"')
        await until(async () => (await visible(card)).includes(value), `texto "${value}"`, 5000).catch(async (e) => {
          throw new Error(`${e.message}. Texto visible:\n${(await visible(card)).join('\n')}`)
        })
        return { out: `OK texto "${value}"${card === undefined ? '' : ` en "${card}"`}` }
      },
      async 'expect-cards'({ titles }) {
        if (typeof titles !== 'string') throw new Error('usa --titles "<título>, <título>"; con "" espera ninguna')
        const wanted = titles ? titles.split(',').map((t) => t.trim()) : []
        await until(async () => JSON.stringify(await cards()) === JSON.stringify(wanted), `tarjetas [${wanted.join(', ')}]`, 5000).catch(
          async (e) => {
            throw new Error(`${e.message}. Hay [${(await cards()).join(', ')}]`)
          },
        )
        return { out: `OK ${wanted.length} tarjetas: [${wanted.join(', ')}]` }
      },
      async 'expect-popup'({ url: wanted }) {
        try {
          await until(async () => opened.length > 0 && (await popups()).length > 0, `pestaña ${wanted}`)
          if (opened.length !== 1 || opened[0] !== wanted) throw new Error(`se esperaba ${wanted}; se abrió ${opened.join(', ')}`)
          return { out: `OK pestaña nueva ${opened[0]} (cerrada)` }
        } finally {
          opened.length = 0
          for (const t of await popups()) await cdp.send('Target.closeTarget', { targetId: t.targetId })
        }
      },
      async style({ selector, prop }) {
        const v = await evaluate(
          `(() => { const e = document.querySelector(${JSON.stringify(selector)}); return e && getComputedStyle(e).getPropertyValue(${JSON.stringify(prop)}) })()`,
        )
        if (v === null) throw new Error(`no existe ${selector}`)
        return { out: v }
      },
      async overflow() {
        const [scroll, client] = await evaluate('[document.documentElement.scrollWidth, document.documentElement.clientWidth]')
        return { ok: scroll <= client, out: `scrollWidth=${scroll} clientWidth=${client}` }
      },
      async viewport({ width, height }) {
        if (!(Number(width) > 0 && Number(height) > 0)) throw new Error('usa --width <px> --height <px>')
        await setViewport(Number(width), Number(height))
        return { out: `viewport ${width}x${height}` }
      },
      async scheme({ value }) {
        if (!['light', 'dark'].includes(value)) throw new Error('--value admite light o dark')
        await setScheme(value)
        return { out: `prefers-color-scheme: ${value}` }
      },
      async reload({ data = 'ok' } = {}) {
        if (!['ok', 'error', 'pending'].includes(data)) throw new Error('--data admite ok, error o pending')
        const before = problems.splice(0)
        dataMode = data
        // Solo afecta a esta carga: el siguiente reload vuelve a los datos reales.
        if (data === 'ok') await page('Fetch.disable')
        else await page('Fetch.enable', { patterns: [{ urlPattern: '*/properties.json' }] })
        const marker = randomUUID()
        await evaluate(`window.__verifyMarker = ${JSON.stringify(marker)}`)
        await page('Page.reload')
        await until(() => evaluate('window.__verifyMarker === undefined').catch(() => false), 'recarga')
        await ready()
        return { out: [`página recargada (datos: ${data})`, ...before.map((p) => `consola antes de recargar: ${p}`)].join('\n') }
      },
      async reset() {
        await evaluate('localStorage.clear()')
        await setViewport(1280, 900)
        await setScheme('light')
        const { out } = await commands.reload() // incluye los errores de consola previos
        return { out: `estado base: sin favoritos ni filtros, 1280x900, tema claro\n${out}` }
      },
      async stop() {
        return { out: `cerrando; evidencia=${evidence}` }
      },
    }

    await page('Page.navigate', { url })
    await ready()

    control = http.createServer(async (req, res) => {
      let body = ''
      for await (const c of req) body += c
      const name = req.url.slice(1)
      let result
      try {
        if (!Object.hasOwn(commands, name)) throw new Error(`comando desconocido: ${name}`)
        result = { ok: true, ...(await commands[name](JSON.parse(body || '{}'))) }
      } catch (e) {
        result = { ok: false, out: `ERROR: ${e.message}` }
      }
      const { session: _s, ...params } = JSON.parse(body || '{}')
      const flags = Object.entries(params).map(([k, v]) => ` --${k} ${JSON.stringify(v)}`).join('')
      fs.appendFileSync(path.join(evidence, 'transcript.txt'), `$ verify ${name}${flags}\n${result.out}\n[exit ${result.ok ? 0 : 1}]\n\n`)
      res.end(JSON.stringify(result), () => name === 'stop' && shutdown())
    })
    await new Promise((resolve, reject) => control.once('error', reject).listen(SOCK, resolve))
    console.log(`READY ${url} session=${session}\nevidencia=${evidence}`)
  } catch (e) {
    console.error(`ERROR: ${e.message}`)
    await shutdown(1)
  }
}

if (!command) fail('falta el comando; consulta SKILL.md')
if (command === 'launch') await launch()
else {
  // `wait` bloquea hasta que launch esté listo, para no sondear a mano.
  const result =
    command === 'wait'
      ? await until(() => call('doctor').catch(() => null), `la sesión "${session}"`, 30000).catch((e) => fail(e.message))
      : await call(command, args).catch(() => fail(`no hay ninguna sesión "${session}" activa. Ejecuta launch.`))
  if (command === 'stop') await until(() => !fs.existsSync(SOCK), 'el cierre', 15000).catch((e) => fail(e.message))
  console.log(result.out)
  process.exit(result.ok ? 0 : 1)
}
