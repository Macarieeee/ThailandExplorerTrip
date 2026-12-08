import { chromium } from "playwright";
import { writeFile, readFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const page = await browser.newPage();
await page.goto("http://127.0.0.1:5173/");
for (const name of process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["samui", "phangan", "panorama"]) {
  const source =
    "data:image/jpeg;base64," +
    (await readFile(`assets/originals/${name}.jpg`)).toString("base64");
  const encoded = await page.evaluate(
    async ({ name, source }) => {
      const img = new Image();
      img.src = source;
      await img.decode();
      const scale = Math.min(
        1,
        (name === "panorama" ? 2400 : 1200) / img.naturalWidth,
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/webp", 0.86).split(",")[1];
    },
    { name, source },
  );
  await writeFile(`public/images/${name}.webp`, Buffer.from(encoded, "base64"));
}
await browser.close();
