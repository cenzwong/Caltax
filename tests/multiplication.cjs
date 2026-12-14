// Optional Chromium checks against the rendered lesson.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const f = require("../book/assets/cases.json");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1400, height: 1120 },
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      (process.env.BOOK_URL || "http://127.0.0.1:8764") +
        "/visual-guide/multiplication.html",
      { waitUntil: "domcontentloaded" },
    );
    const root = page.locator("caltax-demo[kind=multiply]");
    const get = (s) => root.locator(s);
    const click = (k) => get("[data-action=" + k + "]").click();
    const input = (i) => get("[data-id]").nth(i);
    const entries = async (sel) =>
      (
        await get(sel + " [data-cell] text:first-of-type").allTextContents()
      ).map((n) => (n === "·" ? null : Number(n.replace("−", "-"))));
    const capture = async (name) => {
      if (process.env.PREVIEW_DIR)
        await root.screenshot({
          path: process.env.PREVIEW_DIR + "/" + name + ".png",
          animations: "disabled",
        });
    };
    await input(0).waitFor();
    assert.deepEqual(await entries(".operand"), [...f.source, ...f.a]);
    await capture("inputs");
    for (let i = 0; i < 3; i++) {
      await click("next");
      assert.ok(
        (await get(".instruction").textContent()).includes(
          "Coefficient " + f.a[i],
        ),
      );
      await click("next");
      assert.deepEqual(
        await entries(".work div:last-child"),
        f.source.map((v) => v * f.a[i]),
      );
      if (i === 1) await capture("scale");
      await click("next");
      assert.deepEqual(
        await entries(".work div:last-child"),
        [
          [4, 5, 6, null, null, null],
          [null, 8, null, 10, 12, null],
          [null, null, 12, null, 15, 18],
        ][i],
      );
    }
    await click("next");
    assert.deepEqual(await entries(".cv-sum"), f.product);
    await click("next");
    assert.match(
      await get(".cv-insight").textContent(),
      /6 × 2 = 12.*5 × 3 = 15.*12 \+ 15 = 27/s,
    );
    assert.deepEqual(
      await get(".operand [data-cell]:has(rect)").evaluateAll((nodes) =>
        nodes.map((n) => n.dataset.cell),
      ),
      ["1", "2", "1", "2"],
    );
    await capture("inspect");
    for (let i = 0; i < 6; i++) {
      await get(".cv-sum [role=button]").nth(i).press("Enter");
      assert.ok(
        (await get(".cv-insight").textContent()).startsWith(
          ["x²", "xy", "xz", "y²", "yz", "z²"][i] +
            " coefficient = " +
            f.product[i],
        ),
      );
    }
    await page.keyboard.press("ArrowLeft");
    assert.equal(
      await get(".cv-sum [aria-pressed=true]").getAttribute("data-cell"),
      "4",
    );
    await click("previous");
    assert.match(await get(".cv-prompt").textContent(), /Add/);
    await input(4).fill("0");
    assert.deepEqual(await entries(".cv-sum"), [4, 5, 18, 0, 15, 18]);
    await input(0).fill("-2");
    assert.deepEqual(await entries(".cv-sum"), [-2, 5, 0, 0, 15, 18]);
    await click("square");
    await click("inspect");
    assert.deepEqual(await entries(".cv-sum"), f.square);
    await input(0).fill("3");
    assert.equal(await input(3).inputValue(), "3");
    await get("[type=checkbox]").uncheck();
    assert.ok(await input(3).isEnabled());
    await click("reset");
    await click("play");
    await page.waitForFunction(() =>
      document
        .querySelector("[kind=multiply] .cv-prompt")
        .textContent.startsWith("1"),
    );
    await input(3).fill("-3");
    assert.equal(await get("[data-action=play]").textContent(), "Play steps");
    assert.match(await get(".instruction").textContent(), /Coefficient -3/);
    await click("reset");
    assert.deepEqual(await entries(".operand"), [...f.source, ...f.a]);
    assert.ok(await get("[data-action=previous]").isDisabled());
    await click("inspect");
    const event = page.waitForEvent("download");
    await click("download");
    const svg = fs.readFileSync(await (await event).path(), "utf8");
    assert.match(svg, /12 \+ 15 = 27/);
    if (process.env.PREVIEW_DIR)
      fs.writeFileSync(process.env.PREVIEW_DIR + "/inspect.svg", svg);
    assert.doesNotMatch(svg, /NaN|undefined|var\(/);
    assert.equal(
      await page.evaluate(
        (s) =>
          new DOMParser()
            .parseFromString(s, "image/svg+xml")
            .querySelectorAll("svg [data-cell]").length,
        svg,
      ),
      30,
    );
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() =>
      document.querySelector(".quarto-color-scheme-toggle").click(),
    );
    await page.locator("body.quarto-dark").waitFor();
    assert.ok(
      await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await capture("mobile");
    await get(".cv-sum [data-cell='1']").click();
    assert.match(await get(".cv-insight").textContent(), /xy coefficient = 13/);
    await click("reset");
    await click("play");
    await click("play");
    assert.equal(await get("[data-action=play]").textContent(), "Play steps");
    await get("[type=checkbox]").check();
    assert.deepEqual(await entries(".operand"), [...f.source, ...f.source]);
    await click("inspect");
    assert.deepEqual(await entries(".cv-sum"), [16, 40, 48, 25, 60, 36]);
    assert.deepEqual(errors, []);
    console.log("Multiplication browser checks passed");
  } finally {
    await browser.close();
  }
})();
