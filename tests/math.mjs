import assert from "node:assert/strict";
import f from "../book/assets/cases.json" with { type: "json" };
import {
  points,
  permute,
  product,
  solve,
  index,
} from "../book/assets/math.mjs";
assert.deepEqual(points(2), f.coordinates);
points(8).forEach((x, i) => assert.equal(index(x), i));
assert.deepEqual(permute(f.a, [1, 2, 0]), [3, 1, 2]);
const { result, matrix } = product(f.a, f.a);
assert.deepEqual(result, f.square);
assert.deepEqual(matrix, f.matrix);
const { n, c, A, b, point, best } = f.allocation;
for (const r of solve(n, c, A, b)) {
  assert.equal(r.best, best);
  assert.deepEqual(r.winners, [point]);
}
assert.equal(product([-4, -3, -1], [-2, -5, -3], "Max-plus").result[1], -5);
assert.equal(product([-4, -3, -1], [-2, -5, -3], "Min-plus").result[1], -9);
assert.deepEqual(
  product([1, 0, 1], [0, 1, 0], "Boolean").result,
  [0, 1, 0, 0, 1, 0],
);
assert.deepEqual(
  solve(2, [1, 1, 0], [[2, 2, 0]], [3]).map((r) => r.best),
  [1, 1.5],
);
assert.deepEqual(
  solve(2, [1, 1, 1], [], []).map((r) => r.winners.length),
  [6, 3],
);
assert.deepEqual(
  solve(2, [1, 1, 1], [[1, 1, 1]], [1]).map((r) => r.winners.length),
  [0, 0],
);
assert.equal(solve(2, [1, 1, 1], [[1, 0, 0]], [0])[1].winners.length, 2);

{
  const math = await import("../book/assets/math.mjs");
  const fs = await import("node:fs");
  for (const { a, c, q, r } of JSON.parse(
    fs.readFileSync("book/assets/division.json"),
  )) {
    const d = math.divmod(c, a, { trace: true });
    assert.deepEqual(
      d.quotient.map((x) => x || 0),
      q,
    );
    assert.deepEqual(d.remainder, r);
    let residual = c.slice();
    for (const s of d.steps) {
      assert.deepEqual(s.residual_before, residual);
      for (const [t, v] of s.translated_contributions)
        residual[math.index(t)] -= v;
      assert.deepEqual(residual, s.residual_after);
    }
    if (r.some(Boolean)) assert.throws(() => math.divide(c, a));
    else
      assert.deepEqual(
        math.divide(c, a).map((x) => x || 0),
        q,
      );
  }
  assert.throws(() => math.divmod([1], [0]));
  assert.deepEqual(math.divmod([1], [1, 2, 3]).remainder, [1]);
  assert.equal(
    math.isDivisible([1, 0, 1e-10], [1, 0, 0], { atol: 1e-9 }),
    true,
  );
}
{
  const { squareRoot, fitLinear } = await import("../book/assets/math.mjs");
  assert.deepEqual(squareRoot([0, 0, 0, 4, -12, 9]), [0, -2, 3]);
  assert.deepEqual(squareRoot([0, 0, 0, 0, 0, 0]), [0, 0, 0]);
  assert.throws(() => squareRoot([1, 0, 0, 1, 0, 1]));
  assert.throws(() => squareRoot([-1, 0, 0, 0, 0, 0]));
  const q = fitLinear([1, 2, 3], [1, 4, 6, 4, 12, 10]);
  const error = product([1, 2, 3], q).result.map(
    (x, i) => x - [1, 4, 6, 4, 12, 10][i],
  );
  assert(Math.hypot(...error) < 1);
  for (const row of [
    [1, 2, 3, 0, 0, 0],
    [0, 1, 0, 2, 3, 0],
    [0, 0, 1, 0, 2, 3],
  ])
    assert(Math.abs(row.reduce((s, v, i) => s + v * error[i], 0)) < 1e-12);
}
