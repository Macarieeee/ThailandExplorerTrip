import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const assets = [
  ["Phaeng Waterfall 4.jpg", "phaeng"],
  ["Pad Thai 2018-06-03 (1).jpg", "pad-thai"],
  ["Diving boat at Koh Tao, Thailand 1075.jpg", "diving-tao"],
];
for (const [title, name] of assets) {
  const file = title.replaceAll(" ", "_");
  const hash = createHash("md5").update(file).digest("hex");
  const url = `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${encodeURIComponent(file)}`;
  execFileSync(
    "curl.exe",
    [
      "-4",
      "-L",
      "--fail",
      "--silent",
      "--show-error",
      url,
      "-o",
      `assets/originals/${name}.jpg`,
    ],
    { stdio: "inherit" },
  );
  console.log(name);
}
