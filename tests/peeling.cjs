// Optional Playwright smoke test against the rendered book.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const cases = require("../book/assets/division.json");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(4500);
    await page.goto(
      (process.env.BOOK_URL || "http://127.0.0.1:8764") +
        "/visual-guide/division.html",
      { waitUntil: "domcontentloaded" },
    );
    const get = (id) => page.locator("#" + id);
    await get("board").locator("svg").first().waitFor();
    const cells = (i) =>
      get("board")
        .locator("svg")
        .nth(i)
        .locator("[data-cell] text:first-of-type")
        .allTextContents()
        .then((v) => v.map((x) => x.replace("−", "-")));
    await get("speed").selectOption("1100");
    await get("play").click();
    await page.waitForFunction(
      () => document.getElementById("step").value === "3",
    );
    await page.waitForTimeout(1050);
    await get("reset").click();
    for (const id of ["coords", "poly", "matrix"]) await get(id).check();
    for (const [i, item] of cases.entries()) {
      await get("sample").selectOption(String(i));
      assert.deepEqual(
        await cells(1),
        item.q.map(() => "?"),
      );
      for (let j = 0; j < item.q.length; j++) {
        await get("next").click();
        assert.deepEqual(
          await cells(1),
          item.q.map((x, k) => (k <= j ? String(x) : "?")),
        );
        assert.equal(await get("details").locator("tr.active").count(), 1);
        if (i === 0)
          assert.deepEqual(
            (await cells(4)).map(Number),
            [[0, 2, 3, 4, 12, 9], [0, 0, 3, 0, 6, 9], item.r][j],
          );
      }
      assert.deepEqual((await cells(4)).map(Number), item.r);
      assert.match(
        await get("report").innerText(),
        item.r.some(Boolean) ? /Nonzero/ : /Exact/,
      );
      await get("back").click();
      assert.equal(await get("step").inputValue(), String(item.q.length - 1));
      await get("reset").click();
      assert.equal(await get("step").inputValue(), "0");
    }
    await get("step").press("ArrowRight");
    assert.equal(await get("step").inputValue(), "1");
    const downloaded = page.waitForEvent("download");
    await get("save").click();
    const svg = fs.readFileSync(await (await downloaded).path(), "utf8");
    assert(svg.startsWith("<svg") && svg.includes("−"));
    await get("play").click();
    await get("pause").click();
    await get("reset").click();
    await get("play").click();
    await get("stamp").fill("0");
    assert.match(await get("report").innerText(), /zero/);
    await get("stamp").fill("1 2");
    assert.match(await get("report").innerText(), /triangular/);
    await get("stamp").fill("1");
    await get("dividend").fill(Array(45).fill(1).join(" "));
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.evaluate(() => document.body.classList.add("quarto-dark"));
    await get("step").press("End");
    assert.equal(await get("step").inputValue(), "45");
    await get("back").click();
    await get("next").click();
    assert.equal(
      await get("board").evaluate(
        (b) => b.getAnimations({ subtree: true }).length,
      ),
      0,
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await get("pivot").selectOption("1");
    await get("m").selectOption("3");
    await get("pivot").selectOption("4");
    assert.match(await get("region").innerText(), /12 independent/);
    await get("cell").selectOption("0");
    assert.match(await get("comparison").innerText(), /New quotient/);
    await get("squareInput").fill("1 0 0 1 0 1");
    assert.match(await get("check").innerText(), /expected/);
    await get("noise").press("End");
    assert.match(await get("errors").innerText(), /Least squares/);
    assert.deepEqual(errors, []);
    console.log("Chromium peeling checks passed");
  } finally {
    await browser.close();
  }
})();
