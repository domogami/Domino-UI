import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

async function openOrigami(
  page: Page,
  reducedMotion: "reduce" | "no-preference" = "no-preference",
) {
  await page.emulateMedia({ reducedMotion });
  await page.goto("/#component/origami");
  const demo = page.locator(".origami-demo");
  const rose = demo.getByRole("slider", { name: "Turn paper rose" });
  const crane = demo.getByRole("slider", { name: "Turn paper crane" });
  const progress = demo.getByRole("slider", { name: "Fold progress" });
  await expect(rose).toHaveAttribute("data-model", "rose");
  await expect(crane).toHaveAttribute("data-model", "crane");
  await expect(progress).toHaveValue("100");
  await page.evaluate(() => document.fonts.ready);
  return { demo, rose, crane, progress };
}

const foldValue = (model: Locator) =>
  model.evaluate((art) =>
    Number.parseFloat(art.getAttribute("data-progress") ?? ""),
  );

// Compare small render samples within one browser, independent of pixel ratio.
async function drawing(model: Locator) {
  return model.evaluate((art: HTMLCanvasElement) => {
    const sample = document.createElement("canvas");
    sample.width = sample.height = 32;
    const ctx = sample.getContext("2d")!;
    ctx.drawImage(art, 0, 0, 32, 32);
    const pixels = ctx.getImageData(0, 0, 32, 32).data;
    if (new Set(new Uint32Array(pixels.buffer)).size < 8) return null;
    return sample.toDataURL();
  });
}

test("one fold control scrubs both drawings between sheet and finished model", async ({
  page,
}) => {
  const { rose, crane, progress } = await openOrigami(page);
  const models = [rose, crane];
  for (const model of models) {
    await expect.poll(() => foldValue(model)).toBe(1);
    await expect.poll(() => drawing(model)).not.toBeNull();
  }
  // Capture the settled, full-resolution drawing on larger screens.
  for (const model of models) {
    await expect
      .poll(() =>
        model.evaluate(
          (canvas: HTMLCanvasElement) =>
            canvas.width ===
            Math.min(
              720,
              Math.ceil(parseFloat(getComputedStyle(canvas).width) * 2),
            ),
        ),
      )
      .toBe(true);
  }
  const folded = await Promise.all(models.map(drawing));
  expect(folded[0]).not.toBe(folded[1]);
  await progress.fill("50");
  for (const [i, model] of models.entries()) {
    await expect.poll(() => foldValue(model)).toBe(0.5);
    await expect
      .poll(async () => {
        const halfway = await drawing(model);
        return halfway !== null && halfway !== folded[i];
      })
      .toBe(true);
  }
  await progress.press("Home");
  await expect(progress).toHaveValue("0");
  for (const model of models) {
    await expect.poll(() => foldValue(model)).toBe(0);
    await expect.poll(() => drawing(model)).not.toBeNull();
  }
  await progress.press("End");
  await expect(progress).toHaveValue("100");
  for (const [i, model] of models.entries()) {
    await expect.poll(() => drawing(model)).toBe(folded[i]);
  }
});

test("turning either model by keyboard and dragging does not move its neighbor", async ({
  page,
}) => {
  const { rose, crane, progress } = await openOrigami(page);
  for (const [model, other] of [
    [rose, crane],
    [crane, rose],
  ]) {
    const neighbor = await other.getAttribute("aria-valuenow");
    const before = await model.getAttribute("aria-valuenow");
    await model.press("ArrowRight");
    await expect(model).not.toHaveAttribute("aria-valuenow", before!);
    const turned = await model.getAttribute("aria-valuenow");
    await model.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const { x, y, width, height } = (await model.boundingBox())!;
    await page.mouse.move(x + width * 0.35, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.7, y + height / 2, { steps: 6 });
    await page.mouse.up();
    await expect(model).not.toHaveAttribute("aria-valuenow", turned!);
    await expect(other).toHaveAttribute("aria-valuenow", neighbor!);
    await expect(progress).toHaveValue("100");
  }
});

