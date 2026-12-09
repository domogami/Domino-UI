import { expect, test } from "@playwright/test";

test("popover resize constraints settle without a ResizeObserver feedback loop", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("notebook-touch-feedback", "off"),
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#layers");
  const trigger = page.getByRole("button", {
    name: "Open paper popover",
    exact: true,
  });
  await trigger.click();
  const popover = page.getByRole("dialog", {
    name: "A thought in the margin",
    exact: true,
  });
  await expect(popover).toHaveAttribute("data-state", "open");
  await expect(popover).toHaveCSS("opacity", "1");
  await page.evaluate(() => document.fonts.ready);
  await popover.evaluate(async (panel) => {
    await Promise.allSettled(
      panel.getAnimations().map((animation) => animation.finished),
    );
  });

  for (const maxHeight of [120, 180]) {
    await popover.evaluate(async (panel, maxHeight) => {
      // A new content/viewport constraint must not synchronously resize the
      // observed panel again inside the observer's own delivery callback.
      (panel as HTMLElement).style.maxHeight = `${maxHeight}px`;
      void (panel as HTMLElement).offsetHeight;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setTimeout(resolve, 0)),
        ),
      );
    }, maxHeight);
    await expect(popover).toBeVisible();
    await expect
      .poll(() =>
        popover.evaluate((panel) =>
          parseFloat(getComputedStyle(panel).maxHeight),
        ),
      )
      .toBeGreaterThan(maxHeight);
    expect(errors).toEqual([]);
  }

  const pin = popover.getByRole("checkbox", {
    name: "Pin this thought for later",
    exact: true,
  });
  await pin.check();
  await expect(pin).toBeChecked();
  await popover
    .getByRole("button", { name: "Close popover", exact: true })
    .click();
  await expect(popover).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});
