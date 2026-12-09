import { test, expect } from "@playwright/test";

test("health overview supports English and dark mode", async ({ page }) => {
  await page.goto("/health-safety");
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("thailand-planner-v1")!);
    db.settings.theme = "dark";
    db.settings.language = "en";
    localStorage.setItem("thailand-planner-v1", JSON.stringify(db));
  });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Health Overview", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "test-results/health-dark-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("public health backup roundtrips and rejects unknown versions", async ({
  page,
}) => {
  await page.goto("/health-safety?section=hydration");
  await page.getByRole("button", { name: "330 ml", exact: true }).click();
  await page
    .getByRole("button", { name: "Setări sănătate", exact: true })
    .click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON", exact: true }).click();
  const file = await event;
  const path = await file.path();
  expect(path).toBeTruthy();
  await page.evaluate(() => localStorage.removeItem("thailand-health-v2"));
  await page.reload();
  await page.locator("input[type=file]").setInputFiles(path!);
  await page.getByRole("button", { name: "Confirmă importul" }).click();
  await expect(
    page.getByText("Backup importat", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hidratare", exact: true }).click();
  await expect(page.locator(".health-bottle strong")).toHaveText("330");
  await page
    .getByRole("button", { name: "Setări sănătate", exact: true })
    .click();
  const before = await page.evaluate(() =>
    localStorage.getItem("thailand-health-v2"),
  );
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"version":999}'),
    });
  await page.getByRole("button", { name: "Confirmă importul" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("thailand-health-v2")),
  ).toBe(before);
});

test("all health sections render on desktop and mobile, with real photo assets", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/health-safety");
  await expect(
    page.getByRole("heading", { name: "Health & Safety Center" }),
  ).toBeVisible();
  await expect(page.locator(".health-hero img")).toBeVisible();
  expect(
    await page
      .locator(".health-hero img")
      .evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/health-desktop.png",
    fullPage: true,
  });
  for (const section of [
    "water",
    "hydration",
    "food",
    "meal",
    "kit",
    "vaccine",
    "risks",
    "symptom",
    "adventure",
    "facility",
    "insurance",
    "emergency",
    "settings",
  ]) {
    await page.goto(`/health-safety?section=${section}`);
    await expect(
      page.locator(".health-tabs [aria-current=page]"),
    ).toBeVisible();
    await expect(page.locator(".health-page")).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/health-safety");
  await expect(page.locator(".health-feature")).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/health-mobile.png",
    fullPage: true,
  });
  await page.locator('.bottom-nav a[href*="section=emergency"]').click();
  await expect(page.locator('a[href="tel:1669"]')).toBeVisible();
  expect(errors).toEqual([]);
});
test("hydration CRUD survives reload and costs update one expense", async ({
  page,
}) => {
  await page.goto("/health-safety?section=hydration");
  await page.getByRole("button", { name: "250 ml", exact: true }).click();
  await expect(page.locator(".health-bottle strong")).toHaveText("250");
  await page.reload();
  await expect(page.locator(".health-bottle strong")).toHaveText("250");
  await page
    .locator(".health-record")
    .first()
    .getByRole("button", { name: "Editează", exact: true })
    .click();
  await page.getByLabel("Cantitate (ml)").fill("330");
  await page.getByLabel("Cost real", { exact: true }).fill("5");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvează", exact: true })
    .click();
  await expect(page.locator(".health-bottle strong")).toHaveText("330");
  const budget = page.getByRole("button", {
    name: "Adaugă / actualizează cheltuiala publică",
  });
  await budget.click();
  await budget.click();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("thailand-planner-v1")!).records.filter(
          (r: { details: Record<string, string> }) => r.details.healthEntryId,
        ).length,
    ),
  ).toBe(1);
  await page
    .locator(".health-record")
    .first()
    .getByRole("button", { name: "Șterge", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirmă ștergerea" }).click();
  await expect(page.locator(".health-bottle strong")).toHaveText("0");
});
test("private symptoms stay out of public storage and disappear in memory mode on reload", async ({
  page,
}) => {
  await page.goto("/health-safety?section=symptom");
  await page.getByRole("button", { name: "Adaugă", exact: true }).click();
  await page
    .getByLabel("Titlu", { exact: true })
    .fill("Private browser symptom");
  await page.getByLabel("Severitate percepută 1–10").fill("8");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvează", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Private browser symptom" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      JSON.stringify(localStorage).includes("Private browser symptom"),
    ),
  ).toBe(false);
  await expect(page.locator(".health-record [role=alert]")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Private browser symptom" }),
  ).toHaveCount(0);
});
test("vault unlock, encrypted reload, deletion and settings work", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto("/health-safety?section=settings");
  await page
    .getByLabel("Parolă", { exact: true })
    .fill("browser private vault password");
  await page
    .getByRole("button", { name: "Activează / deblochează seiful" })
    .click();
  await expect(
    page.getByText("Seif deblocat · salvare criptată activă", { exact: true }),
  ).toBeVisible({ timeout: 20000 });
  await page
    .getByRole("button", { name: "Jurnal de simptome", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Jurnal privat de simptome",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Adaugă", exact: true }).click();
  await page
    .getByLabel("Titlu", { exact: true })
    .fill("Encrypted browser marker");
  await page.getByLabel("Severitate percepută 1–10").fill("2");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvează", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 20000 });
  expect(
    await page.evaluate(() =>
      localStorage
        .getItem("thailand-health-vault-v1")
        ?.includes("Encrypted browser marker"),
    ),
  ).toBe(false);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Encrypted browser marker" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Setări sănătate", exact: true })
    .click();
  await page
    .getByLabel("Parolă", { exact: true })
    .fill("browser private vault password");
  await page
    .getByRole("button", { name: "Activează / deblochează seiful" })
    .click();
  await expect(
    page.getByText("Seif deblocat · salvare criptată activă", { exact: true }),
  ).toBeVisible({ timeout: 20000 });
  await page
    .getByRole("button", { name: "Jurnal de simptome", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Encrypted browser marker" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Setări sănătate", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Șterge toate datele medicale private" })
    .click();
  await page
    .getByRole("button", { name: "Șterge definitiv", exact: true })
    .click();
  expect(
    await page.evaluate(() => localStorage.getItem("thailand-health-vault-v1")),
  ).toBeNull();
});
test("medical products reuse gear IDs and selected products are reflected in packing", async ({
  page,
}) => {
  await page.goto("/health-safety?section=kit");
  const before = await page.evaluate(() => {
    const raw = localStorage.getItem("thailand-planner-v1");
    return raw ? JSON.parse(raw).records.length : 0;
  });
  const item = page.locator(".health-products article").filter({
    has: page.getByRole("heading", {
      name: "Săruri de rehidratare orală",
      exact: true,
    }),
  });
  await item.getByLabel("Selectează pentru bagaje & buget").check();
  await item.getByLabel("Împachetat", { exact: true }).check();
  const values = await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("thailand-planner-v1")!);
    return {
      count: db.records.length,
      items: db.records.filter(
        (r: { details: Record<string, string> }) =>
          r.details.healthProduct === "Săruri de rehidratare orală",
      ),
      budget: db.trips[0].budget,
      gearBudget: db.trips[0].gearBudget,
    };
  });
  expect(values.items).toHaveLength(1);
  expect(values.items[0].packed).toBe(true);
  expect(values.budget).toBe(13000);
  expect(values.gearBudget).toBe(1550);
  if (before) expect(values.count).toBe(before);
});
