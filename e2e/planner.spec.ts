import { test, expect } from "@playwright/test";
test('complete backup can be restored after a new trip is created',async({page})=>{await page.goto('/settings');const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Backup complet',exact:true}).click();const download=await downloadEvent;const path=await download.path();expect(path).toBeTruthy();await page.goto('/planner');await page.getByRole('button',{name:'Călătorie nouă',exact:true}).click();await page.getByLabel('Numele călătoriei').fill('Temporary trip');await page.getByRole('button',{name:'Creează călătoria'}).click();await expect(page.locator('.planner-stop')).toHaveCount(0);await page.goto('/settings');await page.locator('input[type=file]').setInputFiles(path!);await page.getByRole('button',{name:'Restaurează acum'}).click();await page.goto('/planner');await expect(page.locator('.planner-stop')).toHaveCount(4);});
test("all 22 pages render without runtime errors", async ({ page }) => {
  test.setTimeout(90000); // This smoke test performs 22 complete navigations.
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "/",
    "/planner",
    "/destinations",
    "/itinerary",
    "/map",
    "/accommodation",
    "/transport",
    "/experiences",
    "/diving",
    "/trekking",
    "/beaches",
    "/food",
    "/budget",
    "/gear",
    "/packing",
    "/work",
    "/weather",
    "/documents",
    "/journal",
    "/gallery",
    "/bucket",
    "/settings",
  ]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.getByText("Ceva nu a mers cum trebuie.")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
test("expense CRUD persists and removal can be undone", async ({ page }) => {
  await page.goto("/budget");
  await page.getByRole("button", { name: "Cheltuială", exact: true }).click();
  await page.getByLabel("Nume / titlu").fill("Browser test ferry");
  await page.getByLabel("Cost estimat", { exact: true }).fill("120");
  await page.getByLabel("Cost real total").fill("100");
  await page.getByRole("button", { name: "Salvează modificările" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("cell", { name: "Browser test ferry expense" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Șterge Browser test ferry" }).click();
  await page.getByRole("button", { name: "Șterge", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Browser test ferry expense" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Anulează", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Browser test ferry expense" }),
  ).toBeVisible();
});
test("trip duration and linked accommodation can be recalculated", async ({
  page,
}) => {
  await page.goto("/planner");
  await page
    .getByRole("button", { name: "Editează Koh Samui", exact: true })
    .click();
  await page.getByLabel("Nopți", { exact: true }).fill("8");
  await page.getByRole("button", { name: "Salvează modificările" }).click();
  await expect(page.locator(".planner-stop").nth(1)).toContainText(
    "2027-06-09",
  );
  await page.getByRole("button", { name: "Sincronizează cazările" }).click();
  await page.goto("/accommodation");
  await expect(page.getByText("Compară · 8 nopți")).toBeVisible();
});
test("selected gear packing and theme persist", async ({ page }) => {
  await page.goto("/packing");
  const check = page.getByRole("checkbox", {
    name: "Împachetat UGREEN Nexode 20.000 mAh 130W",
  });
  await check.check();
  await page.reload();
  await expect(check).toBeChecked();
  await page.goto("/settings");
  await page.getByLabel("Temă", { exact: true }).selectOption("dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
test("invalid form is rejected and ICS download is produced", async ({
  page,
}) => {
  await page.goto("/itinerary");
  await page.getByRole("button", { name: "Activitate", exact: true }).click();
  await page.getByRole("button", { name: "Salvează modificările" }).click();
  await expect(page.getByText("Introdu un nume.")).toBeVisible();
  await page.getByRole("button", { name: "Renunță", exact: true }).click();
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export calendar" }).click();
  expect((await dl).suggestedFilename()).toBe("thailand.ics");
});
test("mobile navigation and main pages do not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/",
    "/planner",
    "/budget",
    "/itinerary",
    "/packing",
    "/settings",
  ]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route,
    ).toBe(true);
  }
  await page.goto("/");
  await expect(page.locator(".sidebar")).not.toBeInViewport();
  await page.getByRole("button", { name: "Mai multe", exact: true }).click();
  await expect(page.locator(".sidebar")).toBeInViewport();
  await page
    .getByRole("link", { name: "Buget & cheltuieli", exact: true })
    .click();
  await expect(page.locator("main h1")).toContainText("Mai multe amintiri");
  await page.screenshot({
    path: "test-results/mobile-budget.png",
    fullPage: true,
  });
});
test("uploaded photo survives reload with local metadata", async ({ page }) => {
  await page.goto("/gallery");
  await page
    .locator("input[type=file]")
    .setInputFiles("public/images/phangan.webp");
  await expect(
    page.getByText("Fotografii salvate pe dispozitiv"),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator(".gallery-card img")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(page.locator(".gallery-card")).toContainText("phangan");
});
