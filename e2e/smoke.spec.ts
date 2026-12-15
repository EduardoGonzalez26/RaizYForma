import { expect, test } from "@playwright/test";

test("la home muestra la entrada al portal", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Portal de expedientes" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Acceso al panel" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Raíz y Forma" }),
  ).toBeVisible();
});

test("el health check responde ok", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body).toMatchObject({
    status: "ok",
    service: "raiz-y-forma",
  });
  expect(typeof body.timestamp).toBe("string");
});

test("el panel redirige al login sin sesión", async ({ page }) => {
  await page.goto("/panel/expedientes");

  await expect(page).toHaveURL(/\/panel\/login$/);
  await expect(
    page.getByRole("heading", { name: "Acceso al panel" }),
  ).toBeVisible();
});

test("el tabulador del panel redirige al login sin sesión", async ({
  page,
}) => {
  await page.goto("/panel/tabulador");

  await expect(page).toHaveURL(/\/panel\/login$/);
  await expect(
    page.getByRole("heading", { name: "Acceso al panel" }),
  ).toBeVisible();
});

test("el login muestra el formulario", async ({ page }) => {
  await page.goto("/panel/login");

  await expect(page.getByLabel("Correo electrónico")).toBeVisible();
  await expect(page.getByLabel("Contraseña")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ingresar" })).toBeVisible();
});

test("un enlace de captura inválido muestra aviso", async ({ page }) => {
  await page.goto("/c/token-invalido");

  await expect(
    page.getByRole("heading", { name: "Enlace no disponible" }),
  ).toBeVisible();
});
