import { expect, test, type Locator, type Page } from "@playwright/test";

const titles = [
  "A small idea is ready to grow.",
  "A few good things, kept together.",
  "Follow a little curiosity.",
];
const transitionFor = (page: Page) =>
  page.locator(".layers-stage .dm-notification-transition");
const panelFor = (page: Page, slot = "current") =>
  transitionFor(page).locator(
    `.dm-notification-transition__panel[data-slot="${slot}"]`,
  );
const cardFor = (page: Page) => panelFor(page).locator(".dm-notification-card");
const actionFor = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("notebook-touch-feedback", "off"),
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

async function openTray(page: Page) {
  await page.goto("/#layers");
  await page.evaluate(() => document.fonts.ready);
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  await transitionFor(page).scrollIntoViewIfNeeded();
  await settled(page);
}

async function settled(page: Page) {
  await expect(
    transitionFor(page).locator('[data-slot="departing"]'),
  ).toHaveCount(0);
  await expect
    .poll(() =>
      transitionFor(page).evaluate(
        (element) =>
          element
            .getAnimations({ subtree: true })
            .filter(
              (animation) =>
                animation.playState === "running" ||
                animation.playState === "paused" ||
                animation.pending,
            ).length,
      ),
    )
    .toBe(0);
}

/** Freeze in the mutation microtask, before a short exchange can finish. */
async function beginExchange(button: Locator, expectedTitle: string) {
  return button.evaluate(
    (button, expectedTitle) =>
      new Promise<number>((resolve, reject) => {
        const wrapper = document.querySelector(
          ".layers-stage .dm-notification-transition",
        )!;
        let observer: MutationObserver;
        const timeout = setTimeout(() => {
          observer.disconnect();
          reject(new Error("The notification exchange did not animate."));
        }, 2_000);
        const capture = () => {
          const current = wrapper.querySelector(
            '.dm-notification-transition__panel[data-slot="current"]',
          );
          if (
            current
              ?.querySelector(".dm-notification-card__title")
              ?.textContent?.trim() !== expectedTitle
          )
            return;
          const animations = wrapper.getAnimations({ subtree: true });
          if (!animations.length) return;
          observer.disconnect();
          clearTimeout(timeout);
          for (const animation of animations) {
            animation.pause();
            animation.currentTime = 0;
          }
          resolve(animations.length);
        };
        observer = new MutationObserver(capture);
        observer.observe(wrapper, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["data-slot"],
        });
        (button as HTMLButtonElement).click();
        capture();
      }),
    expectedTitle,
  );
}

