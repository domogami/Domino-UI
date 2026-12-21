import { expect, test, type Locator } from "@playwright/test";

function thumb(control: Locator) {
  return control.locator("+ .dm-switch__track").evaluate((track) => {
    const style = getComputedStyle(track, "::after");
    return {
      easing: style.transitionTimingFunction,
      duration: style.transitionDuration,
      x: new DOMMatrixReadOnly(style.transform).m41,
    };
  });
}

test("feedback settings and the Safari example keep the same spring and direct input", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#haptics");
  const example = page.getByLabel("Native switch example", { exact: true });
  const preference = page.getByLabel("Touch feedback", { exact: true });
  const sidebar = page.getByLabel("Site touch feedback", { exact: true });
  const toggle = (input: Locator) => (hasTouch ? input.tap() : input.click());

  for (const input of [preference, sidebar, example]) {
    await expect(input).toHaveAttribute("switch", "");
    expect((await thumb(input)).easing).toContain(
      "cubic-bezier(0.34, 1.4, 0.64, 1)",
    );
    expect((await thumb(input)).duration).toContain("0.36s");
  }
  await example.scrollIntoViewIfNeeded();
  expect(
    await example.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [0.25, 0.75].every(
        (fraction) =>
          document.elementFromPoint(x + width * fraction, y + height / 2) ===
          el,
      );
    }),
  ).toBe(true);
  await toggle(example);
  await expect(example).toBeChecked();
  await expect.poll(async () => (await thumb(example)).x).toBe(16);
  await expect(page.locator(".haptics-action-log b")).toHaveText("1");

  await toggle(preference);
  await expect(sidebar).not.toBeChecked();
  await expect(example).not.toHaveAttribute("switch");
  await expect.poll(async () => (await thumb(preference)).x).toBe(0);
  await preference.press("Space");
  await expect(sidebar).toBeChecked();
  await expect(example).toHaveAttribute("switch", "");
  await expect.poll(async () => (await thumb(preference)).x).toBe(16);
});

test("InkSwitch keeps label activation and keyboard input with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#component/ink-switch");
  const canvas = page.locator(".playground-canvas");
  const ink = canvas.getByLabel("Gentle reminders");
  await expect(ink).toBeChecked();
  await expect(ink).not.toHaveAttribute("switch");
  await canvas.getByText("Gentle reminders", { exact: true }).click();
  await expect(ink).not.toBeChecked();
  expect(await thumb(ink)).toMatchObject({ x: 0, duration: "0s" });
  await ink.press("Space");
  await expect(ink).toBeChecked();
  expect((await thumb(ink)).x).toBe(16);
});

test("the main Switch follows the native feedback preference without changing its track", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#component/switch");
  const control = page
    .locator(".playground-canvas")
    .getByRole("switch", { name: "Quiet motion", exact: true });
  const native = await page.evaluate(
    () =>
      "switch" in document.createElement("input") &&
      matchMedia("(any-pointer: coarse)").matches &&
      typeof navigator.vibrate !== "function",
  );
  if (native) await expect(control).toHaveAttribute("switch", "");
  else await expect(control).not.toHaveAttribute("switch");
  await control.press("Space");
  await expect(control).toBeChecked();
  await expect.poll(async () => (await thumb(control)).x).toBe(16);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).not.toHaveAttribute("switch");
  await expect(control).toBeChecked();
  await control.press("Space");
  expect((await thumb(control)).x).toBe(0);
});
