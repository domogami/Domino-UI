import { expect, test } from "@playwright/test";

test("origami draws six staggered folds and replays at the selected speed", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#component/crane");
  const replay = page.getByRole("button", { name: "Replay origami crane" });
  const crane = replay.locator("svg.dm-crane");
  await expect(crane).toHaveAttribute("data-animate", "true");
  await expect(crane.locator("path")).toHaveCount(6);

  // Seek the animation so the assertion is independent of browser frame rate.
  const sample = () =>
    crane.evaluate((svg) => {
      const paths = Array.from(svg.querySelectorAll("path"));
      return paths.map((path) => {
        const [animation] = path.getAnimations();
        const { delay, duration } = animation.effect!.getTiming();
        animation.pause();
        animation.currentTime = 350;
        const outline = parseFloat(getComputedStyle(path).strokeDashoffset);
        animation.currentTime = 1600;
        const ink = parseFloat(getComputedStyle(path).fillOpacity);
        animation.finish();
        return { delay, duration, outline, ink };
      });
    });

  const original = await sample();
  expect(original.map((fold) => fold.delay)).toEqual([
    0, 130, 260, 390, 520, 650,
  ]);
  expect(original[0].duration).toBe(2400);
  expect(original[0].outline).toBeGreaterThan(0);
  expect(original[0].outline).toBeLessThan(1);
  expect(original[5].outline).toBe(1);
  expect(original[0].ink).toBeGreaterThan(0);
  expect(original[0].ink).toBeLessThan(1);
  expect(original[5].ink).toBe(0);

  if (hasTouch) await replay.tap();
  else await replay.click();
  await expect(crane).toHaveAttribute("data-replay", "1");
  await expect(replay).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(crane).toHaveAttribute("data-replay", "2");
  await page.keyboard.press("Space");
  await expect(crane).toHaveAttribute("data-replay", "3");
  await page.getByRole("button", { name: "Replay", exact: true }).press("Enter");
  await expect(crane).toHaveAttribute("data-replay", "0");

  await page.getByLabel("Playback speed").selectOption("2");
  expect((await sample())[5]).toMatchObject({ duration: 1200, delay: 325 });
  await page.getByRole("switch", { name: "Quiet motion" }).press("Space");
  await expect(replay).toBeDisabled();
  await expect(crane).toHaveAttribute("data-animate", "false");
});

test("reduced motion leaves a complete, legible crane on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#component/crane");
  const replay = page.getByRole("button", { name: "Replay origami crane" });
  await expect(replay).toBeDisabled();

  for (const theme of ["Hybrid", "Dark", "Light"]) {
    await page
      .locator(".topbar")
      .getByRole("button", { name: `${theme} theme` })
      .press("Enter");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      theme.toLowerCase(),
    );
    const state = await replay.locator("svg.dm-crane").evaluate((svg) => {
      const { width, height } = svg.getBoundingClientRect();
      const folds = Array.from(svg.querySelectorAll("path"), (path) =>
        getComputedStyle(path),
      );
      return {
        aspectRatio: width / height,
        fits: width <= svg.closest(".playground-canvas")!.clientWidth,
        animations: svg.getAnimations({ subtree: true }).length,
        ink: folds[0].fill,
        colors: new Set(folds.map((fold) => fold.fill)).size,
        complete: folds.every(
          (fold) => fold.fillOpacity === "1" && fold.stroke === fold.fill,
        ),
      };
    });
    expect(state.aspectRatio).toBeCloseTo(340 / 210);
    expect(state.fits).toBe(true);
    expect(state.animations).toBe(0);
    expect(state.ink).toBe(
      theme === "Dark" ? "rgb(182, 207, 142)" : "rgb(14, 124, 121)",
    );
    expect(state.colors).toBe(3);
    expect(state.complete).toBe(true);
  }
});
