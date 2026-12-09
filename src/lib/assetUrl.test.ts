import { afterEach, expect, it, vi } from "vitest";
import { assetUrl } from "./assetUrl";
afterEach(() => vi.unstubAllEnvs());
it("resolves saved image paths under the GitHub Pages project", () => {
  vi.stubEnv("BASE_URL", "/ThailandExplorerTrip/");
  expect(assetUrl("/images/phangan.webp")).toBe("/ThailandExplorerTrip/images/phangan.webp");
  expect(assetUrl("https://example.com/photo.jpg")).toBe("https://example.com/photo.jpg");
  expect(assetUrl("blob:local-photo")).toBe("blob:local-photo");
  expect(assetUrl("/ThailandExplorerTrip/images/phangan.webp")).toBe("/ThailandExplorerTrip/images/phangan.webp");
});