async function seek(page: Page, fraction: number) {
  return transitionFor(page).evaluate((wrapper, fraction) => {
    for (const animation of wrapper.getAnimations({ subtree: true })) {
      animation.pause();
      const timing = animation.effect!.getTiming();
      animation.currentTime =
        Number(timing.delay) + Number(timing.duration) * fraction;
    }
    return [
      ...wrapper.querySelectorAll<HTMLElement>(
        ".dm-notification-transition__panel",
      ),
    ].map((panel) => {
      const style = getComputedStyle(panel);
      const matrix = new DOMMatrixReadOnly(
        style.transform === "none" ? undefined : style.transform,
      );
      return {
        slot: panel.dataset.slot,
        x: matrix.m41,
        y: matrix.m42,
        rotation: (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI,
        opacity: Number(style.opacity),
        durations: panel
          .getAnimations()
          .map((animation) => Number(animation.effect!.getTiming().duration)),
      };
    });
  }, fraction);
}

async function finish(page: Page) {
  await transitionFor(page).evaluate((element) => {
    element
      .getAnimations({ subtree: true })
      .forEach((animation) => animation.finish());
  });
  await settled(page);
}

test("notification exchanges sweep in the requested direction with a finite paper flourish", async ({
  page,
}) => {
  await openTray(page);
  const next = actionFor(page, "Next notification");
  const previous = actionFor(page, "Previous notification");
  await next.focus();
  expect(await beginExchange(next, titles[1])).toBeGreaterThanOrEqual(2);
  await expect(next).toBeFocused();
  await expect(transitionFor(page).getByRole("article")).toHaveCount(1);
  const departing = panelFor(page, "departing");
  await expect(departing).toHaveAttribute("aria-hidden", "true");
  await expect(departing).toHaveAttribute("inert", "");
  await expect(departing).toHaveAttribute("data-native-tap", "none");
  await expect(
    transitionFor(page).locator(".dm-notification-transition__panel"),
  ).toHaveCount(2);

  const nextStart = await seek(page, 0);
  const nextMiddle = await seek(page, 0.3);
  const arriving = nextStart.find((panel) => panel.slot === "current")!;
  const leaving = nextMiddle.find((panel) => panel.slot === "departing")!;
  expect(arriving.x).toBeGreaterThan(8);
  expect(Math.abs(arriving.rotation)).toBeGreaterThan(0.1);
  expect(leaving.x).toBeLessThan(-2);
  expect(nextMiddle.some((panel) => panel.opacity > 0.5)).toBe(true);
  for (const panel of nextStart) {
    expect(panel.durations.length).toBeGreaterThan(0);
    expect(panel.durations.every((duration) => duration > 0)).toBe(true);
    expect(Math.max(...panel.durations)).toBeLessThanOrEqual(360);
  }
  await finish(page);
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);

  await previous.focus();
  expect(await beginExchange(previous, titles[0])).toBeGreaterThanOrEqual(2);
  await expect(previous).toBeFocused();
  const previousStart = await seek(page, 0);
  const previousMiddle = await seek(page, 0.3);
  expect(
    previousStart.find((panel) => panel.slot === "current")!.x,
  ).toBeLessThan(-8);
  expect(
    previousMiddle.find((panel) => panel.slot === "departing")!.x,
  ).toBeGreaterThan(2);
  await finish(page);
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  const final = (await seek(page, 1))[0];
  expect(final.x).toBe(0);
  expect(final.y).toBe(0);
  expect(final.rotation).toBe(0);
  expect(final.opacity).toBe(1);

  await beginExchange(actionFor(page, "Dismiss note"), titles[1]);
  const dismissed = (await seek(page, 0.5)).find(
    (panel) => panel.slot === "departing",
  )!;
  expect(dismissed.x).toBeGreaterThan(2);
  expect(dismissed.y).toBeLessThan(-1);
  await finish(page);
  await expect(cardFor(page).getByText("2 in queue")).toBeVisible();
});

