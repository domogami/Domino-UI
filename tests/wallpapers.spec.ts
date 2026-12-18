import { expect, test } from "@playwright/test";

test("Nightfold is searchable and reveals the right cover without changing the selected scene", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog");
  await search.getByRole("textbox").fill("Nightfold");
  await search.locator('a[href="#wallpapers"]').click();
  await expect(page).toHaveTitle("Wallpapers · Domino UI");

  const stage = page.getByRole("region", { name: "Wallpaper preview" });
  const picture = stage.locator("img");
  const slider = stage.getByRole("slider");
  await expect(picture).toHaveCSS("object-position", "100% 50%");
  const ratio = () =>
    picture.evaluate((img) => img.clientWidth / img.clientHeight);
  await expect.poll(ratio).toBeCloseTo(5459 / 3840, 2);
  await stage.getByRole("button", { name: "Fold wallpaper" }).click();
  await expect.poll(ratio).toBeCloseTo(2639 / 3840, 2);
  await page.getByRole("button", { name: "Preview Sleep" }).click();
  await expect(picture).toHaveAttribute("src", /sleep\.svg$/);
  await expect(slider).toHaveValue("0");
  await slider.press("End");
  await expect(slider).toHaveValue("100");
  await stage.getByRole("button", { name: "Next wallpaper" }).click();
  await expect(stage.getByRole("heading")).toHaveText("Fitness");
  const download = page.waitForEvent("download");
  await stage.getByRole("link", { name: /Fitness Cover PNG/ }).click();
  expect((await download).suggestedFilename()).toBe("fitness-cover.png");
});

test("each wallpaper offers the matching source and full-size PNG pair", async ({
  page,
  request,
}) => {
  await page.goto("/#wallpapers");
  const tiles = page.getByRole("button", { name: /^Preview / });
  await expect(tiles).toHaveCount(13);
  const files = page
    .getByRole("region", { name: "Wallpaper preview" })
    .getByRole("link");
  for (const tile of await tiles.all()) {
    const source = await tile.locator("img").getAttribute("src");
    const stem = source!.replace(/\.svg$/, "");
    const svg = await request.get(source!);
    expect(await svg.text()).toContain('viewBox="0 0 951 669"');
    for (const [mode, width] of [
      ["cover", 2639],
      ["open", 5459],
    ] as const) {
      const response = await request.get(`${stem}-${mode}.png`);
      expect(response.headers()["content-type"]).toBe("image/png");
      const data = await response.body();
      expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([
        width,
        3840,
      ]);
    }
    await expect(files.nth(0)).toHaveAttribute("href", stem + "-cover.png");
    await expect(files.nth(1)).toHaveAttribute("href", stem + "-open.png");
    await expect(files.nth(2)).toHaveAttribute("href", source!);
    await page.getByRole("button", { name: "Next wallpaper" }).click();
  }
  const zip = await request.get("/wallpapers/nightfold.zip");
  expect((await zip.body()).toString("ascii", 0, 2)).toBe("PK");
});
