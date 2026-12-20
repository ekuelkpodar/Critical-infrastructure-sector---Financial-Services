import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Every navigation entry plus representative detail pages: each must render a heading and no error state.
const SEGMENTS = ["depository-institutions", "credit-unions", "insurance", "capital-markets", "investment-management", "payment-systems", "financial-market-utilities", "consumer-commercial-credit", "housing-finance"];
const ROUTES = ["/", "/overview", "/ecosystem", "/atlas", "/graph", "/cross-sector", "/segments", ...SEGMENTS.map((s) => `/segments/${s}`), "/industries", "/instruments", "/institutions",
  "/organizations", "/financial-flows", "/dependencies", "/statistics", "/stability", "/economy", "/technology", "/cyber", "/cyber-defense", "/safeguards", "/physical-security", "/incidents",
  "/regulations", "/business-continuity", "/resilience", "/simulation", "/research", "/emerging-tech", "/academy", "/reports", "/data", "/integrations", "/assistant", "/assessment", "/account",
  "/admin", "/search?q=repo", "/browse/security", "/industries/5221", "/instruments/repurchase-agreement", "/institutions/community-bank", "/dependencies/electric-power",
  "/safeguards/risk-based-capital", "/regulations/ffiec-cat", "/cyber-defense/board-cyber-oversight", "/incidents/global-financial-crisis-2008", "/business-continuity/business-continuity-planning",
  "/academy/intro-financial-services-sector", "/ecosystem/depository-credit", "/technology/core-banking-system", "/cyber/ransomware"];

for (const route of ROUTES) {
  test(`renders ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    await expect(page.getByText("data service is not reachable")).toHaveCount(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("unknown records show a not-found page, not an error", async ({ page }) => {
  await page.goto("/instruments/not-a-real-instrument");
  await expect(page.getByText(/not found|could not be found|doesn’t exist|does not exist/i).first()).toBeVisible();
});

for (const route of ["/overview", "/instruments/repurchase-agreement", "/financial-flows", "/cyber-defense", "/regulations/ffiec-cat", "/assessment", "/academy/intro-financial-services-sector", "/data", "/atlas", "/integrations"]) {
  for (const theme of ["light", "dark"] as const) {
    test(`no serious accessibility violations on ${route} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("atlas.theme", t), theme);
      await page.goto(route);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForTimeout(1200);                       // let charts and the map finish their first paint
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".maplibregl-map").exclude("[data-nextjs-dev-overlay]").exclude("nextjs-portal").analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
    });
  }
}
