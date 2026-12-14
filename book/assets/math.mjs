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
export function product(a, b, mode = "Standard", visit) {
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
      visit?.(p, q, r, score);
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

// Numerical single-divisor division. Packed order is descending lex.
function triangle(v) {
  if (!v.length || !Number.isInteger(degree(v)) || !v.every(Number.isFinite))
    throw Error("Enter complete triangular rows of finite numbers.");
}
export function leadingCoordinate(a) {
  triangle(a);
  const p = a.findIndex((x) => x !== 0);
  if (p < 0) throw RangeError("Division by zero stamp");
  return points(degree(a))[p];
}
export const translate = (t, u) => t.map((x, i) => x + u[i]);
export function divmod(c, a, { trace = false, atol = 0, rtol = 0 } = {}) {
  triangle(c);
  if (![atol, rtol].every((x) => Number.isFinite(x) && x >= 0))
    throw Error("Invalid tolerance");
  const pivot = leadingCoordinate(a),
    lead = a[index(pivot)],
    n = degree(c) - degree(a),
    q = Array(size(Math.max(n, 0))).fill(0),
    r = c.slice(),
    steps = [],
    terms = points(degree(a)).filter((t) => a[index(t)] !== 0);
  points(n).forEach((beta, j) => {
    const gamma = translate(pivot, beta),
      scale = (q[j] = r[index(gamma)] / lead);
    const before = trace && r.slice(),
      contributions = [];
    for (const t of terms) {
      const target = translate(t, beta),
        v = a[index(t)] * scale;
      r[index(target)] -= v;
      if (trace) contributions.push([target, v]);
    }
    if (trace)
      steps.push({
        step_index: j,
        pivot_coordinate: pivot,
        pivot_coefficient: lead,
        quotient_coordinate: beta,
        residual_coordinate: gamma,
        recovered_coefficient: scale,
        translated_contributions: contributions,
        residual_before: before,
        residual_after: r.slice(),
        quotient_after: q.slice(),
      });
  });
  triangle(q);
  triangle(r);
  return {
    quotient: q,
    remainder: r,
    steps,
    agrees: r.every((v, i) => Math.abs(v) <= atol + rtol * Math.abs(c[i])),
    unstable: a.some((v) => Math.abs(lead) < 1e-8 * Math.abs(v)),
  };
}
export const isDivisible = (c, a, options) => divmod(c, a, options).agrees;
export function divide(c, a, options) {
  const d = divmod(c, a, options);
  if (!d.agrees) throw Error("Nonzero remainder");
  return d.quotient;
}

// Real quadratic only. Recover signed entries from one nonzero corner.
export function squareRoot(c, { atol = 0, rtol = 0 } = {}) {
  triangle(c);
  if (
    c.length !== 6 ||
    ![atol, rtol].every((x) => Number.isFinite(x) && x >= 0)
  )
    throw Error("Supply six quadratic entries and valid tolerances.");
  const corners = [c[0], c[3], c[5]];
  if (corners.some((x) => x < 0))
    throw Error("A squared corner cannot be negative.");
  const i = corners.indexOf(Math.max(...corners)),
    lead = Math.sqrt(corners[i]);
  const cross = [
    [0, 1, 2],
    [1, 3, 4],
    [2, 4, 5],
  ];
  const q = corners.map((_, j) =>
    !lead ? 0 : i === j ? lead : c[cross[i][j]] / (2 * lead),
  );
  triangle(q);
  const check = product(q, q).result;
  triangle(check);
  const bad = check.findIndex(
    (x, j) => Math.abs(x - c[j]) > atol + rtol * Math.abs(c[j]),
  );
  if (bad >= 0)
    throw Error(
      "Candidate [" +
        q.join(", ") +
        "] gives " +
        check[bad] +
        " at " +
        monomialName(bad) +
        ", expected " +
        c[bad] +
        ".",
    );
  return q;
}
const monomialName = (i) => ["x²", "xy", "xz", "y²", "yz", "z²"][i];

// Orthogonal Givens rotations on the augmented matrix of the teaching example.
export function fitLinear(a, c) {
  triangle(a);
  triangle(c);
  if (a.length !== 3 || c.length !== 6 || !a[0])
    throw Error(
      "Expected a linear stamp with a nonzero apex and quadratic data.",
    );
  const rows = product(a, [0, 0, 0]).matrix.map((line, i) => [...line, c[i]]);
  for (let j = 0; j < 3; j++)
    for (let i = j + 1; i < 6; i++) {
      const x = rows[j][j],
        y = rows[i][j],
        norm = Math.hypot(x, y);
      if (!y) continue;
      const cs = x / norm,
        sn = y / norm;
      for (let k = j; k < 4; k++) {
        const u = rows[j][k],
          v = rows[i][k];
        rows[j][k] = cs * u + sn * v;
        rows[i][k] = cs * v - sn * u;
      }
    }
  const q = [0, 0, 0];
  for (let j = 2; j >= 0; j--)
    q[j] = (rows[j][3] - dot(rows[j].slice(0, 3), q)) / rows[j][j];
  triangle(q);
  return q;
}
