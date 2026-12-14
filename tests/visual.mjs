import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  renderCaltax,
  renderEquation,
  rowsOf,
  monomial,
} from "../src/caltax/caltax-visual.mjs";
import { points, size, product } from "../book/assets/math.mjs";
import {
  names,
  illustration,
  initial,
  shifted,
  traceProduct,
  differentiate,
  explanation,
} from "../book/assets/illustrations.mjs";
import f from "../book/assets/cases.json" with { type: "json" };

for (let n = 0; n <= 10; n++) {
  const rows = rowsOf(points(n).map((_, p) => p));
  assert.equal(rows.length, n + 1);
  const svg = renderCaltax(rows, { labels: "index", interactive: true });
  assert.equal(svg.match(/role="button"/g).length, size(n));
  assert.ok(!/NaN|undefined/.test(svg));
}
assert.equal(monomial([12, 2, 0]), "x¹²y²");
assert.deepEqual(f.coordinates.map(monomial), [
  "x²",
  "xy",
  "xz",
  "y²",
  "yz",
  "z²",
]);
const unsafe = renderCaltax([["<script>"], ["-12.5", "1/3"]], {
  highlight: [2],
  theme: "dark",
});
assert.ok(
  unsafe.includes("&lt;script&gt;") &&
    unsafe.includes("−12.5") &&
    unsafe.includes("1/3"),
);
assert.ok(!unsafe.includes("<script>"));
assert.throws(() => renderCaltax([["a", "b"]]));
assert.throws(() => rowsOf([1, 2]));
const eq = renderEquation([
  { rows: [[1]] },
  { type: "operator", value: "+" },
  { rows: [["a"], ["b", "c"]] },
]);
assert.ok(eq.includes("translate(0 26)"));
const copies = shifted(f.a);
assert.deepEqual(copies[0], [1, 2, 3, null, null, null]);
assert.deepEqual(copies[1], [null, 2, null, 4, 6, null]);
assert.deepEqual(copies[2], [null, null, 3, null, 6, 9]);
assert.deepEqual(
  f.square.map((_, p) => copies.reduce((v, c) => v + (c[p] ?? 0), 0)),
  f.square,
);
for (let axis = 0; axis < 3; axis++) {
  assert.deepEqual(
    differentiate(f.square, axis).values,
    f.a.map((x) => 2 * f.a[axis] * x),
  );
}
for (const kind of names) {
  const s = initial(kind, f);
  const svg = illustration(kind, s, f, true);
  assert.ok(svg.includes("<svg") && !/NaN|undefined/.test(svg), kind);
  assert.ok(explanation(kind, s, f));
  const file = readFileSync(
    new URL("../book/assets/generated/" + kind + ".svg", import.meta.url),
    "utf8",
  );
  assert.ok(!/NaN|undefined|var\(--/.test(file), kind);
}
for (const a of [f.a, [0, 0, 0], [0, 2, 3], [6, 6, 6]]) {
  const result = product(a, a).result;
  assert.deepEqual(
    result.map((_, p) => shifted(a).reduce((v, c) => v + (c[p] ?? 0), 0)),
    result,
  );
}
assert.match(explanation("ice", initial("ice", f), f), /2 × 3.*3 × 2.*12/);
assert.match(
  explanation("allocation", initial("allocation", f), f),
  /4,4,2.*48/,
);
console.log(
  "Visual fixtures, layout and " + names.length + " illustrations passed",
);
assert.equal(
  readFileSync(new URL("../book/assets/notation.svg", import.meta.url), "utf8"),
  readFileSync(
    new URL("../book/assets/generated/square.svg", import.meta.url),
    "utf8",
  ),
  "README notation must match the square fixture",
);

const demo = traceProduct(f.source, f.a);
assert.deepEqual(demo.result, f.product);
assert.deepEqual(demo.copies, [
  [4, 5, 6, null, null, null],
  [null, 8, null, 10, 12, null],
  [null, null, 12, null, 15, 18],
]);
for (const a of [f.source, f.a, [-1, 0, 4]]) {
  for (const b of [f.a, [0, -2, 1], [0, 0, 0]]) {
    const { sources, copies, result } = traceProduct(a, b);
    for (const [r, value] of result.entries()) {
      let total = 0;
      for (const [q, copy] of copies.entries()) {
        const p = sources[q][r];
        if (p === null) {
          assert.equal(copy[r], null);
          continue;
        }
        assert.deepEqual(
          points(1)[p].map((v, i) => v + points(1)[q][i]),
          f.coordinates[r],
        );
        assert.equal(copy[r], a[p] * b[q]);
        total += copy[r];
      }
      assert.equal(total, value);
    }
  }
}
