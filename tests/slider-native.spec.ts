import { expect, test } from "@playwright/test";

test("uncontrolled RTL ranges use native step rounding, form values and reset", async ({
  page,
}) => {
  await page.goto("/#component/slider");
  await page.evaluate(async () => {
    const reactModule = await import("/node_modules/.vite/deps/react.js");
    const React = reactModule.default ?? reactModule;
    const client = await import("/node_modules/.vite/deps/react-dom_client.js");
    const { Slider } = await import("/src/lib/components.tsx");
    const host = document.createElement("div");
    document.body.append(host);
    const root = (client.createRoot ?? client.default.createRoot)(host, {
      identifierPrefix: "fixture-",
    });
    const e = React.createElement;
    root.render(
      e(
        "form",
        { id: "range-fixture", style: { position: "relative", zIndex: 100 } },
        e(Slider, {
          label: "Gain",
          name: "gain",
          dir: "rtl",
          min: -10,
          max: 10,
          step: 0.5,
          defaultValue: 3.14,
          stepButtons: { decrease: "Lower", increase: "Raise" },
          formatValue: (n: number) => n + " dB",
        }),
        e(Slider, { label: "Muted", disabled: true, showValue: false }),
        e("button", { type: "reset" }, "Reset gain"),
      ),
    );
  });
  const form = page.locator("#range-fixture");
  const gain = form.getByRole("slider", { name: "Gain" });
  await expect(form.getByRole("slider", { name: "Muted" })).toBeDisabled();
  await expect(form.locator("output")).toHaveText("3 dB");
  await form.getByRole("button", { name: "Raise" }).click();
  await expect(gain).toHaveValue("3.5");
  await expect(form.locator("output")).toHaveText("3.5 dB");
  await gain.press("End");
  await expect(gain).toHaveAttribute("aria-valuetext", "10 dB");
  expect(
    await gain.evaluate((el: HTMLInputElement) =>
      new FormData(el.form!).get("gain"),
    ),
  ).toBe("10");
  const thumb = (await form
    .locator(".dm-slider__thumb")
    .first()
    .boundingBox())!;
  const input = (await gain.boundingBox())!;
  expect(thumb.x).toBeCloseTo(input.x);
  await form.getByRole("button", { name: "Reset gain" }).click();
  await expect(gain).toHaveValue("3");
  await expect(form.locator("output")).toHaveText("3 dB");
  await expect(gain).toHaveAttribute("aria-valuetext", "3 dB");
});
