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
  await slider.press("End");
  await checkValue(11);
  await expect(slider).toBeFocused();
});

test("press marks follow the thumb during a drag and stay still with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/#component/slider");
  const slider = page.getByRole("slider", { name: "Pen size" });
  const marks = page.locator(".dm-slider__marks");
  const thumb = page.locator(".dm-slider__thumb");
  await expect(slider).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await slider.scrollIntoViewIfNeeded();
  const ruler = page.locator(".dm-slider__ruler");
  const { x, y, width, height } = (await ruler.boundingBox())!;
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.mouse.move(x + width * 0.35, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.8, y + height / 2, { steps: 4 });
    await expect(slider).toHaveValue("9");
    if (reducedMotion === "reduce") {
      await expect(marks).toHaveCSS("opacity", "0");
      await expect(thumb).toHaveCSS("transform", "none");
    } else {
      await expect(marks).toHaveCSS("opacity", "1");
      await expect(thumb).not.toHaveCSS("transform", "none");
    }
    await page.mouse.up();
    await expect(marks).toHaveCSS("opacity", "0");
    await expect(thumb).toHaveCSS("transform", "none");
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