for (const model of ["rose", "crane"] as const) {
  test(`${model} close-up keeps the pose and exports the selected finish`, async ({
    page,
    hasTouch,
  }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    const { demo, rose, crane, progress } = await openOrigami(page);
    const sketch = demo.getByRole("radio", { name: "Sketch" });
    const paper = demo.getByRole("radio", { name: "Paper" });
    const ink = demo.getByRole("radio", { name: "Ink" });
    const enlarge = demo.getByRole("button", { name: `Enlarge ${model}` });
    const both = demo.getByRole("button", { name: "Show both" });
    const [piece, neighbor] = model === "rose" ? [rose, crane] : [crane, rose];
    const save = async () => {
      const download = page.waitForEvent("download");
      await demo
        .getByRole("button", { name: `Save paper ${model} as PNG` })
        .press("Enter");
      return readFile(await (await download).path());
    };

    await expect(demo.getByRole("group", { name: "Finish" })).toBeVisible();
    await expect(both).toHaveAttribute("aria-pressed", "true");
    await expect(sketch).toBeChecked();
    await expect(piece).toHaveAttribute("data-finish", "sketch");
    await expect(piece).toHaveCSS("filter", "none");
    await expect(demo.locator(".origami-letter > canvas")).toHaveAttribute(
      "data-finish",
      "sketch",
    );
    await expect(neighbor).toHaveAttribute("data-finish", "sketch");
    await expect(
      demo.getByRole("link", { name: "Preview the full-screen loader" }),
    ).toHaveAttribute("href", "?origami=loading#component/origami");
    const centers = await Promise.all(
      [sketch, paper, ink].map(async (control) => {
        const { y, height } = (await control.boundingBox())!;
        return y + height / 2;
      }),
    );
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(2);
    await progress.fill("82");
    await rose.press("ArrowRight");
    await crane.press("ArrowLeft");
    const width = (await piece.boundingBox())!.width;
    if (hasTouch) await enlarge.tap();
    else await enlarge.click();
    await expect(enlarge).toHaveAttribute("aria-pressed", "true");
    await expect(neighbor).toBeHidden();
    expect((await piece.boundingBox())!.width).toBeGreaterThan(width * 1.8);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(321);
    const pencil = await save();
    await paper.check();
    await expect(piece).toHaveAttribute("data-finish", "paper");
    const natural = await save();
    expect(natural.equals(pencil)).toBe(false);
    await ink.check();
    await expect(piece).toHaveAttribute("data-finish", "ink");
    await expect(piece).toHaveAttribute(
      "aria-valuenow",
      model === "crane" ? "350" : "10",
    );
    await expect(progress).toHaveValue("82");
    const illustrated = await save();
    expect(illustrated.equals(natural)).toBe(false);
    expect(illustrated.equals(pencil)).toBe(false);
    await sketch.check();
    await expect(piece).toHaveAttribute("data-finish", "sketch");
    expect((await save()).equals(pencil)).toBe(true);
    await both.press("Enter");
    await expect(neighbor).toBeVisible();
    await expect(rose).toHaveAttribute("aria-valuenow", "10");
    await expect(crane).toHaveAttribute("aria-valuenow", "350");
    await expect(sketch).toBeChecked();
    await expect(progress).toHaveValue("82");
  });
}

test("playback passes through intermediate folds and stops at both ends", async ({
  page,
  hasTouch,
}) => {
  const { demo, rose, crane } = await openOrigami(page);
  for (const [name, end] of [
    ["Unfold", 0],
    ["Fold", 1],
  ] as const) {
    const button = demo.getByRole("button", { name, exact: true });
    if (hasTouch) {
      // Exercise the same point through Safari's native feedback overlay.
      await button.scrollIntoViewIfNeeded();
      const { x, y, width, height } = (await button.boundingBox())!;
      await page.touchscreen.tap(x + width / 2, y + height / 2);
    } else await button.click();
    await expect
      .poll(async () => {
        const value = await foldValue(rose);
        return value > 0 && value < 1;
      })
      .toBe(true);
    for (const model of [rose, crane]) {
      await expect.poll(() => foldValue(model)).toBe(end);
    }
  }
});

test("reduced motion changes poses immediately and fits narrow paper in every theme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const { demo, rose, crane, progress } = await openOrigami(page, "reduce");
  for (const theme of ["Hybrid", "Dark", "Light"]) {
    await page
      .locator(".topbar")
      .getByRole("button", { name: `${theme} theme` })
      .press("Enter");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      theme.toLowerCase(),
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(321);
    for (const model of [rose, crane]) {
      await expect(model).toBeVisible();
      await expect.poll(() => drawing(model)).not.toBeNull();
    }
  }
  await demo
    .getByRole("button", { name: "Unfold", exact: true })
    .press("Enter");
  await expect(progress).toHaveValue("0", { timeout: 500 });
  await demo.getByRole("button", { name: "Fold", exact: true }).press("Space");
  await expect(progress).toHaveValue("100", { timeout: 500 });
});

