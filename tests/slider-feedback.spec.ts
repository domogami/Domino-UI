import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    rangePulses: number[];
  }
}

// Measure requests from actual browser gestures, independent of motor support.
async function openSlider(page: Page) {
  await page.addInitScript(() => {
    window.rangePulses = [];
    Object.defineProperty(navigator, "vibrate", {
      value: (milliseconds: number) => {
        if (milliseconds) window.rangePulses.push(milliseconds);
        return true;
      },
    });
  });
  await page.goto("/#component/slider");
  const slider = page.getByRole("slider", { name: "Pen size" });
  await expect(slider).toHaveValue("5");
  await page.evaluate(() => document.fonts.ready);
  await slider.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await slider.boundingBox())!;
  const point = (position: number) => ({
    x: x + width * position,
    y: y + height / 2,
  });
  const tap = (position: number) => {
    const { x, y } = point(position);
    return page.touchscreen.tap(x, y);
  };
  const pulses = () => page.evaluate(() => window.rangePulses);
  return { slider, point, tap, pulses };
}

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
});

test("a touch tick follows the range value, never an idle press, keyboard, mouse or script", async ({
  page,
}) => {
  const { slider, tap, pulses } = await openSlider(page);
  await tap(0.5);
  await expect(slider).toHaveValue("6");
  expect(await pulses()).toEqual([4]);
  // Let the provider's 65 ms motor cooldown expire between deliberate taps.
  await page.waitForTimeout(90);
  await tap(0.5);
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("6.5");
  await slider.dispatchEvent("input");
  await slider.click({ position: { x: 2, y: 22 } });
  await expect(slider).toHaveValue("1");
  expect(await pulses()).toEqual([4]);
  await tap(0.99);
  await expect(slider).toHaveValue("11");
  expect(await pulses()).toEqual([4, 6]);
});

test("the slider respects local opt-outs, reduced motion and the shared touch preference", async ({
  page,
}) => {
  const { slider, tap, pulses } = await openSlider(page);
  await slider.evaluate((el) => el.setAttribute("data-haptic", "none"));
  await tap(0.5);
  await expect(slider).toHaveValue("6");
  await slider.evaluate((el) => el.setAttribute("data-haptic", "manual"));
  await tap(0.99);
  await expect(slider).toHaveValue("11");
  await slider.evaluate((el) => el.removeAttribute("data-haptic"));
  expect(await pulses()).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(
    page.getByLabel("Site touch feedback", { exact: true }),
  ).not.toHaveAttribute("switch");
  await tap(0.01);
  await expect(slider).toHaveValue("1");
  await page.evaluate(() =>
    localStorage.setItem("notebook-touch-feedback", "off"),
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await pulses()).toEqual([]);
  await page.reload();
  await expect(
    page.getByLabel("Site touch feedback", { exact: true }),
  ).not.toBeChecked();
  await slider.tap();
  await expect(slider).toHaveValue("6");
  await page.getByRole("button", { name: "Decrease pen size" }).tap();
  await expect(slider).toHaveValue("5.5");
  expect(await pulses()).toEqual([]);
});

test("each step button changes the pen by half a pixel and requests one tick", async ({
  page,
}) => {
  const { slider, pulses } = await openSlider(page);
  const plus = page.getByRole("button", { name: "Increase pen size" });
  const minus = page.getByRole("button", { name: "Decrease pen size" });
  await plus.tap();
  await expect(slider).toHaveValue("5.5");
  await page.waitForTimeout(90);
  await minus.tap();
  await expect(slider).toHaveValue("5");
  await page.waitForTimeout(90);
  await plus.press("Enter");
  await expect(slider).toHaveValue("5.5");
  expect(await pulses()).toEqual([4, 4]);
});

test("without a vibration API the native range keeps the whole scrub surface", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "vibrate", { value: undefined });
    if (!("switch" in document.createElement("input"))) {
      Object.defineProperty(HTMLInputElement.prototype, "switch", {
        configurable: true,
        get() {
          return this.hasAttribute("switch");
        },
      });
    }
  });
  await page.goto("/#component/slider");
  const slider = page.getByRole("slider", { name: "Pen size" });
  await expect(slider).toHaveValue("5");
  await page.evaluate(() => document.fonts.ready);
  await slider.scrollIntoViewIfNeeded();
  await expect(page.locator(".dm-native-tap-target").first()).toBeAttached();
  expect(
    await slider.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [0.05, 0.4, 0.95].every(
        (fraction) =>
          document.elementFromPoint(x + fraction * width, y + height / 2) ===
          el,
      );
    }),
  ).toBe(true);
  await slider.tap();
  await expect(slider).toHaveValue("6");
  for (const [action, value] of [
    ["Increase", "6.5"],
    ["Decrease", "6"],
  ]) {
    const target = page.locator(
      `.dm-native-tap-target[data-native-tap-label="${action} pen size"]`,
    );
    await expect(target).toHaveCount(1);
    await target.tap();
    await expect(slider).toHaveValue(value);
    await expect(page.locator(".dm-slider output")).toHaveText(value + " px");
  }
});

test("a continuous drag keeps ticking after a long hold and stops on release", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Continuous touch injection uses Chromium's DevTools protocol.",
  );
  const { slider, point, pulses } = await openSlider(page);
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", position = 0) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [point(position)],
    });
  await touch("touchStart", 0.5);
  await expect(slider).toHaveValue("6");
  await expect(page.locator(".dm-slider__control")).toHaveAttribute(
    "data-pressed",
    "true",
  );
  await page.waitForTimeout(1250);
  await touch("touchMove", 0.75);
  await expect.poll(pulses).toEqual([4, 4]);
  await page.waitForTimeout(90);
  await touch("touchMove", 0.99);
  await expect(slider).toHaveValue("11");
  await page.waitForTimeout(90);
  await touch("touchEnd");
  await expect(page.locator(".dm-slider__control")).not.toHaveAttribute(
    "data-pressed",
  );
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("10.5");
  expect(await pulses()).toEqual([4, 4, 6]);
  for (const type of ["mousePressed", "mouseReleased"] as const) {
    await client.send("Input.dispatchMouseEvent", {
      type,
      pointerType: "pen",
      button: "left",
      buttons: type === "mousePressed" ? 1 : 0,
      ...point(0.5),
    });
  }
  await expect(slider).toHaveValue("6");
  expect(await pulses()).toEqual([4, 4, 6, 4]);
});
