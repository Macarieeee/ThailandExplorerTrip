import { test, expect } from "@playwright/test";
test("installed PWA opens emergency numbers and saved contacts offline", async ({
  page,
  context,
}) => {
  await page.goto("/health-safety?section=emergency");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await page.getByRole("button", { name: "Adaugă", exact: true }).click();
  await page.getByLabel("Titlu", { exact: true }).fill("Offline contact");
  await page.getByLabel("Telefon", { exact: true }).fill("+40123456789");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvează", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('a[href="tel:1669"]')).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Offline contact" }),
  ).toBeVisible();
  await expect(page.locator('a[href="tel:+40123456789"]')).toBeVisible();
  await page
    .getByRole("button", { name: "Privire de ansamblu", exact: true })
    .click();
  await expect(page.locator(".health-hero img")).toBeVisible();
  expect(
    await page
      .locator(".health-hero img")
      .evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
  ).toBe(true);
});
