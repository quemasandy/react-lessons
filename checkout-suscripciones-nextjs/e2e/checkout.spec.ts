import { expect, test, type Page } from "@playwright/test";
import { TARJETA_APROBADA, TARJETA_RECHAZADA } from "./tarjetas";

// Un correo distinto en cada ejecución, para no chocar con datos de antes.
const correoNuevo = (nombre: string) => `${nombre}.${Date.now()}@ejemplo.com`;

async function pagarCon(page: Page, numero: string) {
  await page.getByLabel("Titular").fill("Ana Prueba");
  await page.getByLabel("Número de tarjeta").fill(numero);
  await page.getByLabel("Vencimiento").fill("12/39");
  await page.getByLabel("CVC").fill("123");
  await page.getByRole("button", { name: /^Pagar/ }).click();
}

// Recorre el camino de un cliente desde los planes hasta que la suscripción
// queda activa: lo usan varias pruebas como punto de partida.
async function suscribirse(page: Page, plan: "Básico" | "Pro" | "Equipo", correo: string) {
  await page.goto("/planes");
  await page.getByRole("link", { name: `Elegir ${plan}` }).click();
  await expect(page.getByRole("heading", { name: `Plan ${plan}` })).toBeVisible();
  await page.getByLabel("Nombre").fill("Ana Prueba");
  await page.getByLabel("Correo").fill(correo);
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(page).toHaveURL(/\/pago-simulado\//);
  await pagarCon(page, TARJETA_APROBADA);
  await expect(page).toHaveURL(/\/checkout\/exito/);
  // El plan se activa cuando llega el webhook; la página se refresca sola.
  await expect(page.getByText(`Tu plan ${plan} está activo.`)).toBeVisible({ timeout: 15_000 });
}

test("la portada lleva a los planes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver los planes" }).click();
  await expect(page).toHaveURL("/planes");
  await expect(page.getByRole("heading", { name: "Planes" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("el formulario de checkout valida en el servidor", async ({ page }) => {
  await page.goto("/checkout/pro");
  await page.getByLabel("Nombre").fill("A");
  await page.getByLabel("Correo").fill("sin-arroba");
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(page.getByText("Escribe tu nombre (al menos 2 letras).")).toBeVisible();
  await expect(page.getByText(/Escribe un correo válido/)).toBeVisible();
  // Lo escrito se conserva tras el error.
  await expect(page.getByLabel("Nombre")).toHaveValue("A");
});

test("un pago rechazado se puede reintentar con otra tarjeta", async ({ page }) => {
  await page.goto("/checkout/basico");
  await page.getByLabel("Nombre").fill("Beto Prueba");
  await page.getByLabel("Correo").fill(correoNuevo("beto"));
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(page).toHaveURL(/\/pago-simulado\//);

  await pagarCon(page, "4242");
  await expect(page.getByText("El número debe tener entre 13 y 19 dígitos.")).toBeVisible();

  await pagarCon(page, TARJETA_RECHAZADA);
  await expect(page.getByText("El banco rechazó el pago. Prueba con otra tarjeta.")).toBeVisible();

  await pagarCon(page, TARJETA_APROBADA);
  await expect(page).toHaveURL(/\/checkout\/exito/);
  await expect(page.getByText("Tu plan Básico está activo.")).toBeVisible({ timeout: 15_000 });
});

test("en la cuenta se cambia, se cancela y se reanuda el plan", async ({ page }) => {
  const correo = correoNuevo("ana");
  await suscribirse(page, "Pro", correo);

  await page.getByRole("link", { name: "Ir a mi cuenta" }).click();
  await expect(page).toHaveURL("/cuenta");
  const resumen = page.locator("dl");
  await expect(resumen).toContainText("Pro");
  await expect(resumen).toContainText("Activa");

  // Cambio de plan: el clic que usa useOptimistic.
  await page.getByRole("button", { name: "Cambiar a Equipo" }).click();
  await expect(page.getByText("Listo, ahora estás en el plan Equipo.")).toBeVisible();
  await expect(resumen).toContainText("Equipo");
  await page.reload();
  await expect(page.locator("dl")).toContainText("Equipo");

  // Cancelar al final del periodo y reanudar.
  await page.getByRole("button", { name: "Cancelar al final del periodo" }).click();
  await expect(page.getByText(/no se renovará/)).toBeVisible();
  await page.getByRole("button", { name: "Reanudar mi plan" }).click();
  await expect(page.getByText("Listo, tu plan seguirá renovándose.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancelar al final del periodo" })).toBeVisible();

  // Un correo con plan activo no puede pagar un segundo plan.
  await page.goto("/checkout/basico");
  await page.getByLabel("Nombre").fill("Ana Prueba");
  await page.getByLabel("Correo").fill(correo);
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(page.getByText(/ya tiene un plan activo/)).toBeVisible();

  // Cancelar ahora, con confirmación.
  await page.goto("/cuenta");
  await page.getByRole("button", { name: "Cancelar ahora" }).click();
  await page.getByRole("button", { name: "Sí, cancelar ahora" }).click();
  await expect(page.getByText("Tu plan está cancelado.")).toBeVisible();
});

test("cerrar sesión y volver a entrar con el correo", async ({ page }) => {
  const correo = correoNuevo("cami");
  await suscribirse(page, "Básico", correo);

  await page.goto("/cuenta");
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/cuenta");
  await expect(page).toHaveURL("/cuenta/ingresar");
  await page.getByLabel("Correo").fill("nadie@ejemplo.com");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText(/No hay ninguna cuenta con ese correo/)).toBeVisible();

  await page.getByLabel("Correo").fill(correo);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/cuenta");
  await expect(page.locator("dl")).toContainText("Básico");
});