test("scrolling pins the paper, reverses the fold, and hands progress back to the slider", async ({
  page,
}) => {
  const { demo, rose, crane, progress } = await openOrigami(page);
  const toggle = demo.getByRole("switch", { name: "Fold on scroll" });
  const track = demo.locator(".origami-track");
  const stage = demo.locator(".origami-stage");
  await toggle.press("Space");
  await expect(progress).toBeDisabled();
  await expect(progress).toHaveValue("0");
  const seek = (value: number) =>
    track.evaluate((section, value) => {
      const stage = section.firstElementChild!;
      const bounds = section.getBoundingClientRect();
      const distance = bounds.height - stage.getBoundingClientRect().height;
      const top = parseFloat(getComputedStyle(stage).top);
      window.scrollBy({
        top: bounds.top - top + distance * value,
        behavior: "instant",
      });
    }, value);
  for (const step of [0.5, 1, 0.25]) {
    await seek(step);
    await expect(progress).toHaveValue(String(step * 100));
    for (const piece of [rose, crane])
      expect(await foldValue(piece)).toBeCloseTo(step, 2);
    expect(Math.abs((await stage.boundingBox())!.y - 82)).toBeLessThan(2);
    await expect(rose).toBeInViewport({ ratio: 0.95 });
  }
  await toggle.press("Space");
  await expect(progress).toBeEnabled();
  await expect(progress).toHaveValue("25");
  await progress.press("ArrowRight");
  await expect(progress).toHaveValue("26");
});

test("a single tap turns only its piece and each pose exports a transparent PNG", async ({
  page,
  hasTouch,
}) => {
  const { rose, crane, progress } = await openOrigami(page);
  await progress.fill("74");
  for (const [name, piece] of [
    ["rose", rose],
    ["crane", crane],
  ] as const) {
    const width = (await piece.boundingBox())!.width;
    const position = { x: Math.round(width * 0.8), y: Math.round(width / 2) };
    if (hasTouch) await piece.tap({ position });
    else await piece.click({ position });
    await expect(piece).toHaveAttribute("aria-valuenow", "15");
    await expect(progress).toHaveValue("74");
    const download = page.waitForEvent("download");
    await page
      .getByRole("button", { name: `Save paper ${name} as PNG` })
      .press("Enter");
    const file = await download;
    expect(file.suggestedFilename()).toBe(`paper-${name}.png`);
    const png = await readFile(await file.path());
    expect(png.toString("ascii", 1, 4)).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1024);
    expect(png.readUInt32BE(20)).toBe(1024);
    expect(png[25]).toBe(6); // RGBA
  }
});

test("a vertical touch over the artwork scrolls the page without turning the model", async ({
  page,
  browserName,
  hasTouch,
}) => {
  test.skip(
    !hasTouch || browserName !== "chromium",
    "Requires Chrome touch input",
  );
  const { rose } = await openOrigami(page);
  await rose.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const { x, y, width, height } = (await rose.boundingBox())!;
  const client = await page.context().newCDPSession(page);
  const before = await page.evaluate(() => window.scrollY);
  const begin = { x: x + width / 2, y: y + height / 2 };
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [begin],
  });
  for (let i = 1; i <= 6; i++)
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: begin.x + i, y: begin.y - i * 22 }],
    });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(before + 30);
  await expect(rose).toHaveAttribute("aria-valuenow", "0");
});

