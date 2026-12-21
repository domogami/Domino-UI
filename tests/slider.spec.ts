import { expect, test } from "@playwright/test";

test("the slider controls the pen preview and reaches both ends of the ruler", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/#component/slider");
  const demo = page.locator(".playground-canvas");
  const slider = demo.getByRole("slider", { name: "Pen size" });
  const thumb = demo.locator(".dm-slider__thumb");
  const stroke = demo.locator(".demo-stack > svg");
  const checkValue = async (value: number) => {
    await expect(slider).toHaveValue(String(value));
    await expect(slider).toHaveAttribute("aria-valuetext", value + " px");
    await expect(demo.locator("output")).toHaveText(value + " px");
    await expect(stroke).toHaveAttribute("stroke-width", String(value));
    const fraction = await thumb.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const rule = el.parentElement!.getBoundingClientRect();
      return (box.left + box.width / 2 - rule.left) / rule.width;
    });
    expect(fraction).toBeCloseTo((value - 1) / 10);
  };
  await checkValue(5);
  await expect(demo.locator(".dm-slider__tick")).toHaveCount(21);
  await expect(demo.locator(".dm-slider__tick[data-filled]")).toHaveCount(9);
  await slider.scrollIntoViewIfNeeded();
  const bounds = (await slider.boundingBox())!;
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  const center = { x: bounds.width / 2, y: bounds.height / 2 };
  if (hasTouch) await slider.tap({ position: center });
  else await slider.click({ position: center });
  await checkValue(6);
  await slider.press("ArrowRight");
  await checkValue(6.5);
  await slider.press("Home");
  await checkValue(1);
  await expect(
    demo.getByRole("button", { name: "Decrease pen size" }),
  ).toBeDisabled();
  await expect(thumb).toHaveCSS("outline-style", "solid");
  await slider.press("End");
  await checkValue(11);
  await expect(
    demo.getByRole("button", { name: "Increase pen size" }),
  ).toBeDisabled();
  await expect(demo.locator(".dm-slider__tick[data-filled]")).toHaveCount(21);
  await expect(slider).toBeFocused();
  await demo.getByRole("button", { name: "Decrease pen size" }).press("Enter");
  await checkValue(10.5);
  await demo.getByRole("button", { name: "Increase pen size" }).press("Space");
  await checkValue(11);
});

test("the slider keeps one flat ink shape during drag and stays still with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/#component/slider");
  const slider = page.getByRole("slider", { name: "Pen size" });
  const thumb = page.locator(".dm-slider__thumb");
  const artwork = thumb.locator("svg > *");
  await expect(slider).toBeVisible();
  await expect(artwork).toHaveCount(1);
  await expect(artwork).toHaveClass("dm-slider__disc");
  await page.evaluate(() => document.fonts.ready);
  await slider.scrollIntoViewIfNeeded();
  const ruler = page.locator(".dm-slider__ruler");
  const { x, y, width, height } = (await ruler.boundingBox())!;
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.mouse.move(x + width * 0.35, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.8, y + height / 2, { steps: 4 });
    await expect(slider).toHaveCSS("opacity", "0");
    await expect(thumb).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(artwork).toHaveCount(1);
    await expect(artwork).toHaveCSS("filter", "none");
    await expect(artwork).toHaveCSS(
      "fill",
      await ruler
        .locator(".dm-slider__fill")
        .evaluate((line) => getComputedStyle(line).stroke),
    );
    await expect(slider).toHaveValue("9");
    if (reducedMotion === "reduce") {
      await expect(thumb).toHaveCSS("transform", "none");
    } else {
      await expect(thumb).toHaveCSS(
        "transform",
        "matrix(1.09, 0, 0, 1.09, 0, 0)",
      );
    }
    await page.mouse.up();
    await expect(thumb).toHaveCSS("transform", "none");
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("forced colors keep the native slider visible and operable", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Forced colors emulation requires Chromium.",
  );
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/#component/slider");
  const slider = page.getByRole("slider", { name: "Pen size" });
  await expect(slider).toHaveCSS("opacity", "1");
  await expect(page.locator(".dm-slider__ruler")).toBeHidden();
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("4.5");
});
