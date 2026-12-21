import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { setupWorker } from 'msw/browser'
import { handlers } from './mocks/handlers'
import App from './App'
import './styles/main.css'
import './styles/store.css'
import './styles/pages.css'

const root = createRoot(document.getElementById('root')!)
// El build también es una demo. Esperamos a MSW para que el primer loader
// jamás compita con el registro del service worker.
async function start() {
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true })
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
start().catch((error) => {
  console.error(error)
  root.render(
    <main className="page wrap">
      <h1>Store unavailable</h1>
      <p>This demo needs browser storage and service workers. Open it on localhost or HTTPS.</p>
      <button className="button solid" onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>,
  )
})
