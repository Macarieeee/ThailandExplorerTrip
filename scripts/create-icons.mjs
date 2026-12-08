import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const page = await browser.newPage();
await page.goto("http://127.0.0.1:5173/");
for (const size of [192, 512]) {
  const image = await page.evaluate(async (size) => {
    const img = new Image();
    img.src = "/icon.svg";
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    canvas.getContext("2d").drawImage(img, 0, 0, size, size);
    return canvas.toDataURL("image/png").split(",")[1];
  }, size);
  await writeFile(`public/icon-${size}.png`, Buffer.from(image, "base64"));
}
await browser.close();
