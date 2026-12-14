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
