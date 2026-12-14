export const size = (n) => ((n + 1) * (n + 2)) / 2;
export const index = ([i, j, k]) => ((j + k) * (j + k + 1)) / 2 + k;
export function points(n) {
  const result = [];
  for (let r = 0; r <= n; r++)
    for (let k = 0; k <= r; k++) result.push([n - r, r - k, k]);
  return result;
}
export const degree = (a) => (Math.sqrt(1 + 8 * a.length) - 3) / 2;
export const permute = (a, order) =>
  points(degree(a)).map((t) => a[index(order.map((i) => t[i]))]);
const rings = {
  Standard: [0, (a, b) => a * b, (a, b) => a + b, "×", "+"],
  "Max-plus": [-Infinity, (a, b) => a + b, Math.max, "+", "max"],
  "Min-plus": [Infinity, (a, b) => a + b, Math.min, "+", "min"],
  Boolean: [0, (a, b) => Number(Boolean(a && b)), Math.max, "AND", "OR"],
};
export function product(a, b, mode = "Standard") {
  const [zero, mul, add, op, combine] = rings[mode];
  const terms = points(degree(a) + degree(b)).map(() => []);
  const result = terms.map(() => zero);
  const matrix = terms.map(() => b.map(() => 0));
  const right = points(degree(b));
  points(degree(a)).forEach((t, p) =>
    right.forEach((u, q) => {
      const r = index(t.map((v, i) => v + u[i]));
      matrix[r][q] = a[p];
      const score = mul(a[p], b[q]);
      result[r] = add(result[r], score);
      terms[r].push("(" + a[p] + " " + op + " " + b[q] + ")");
    }),
  );
  return { matrix, result, terms, combine };
}

export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const eps = 1e-9;
const near = (x, y) => Math.abs(x - y) < eps;
export function solve(n, c, A, b) {
  let polygon = n
    ? [
        [n, 0, 0],
        [0, n, 0],
        [0, 0, n],
      ]
    : [[0, 0, 0]];
  // Walk each boundary edge and insert crossings in cyclic order.
  A.forEach((row, i) => {
    const clipped = [];
    polygon.forEach((x, j) => {
      const y = polygon[(j + 1) % polygon.length];
      const s = dot(row, x) - b[i],
        t = dot(row, y) - b[i];
      if (s <= eps) clipped.push(x);
      if ((s > eps && t < -eps) || (t > eps && s < -eps))
        clipped.push(x.map((v, k) => v + ((y[k] - v) * s) / (s - t)));
    });
    polygon = clipped.filter(
      (x, j) =>
        clipped.findIndex((y) => x.every((v, k) => near(v, y[k]))) === j,
    );
  });
  function optimum(feasible) {
    const best = Math.max(...feasible.map((x) => dot(x, c)));
    return {
      feasible,
      best,
      winners: feasible.filter((x) => near(dot(x, c), best)),
    };
  }
  return [
    optimum(
      points(n).filter((x) => A.every((row, i) => dot(x, row) <= b[i] + eps)),
    ),
    optimum(polygon),
  ];
}