test("different card heights ease the tray and its controls into place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openTray(page);
  await cardFor(page)
    .locator(".dm-notification-card__body p")
    .evaluate((paragraph) => {
      paragraph.textContent =
        "A longer thought needs room for all its words. ".repeat(6);
    });
  await expect
    .poll(() => panelFor(page).evaluate((panel) => panel.clientHeight))
    .toBeGreaterThan(400);
  // Let the resize observer record the settled content size before navigation.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const oldHeight = await transitionFor(page).evaluate(
    (wrapper) => wrapper.getBoundingClientRect().height,
  );
  const controls = page.getByRole("group", { name: "Notification queue" });
  const oldControlsTop = (await controls.boundingBox())!.y;
  await beginExchange(actionFor(page, "Next notification"), titles[1]);
  const startHeight = await transitionFor(page).evaluate(
    (wrapper) => wrapper.getBoundingClientRect().height,
  );
  const destinationHeight = await panelFor(page).evaluate(
    (panel) => (panel as HTMLElement).offsetHeight,
  );
  expect(oldHeight - destinationHeight).toBeGreaterThan(50);
  expect(Math.abs(startHeight - oldHeight)).toBeLessThan(1);
  expect(
    Math.abs((await controls.boundingBox())!.y - oldControlsTop),
  ).toBeLessThan(1);
  await seek(page, 0.5);
  const middleHeight = await transitionFor(page).evaluate(
    (wrapper) => wrapper.getBoundingClientRect().height,
  );
  expect(middleHeight).toBeGreaterThan(destinationHeight);
  expect(middleHeight).toBeLessThan(startHeight);
  await finish(page);
  expect(
    Math.abs(
      (await transitionFor(page).evaluate(
        (wrapper) => wrapper.getBoundingClientRect().height,
      )) - destinationHeight,
    ),
  ).toBeLessThan(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("rapid reversals retain the painted card and finish on the latest selection without ghosts", async ({
  page,
}) => {
  await openTray(page);
  const firstCard = await cardFor(page).elementHandle();
  const next = actionFor(page, "Next notification");
  const previous = actionFor(page, "Previous notification");
  await beginExchange(next, titles[1]);
  const before = (await seek(page, 0.25)).find(
    (panel) => panel.slot === "departing",
  )!;
  await beginExchange(previous, titles[0]);
  expect(
    await cardFor(page).evaluate(
      (card, original) => card === original,
      firstCard,
    ),
  ).toBe(true);
  const reversed = (await seek(page, 0)).find(
    (panel) => panel.slot === "current",
  )!;
  expect(Math.abs(reversed.x - before.x)).toBeLessThan(1);
  expect(Math.abs(reversed.y - before.y)).toBeLessThan(1);
  expect(Math.abs(reversed.rotation - before.rotation)).toBeLessThan(0.2);
  await beginExchange(next, titles[1]);
  await beginExchange(next, titles[2]);
  await beginExchange(previous, titles[1]);
  await expect(
    transitionFor(page).locator(".dm-notification-transition__panel"),
  ).toHaveCount(2);
  await expect(transitionFor(page).getByRole("article")).toHaveCount(1);
  await finish(page);
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);
  await expect(cardFor(page).getByText("3 in queue")).toBeVisible();
  await expect(actionFor(page, "Dismiss note")).toHaveCount(1);
  expect(
    await transitionFor(page).evaluate(
      (element) => element.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
});

test("keyboard dismissal removes one note and carries focus through the empty tray and refill", async ({
  page,
}) => {
  await openTray(page);
  const dismiss = actionFor(page, "Dismiss note");
  await dismiss.focus();
  await dismiss.press("Enter");
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);
  await expect(actionFor(page, "Dismiss note")).toBeFocused();
  await finish(page);
  await expect(cardFor(page).getByText("2 in queue")).toBeVisible();
  await actionFor(page, "Dismiss note").press("Enter");
  await expect(cardFor(page)).toHaveAccessibleName(titles[2]);
  await expect(actionFor(page, "Dismiss note")).toBeFocused();
  await finish(page);
  await expect(actionFor(page, "Next notification")).toBeDisabled();
  await actionFor(page, "Dismiss note").press("Enter");
  const refill = actionFor(page, "Refill the tray");
  await expect(refill).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "All caught up." }),
  ).toBeVisible();
  await refill.press("Enter");
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  await expect(actionFor(page, "Open note")).toBeFocused();
  await settled(page);
});

test("reduced motion finishes an interrupted exchange and keeps navigation and dismissal immediate", async ({
  page,
}) => {
  await openTray(page);
  await beginExchange(actionFor(page, "Next notification"), titles[1]);
  await seek(page, 0.35);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);
  await settled(page);
  const pose = (await seek(page, 1))[0];
  expect(pose).toMatchObject({ x: 0, y: 0, rotation: 0, opacity: 1 });
  await actionFor(page, "Previous notification").click();
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  await settled(page);
  await actionFor(page, "Dismiss note").click();
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);
  await settled(page);
  await page.reload();
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  await settled(page);
  await actionFor(page, "Next notification").click();
  await expect(cardFor(page)).toHaveAccessibleName(titles[1]);
  await settled(page);
});

test("leaving the page during an exchange cleans up owned animation work", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openTray(page);
  await beginExchange(actionFor(page, "Next notification"), titles[1]);
  const wrapper = await transitionFor(page).elementHandle();
  await page.evaluate(() => (location.hash = "overview"));
  await expect(transitionFor(page)).toHaveCount(0);
  expect(
    await wrapper!.evaluate(
      (element) => element.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
  await page.evaluate(() => (location.hash = "layers"));
  await expect(cardFor(page)).toHaveAccessibleName(titles[0]);
  await settled(page);
  expect(errors).toEqual([]);
});
