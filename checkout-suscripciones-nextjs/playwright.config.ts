import { defineConfig, devices } from "@playwright/test";

// Pruebas de punta a punta: Playwright abre un navegador real contra la app
// compilada (npm run build && npm start) y recorre el flujo como un cliente.
const puerto = 3100;

export default defineConfig({
  testDir: "./e2e",
  // Las pruebas comparten un mismo servidor y una misma "base de datos".
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${puerto}`,
    trace: "retain-on-failure",
    locale: "es-EC",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${puerto}`,
    url: `http://localhost:${puerto}/planes`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: {
      // Valores solo para las pruebas: modo simulado y datos en una carpeta aparte.
      PAGOS_PROVEEDOR: "simulado",
      // Los webhooks simulados van a este mismo servidor, aunque .env.local
      // tenga otra APP_URL (las variables del proceso ganan a los archivos .env).
      APP_URL: `http://localhost:${puerto}`,
      SESSION_SECRET: "secreto-solo-para-las-pruebas-e2e",
      DATA_DIR: ".data/e2e",
    },
  },
});