test("a manual fold interrupts playback and quiet motion releases a pinned sheet", async ({
  page,
}) => {
  const { demo, rose, progress } = await openOrigami(page);
  await demo
    .getByRole("button", { name: "Unfold", exact: true })
    .press("Enter");
  await expect.poll(() => foldValue(rose)).toBeLessThan(0.95);
  await progress.fill("38");
  await expect(rose).toHaveAttribute("data-progress", "0.38");
  const toggle = demo.getByRole("switch", { name: "Fold on scroll" });
  await toggle.press("Space");
  await expect(progress).toHaveValue("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(toggle).toBeDisabled();
  await expect(toggle).not.toBeChecked();
  await expect(progress).toHaveValue("38");
  await expect(demo.locator(".origami-stage")).toHaveCSS("position", "static");
});

for (const model of ["rose", "crane"]) {
  test(`the linked ${model} close-up scrubs from a sheet to the finished piece and back`, async ({
    page,
  }) => {
    await page.goto(`/?origami=${model}#component/origami`);
    const demo = page.locator(".origami-demo");
    const piece = demo.getByRole("slider", { name: `Turn paper ${model}` });
    await expect(piece).toHaveAttribute("data-finish", "sketch");
    await expect(
      demo.getByRole("button", { name: `Enlarge ${model}` }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(demo.getByRole("button", { name: "Show both" })).toBeVisible();
    await expect(piece).toBeInViewport({ ratio: 0.95 });
    const slider = demo.getByRole("slider", { name: "Fold progress" });
    for (const step of [100, 70, 40, 15, 0, 15, 40, 70, 100]) {
      await slider.fill(String(step));
      await expect.poll(() => foldValue(piece)).toBe(step / 100);
      await expect(demo.locator("figure:visible figcaption")).toHaveText(
        `Paper ${model}`,
      );
      await expect.poll(() => drawing(piece)).not.toBeNull();
    }
    await demo.getByRole("switch", { name: "Fold on scroll" }).press("Space");
    await expect(slider).toHaveValue("0");
    await demo.locator(".origami-track").evaluate((track) => {
      const stage = track.firstElementChild!;
      window.scrollBy({
        top:
          track.getBoundingClientRect().height -
          stage.getBoundingClientRect().height,
        behavior: "instant",
      });
    });
    await expect(slider).toHaveValue("100");
    await expect(piece).toBeInViewport({ ratio: 0.95 });
  });
}

const loadingPath = "/?origami=loading#component/origami";

// On iOS the site's native touch feedback layer receives the tap and
// forwards it to the button underneath. Exercise that path on touch screens.
async function activate(control: Locator, touch: boolean) {
  if (!touch) return control.click();
  await expect(control).toBeVisible();
  await control.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await control.boundingBox())!;
  await control.page().touchscreen.tap(x + width / 2, y + height / 2);
}

test("the page loader folds through both models and pauses on the current pose", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(loadingPath);
  const loader = page.getByRole("status", { name: "Loading" });
  const art = loader.locator("canvas").first();
  await expect(art).toHaveAttribute("data-model", "crane");
  await expect(art).toHaveAttribute("data-progress", "1");
  await expect(art).toHaveAttribute("data-model", "rose", { timeout: 10000 });
  await expect.poll(() => foldValue(art)).toBeGreaterThan(0);
  await activate(
    page.getByRole("button", { name: "Pause", exact: true }),
    hasTouch,
  );
  const play = page.getByRole("button", { name: "Play", exact: true });
  await expect(play).toBeVisible();
  const pose = await foldValue(art);
  await expect.poll(() => drawing(art)).not.toBeNull();
  await page.waitForTimeout(250);
  expect(await foldValue(art)).toBe(pose);
  for (const name of ["Crane", "Rose"]) {
    const option = page.getByRole("button", { name, exact: true });
    await activate(option, hasTouch);
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(art).toHaveAttribute("data-model", name.toLowerCase());
    expect(await foldValue(art)).toBe(pose);
  }
  await activate(play, hasTouch);
  await expect.poll(() => foldValue(art)).not.toBe(pose);
  await activate(
    page.getByRole("link", { name: "Origami", exact: true }),
    hasTouch,
  );
  await expect(page).toHaveURL(/\/#component\/origami$/);
  await activate(
    page.getByRole("link", { name: "Preview the full-screen loader" }),
    hasTouch,
  );
  await expect(loader).toBeVisible();
});

test("reduced motion shows a finished still and fits a small screen in either orientation", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("domino-theme", "dark"));
  await page.goto(loadingPath);
  const loader = page.getByRole("status", { name: "Loading" });
  const art = loader.locator("canvas");
  const options = page.getByRole("group", { name: "Loading animation" });
  await expect(loader).toHaveAttribute("data-still", "true");
  await expect(page.getByText("Reduced motion", { exact: true })).toBeVisible();
  await expect(art).toHaveAttribute("data-progress", "1");
  await activate(options.getByRole("button", { name: "Rose" }), hasTouch);
  await expect(art).toHaveAttribute("data-model", "rose");
  await expect.poll(() => drawing(art)).not.toBeNull();
  for (const [width, height] of [
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(art).toBeInViewport({ ratio: 0.99 });
    await expect(options).toBeInViewport({ ratio: 0.99 });
    await expect(art).toHaveAttribute("data-progress", "1");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight,
        ),
      )
      .toBe(true);
  }
});
