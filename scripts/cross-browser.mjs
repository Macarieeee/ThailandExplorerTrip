import { webkit, chromium } from "playwright";
const engines = [
  ["chromium", chromium, process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE],
  ["webkit", webkit, process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE],
];
for (const [name, type, path] of engines) {
  let browser;
  try {
    browser = await type.launch({ executablePath: path });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:5173/");
    await page.locator("main h1").waitFor();
    await page.goto("http://127.0.0.1:5173/budget");
    await page.getByRole("button", { name: "Cheltuială", exact: true }).click();
    await page.getByLabel("Nume / titlu").fill(`${name} verification`);
    await page.getByRole("button", { name: "Salvează modificările" }).click();
    await page.reload();
    await page
      .getByRole("cell", { name: `${name} verification expense` })
      .waitFor();
    console.log(JSON.stringify({ engine: name, passed: true, errors }));
  } catch (e) {
    console.log(
      JSON.stringify({ engine: name, passed: false, error: e.message }),
    );
    process.exitCode = 1;
  } finally {
    await browser?.close();
  }
}
