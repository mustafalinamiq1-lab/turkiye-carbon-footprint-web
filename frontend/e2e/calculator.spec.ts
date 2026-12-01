import { test, expect } from "@playwright/test";

test.describe("KarbonTR Pro SaaS E2E", () => {
  test("switches language TR <-> EN, loads persona, and runs What-If waterfall", async ({
    page,
  }) => {
    await page.goto("/");

    // Sidebar brand & default Turkish view
    await expect(page.getByText("KarbonTR").first()).toBeVisible();
    await expect(page.getByText(/Yıllık Toplam Ayak İzi/i)).toBeVisible();

    // Switch to English
    await page.getByRole("button", { name: "Switch language" }).click();
    await expect(page.getByText(/Annual Total Footprint/i)).toBeVisible();

    // Load Izmir Flyer Persona -> footprint updates to ~12.22 t
    await page.getByRole("button", { name: /Izmir Flyer/i }).click();
    await expect(page.getByText(/12\.22/).first()).toBeVisible();

    // Open What-If Lab and toggle first recommendation
    await page.getByRole("button", { name: /What-If Lab/i }).click();
    await expect(page.getByText(/Reduction Waterfall/i)).toBeVisible();
    await page.getByRole("checkbox").first().click();
    await expect(page.getByText(/actions applied/i)).toBeVisible();
  });

  test("opens Audit Ledger slide-over drawer and explores Factor Registry", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: /Hesaplama Dökümü/i }).click();
    await page.locator("tbody tr").first().click();
    await expect(page.getByText(/Faktör & Kaynak İnceleyici/i)).toBeVisible();

    await page.getByRole("button", { name: "Close inspector" }).click();
    await page.getByRole("button", { name: /Faktör Defteri/i }).click();
    await expect(page.getByText(/electricity_tr_consumption_lv/i)).toBeVisible();
  });
});
