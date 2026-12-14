import {
  points,
  index,
  permute,
  product,
  solve,
  dot,
  size,
  degree,
} from "./math.mjs";
import {
  renderEquation,
  renderCaltax,
  rowsOf,
  frame,
  textAt,
  monomial,
} from "./caltax-visual.mjs";

export const names = [
  "comparison",
  "growth",
  "addition",
  "square",
  "shift",
  "multiply",
  "symmetry",
  "ice",
  "derivative",
  "allocation",
  "probability",
  "columns",
  "stages",
  "packing",
  "heat",
  "patch",
  "diffusion",
  "graded",
  "basis",
];
const tri = (values, options = {}) => ({
  type: "caltax",
  rows: rowsOf(values),
  ...options,
});
const op = (value) => ({ type: "operator", value });
const xyz = [1, 2, 3];
const ink = "#15284a";
const vars = ["x", "y", "z"];
export const labels = points(2).map(monomial);
export const flavours = ["Vanilla", "Chocolate", "Strawberry"];
export const pairs = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 1],
  [1, 2],
  [2, 2],
];
export function initial(kind, f) {
  return {
    a: kind === "square" ? [1, 1, 1] : [...f.a],
    ...(kind === "multiply" && { a: [...f.source], b: [...f.a] }),
    p: kind === "ice" ? 4 : kind === "addition" ? 0 : 1,
    axis: 0,
    step: 3,
    n: kind === "allocation" ? f.allocation.n : 2,
    order: [0, 1, 2],
    ring: "Max-plus",
  };
}
function comparison() {
  const path =
    "M35 63H23V127H35 M125 63H137V127H125 M215 39H203V151H215 M305 39H317V151H305";
  const matrix =
    '<path d="' +
    path +
    '" stroke="' +
    ink +
    '" stroke-width="3" fill="none"/>';
  const letters = [
    [56, 95, "a"],
    [104, 95, "b"],
    [235, 70, "a"],
    [285, 70, "b"],
    [235, 120, "c"],
    [285, 120, "d"],
  ];
  const triangle = renderCaltax([["a"], ["b", "c"]]).replace(
    "<svg ",
    '<svg x="367" y="30" ',
  );
  return frame(
    540,
    220,
    matrix +
      letters.map((v) => textAt(...v, 27, ink)).join("") +
      triangle +
      ["Vector", "Matrix", "Caltax"]
        .map((name, i) => textAt(80 + i * 180, 195, name, 19, ink))
        .join(""),
    "Vector a b, matrix a b over c d, Caltax a over b c",
  );
}
function target(p, name, body, interactive, selected) {
  return (
    '<g data-cell="' +
    p +
    '" ' +
    (interactive
      ? 'role="button" tabindex="0" aria-label="' +
        name +
        '" aria-pressed="' +
        selected +
        '"'
      : "") +
    "><title>" +
    name +
    "</title>" +
    body +
    "</g>"
  );
}
function ice(s, result, interactive) {
  const creams = ["#ffdc92", "#995834", "#fa91aa"];
  let body =
    '<path d="M300 50L100 326H500Z" stroke="#94aabb" stroke-width="2" fill="none"/>';
  points(2).forEach(([, j, k], p) => {
    const [l, r] = pairs[p],
      x = 300 + 100 * (k - j),
      y = 64 + 135 * (j + k);
    const name = flavours[l] + " + " + flavours[r];
    const scoop = (x, y, i) =>
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="16" fill="' +
      creams[i] +
      '" stroke="#634329" stroke-width="1.2"/>';
    const cone =
      '<path d="M-17 -28H17L0 7Z" fill="#dfa45c" stroke="#895a24"/><path d="M-9 -11L9 -26M9 -11L-9 -26" stroke="#ae742f"/>' +
      scoop(-9, -33, l) +
      scoop(9, -39, r);
    body += target(
      p,
      name + " = " + result[p],
      '<g transform="translate(' +
        x +
        " " +
        y +
        ')"><rect x="-96" y="-61" width="192" height="126" rx="18" stroke="' +
        (s.p === p ? "#007568" : "none") +
        '" stroke-width="2" fill="' +
        (s.p === p ? "#ddf6ee" : "white") +
        '"/>' +
        cone +
        textAt(0, 25, result[p], 26, ink) +
        textAt(0, 50, name, 13, ink) +
        "</g>",
      interactive,
      s.p === p,
    );
  });
  return frame(
    600,
    404,
    body,
    "Ordered two-scoop selections by flavour: " + result.join(", "),
    interactive,
  );
}
function allocation(s, f) {
  const { A, b, c } = f.allocation;
  const [integer, continuous] = solve(s.n, c, A, b);
  const pos = ([i, j, k]) => [
    250 + ((k - j) * 189) / s.n,
    345 - (i * 310) / s.n,
  ];
  const pts = (ts) => ts.map(pos).join(" ");
  let body =
    '<polygon points="' +
    pts([
      [s.n, 0, 0],
      [0, s.n, 0],
      [0, 0, s.n],
    ]) +
    '" fill="#f0f3fa" stroke="#8192af"/><polygon points="' +
    pts(continuous.feasible) +
    '" fill="#b6eee0" stroke="#007568" stroke-width="2"/>';
  for (const t of points(s.n)) {
    const [x, y] = pos(t),
      win = integer.winners.some((u) => index(u) === index(t));
    const ok = integer.feasible.some((u) => index(u) === index(t));
    body +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (win ? 11 : 5) +
      '" fill="' +
      (win ? "#c85917" : ok ? "#007568" : "#a5b0cd") +
      '"><title>(' +
      t +
      ") · " +
      dot(t, c) +
      "</title></circle>";
  }
  return frame(
    500,
    390,
    body +
      textAt(250, 14, "7 per unit", 16, ink) +
      textAt(65, 370, "4 per unit", 16, ink) +
      textAt(435, 370, "2 per unit", 16, ink),
    "Best allocation " +
      integer.winners.join(" or ") +
      ", score " +
      integer.best,
  );
}
// Keep zero products distinct from positions outside a translated copy.
export function traceProduct(a, b) {
  const count = size(degree(a) + degree(b));
  const copies = b.map(() => Array(count).fill(null));
  const sources = b.map(() => Array(count).fill(null));
  const { result } = product(a, b, "Standard", (p, q, r, score) => {
    copies[q][r] = score;
    sources[q][r] = p;
  });
  return { result, copies, sources };
}
export function shifted(a, b = a) {
  return traceProduct(a, b).copies;
}
export const copyFills = ["#dbeaff", "#c9f3eb", "#f1dfff"];
function shift(s, theme) {
  const copies = shifted(s.a, s.b);
  const { matrix } = product(s.a, s.a);
  const parts = [];
  copies.forEach((values, i) => {
    if (i) parts.push(op("+"));
    const raw = values.map((x, p) =>
      x === null ? "·" : s.step < 2 ? matrix[p][i] : x,
    );
    const fills = values.map((x) => (x === null ? null : copyFills[i]));
    parts.push(
      tri(s.step === 0 ? s.a : raw, {
        fills: s.step === 0 ? Array(3).fill(fills.find(Boolean)) : fills,
      }),
    );
  });
  return renderEquation(parts, { theme });
}
export function differentiate(v, axis) {
  const source = points(1).map((t) =>
    index(t.map((x, i) => x + Number(i === axis))),
  );
  return { source, values: source.map((p) => v[p] * points(2)[p][axis]) };
}
export function illustration(kind, s, f, interactive = false) {
  const { a, p, n, axis } = s;
  const { result, matrix } = product(a, s.b ?? a);
  const theme = interactive ? "auto" : "light";
  const eq = (...parts) =>
    renderEquation(parts, { theme, wrap: interactive && s.narrow });
  const pick = { interactive, highlight: [p] };
  const single = (v, opts) => renderCaltax(rowsOf(v), { theme, ...opts });
  switch (kind) {
    case "comparison":
      return comparison();
    case "ice":
      return ice(s, result, interactive);
    case "allocation":
      return allocation(s, f);
    case "square":
      return eq(
        tri(a, { colors: xyz }),
        op("×"),
        tri(a, { colors: xyz }),
        op("="),
        tri(result, { labels: "monomial", ...pick }),
      );
    case "multiply":
    case "shift": {
      const copies = shift(s, theme);
      if (interactive || s.step !== 3) return copies;
      const sum = renderCaltax(rowsOf(result), {
        labels: "monomial",
      });
      const width = Number(copies.match(/width="(\d+)"/)[1]);
      const sumWidth = Number(sum.match(/width="(\d+)"/)[1]);
      return frame(
        width,
        470,
        copies +
          textAt(width / 2, 234, "↓", 26, ink) +
          sum.replace(
            "<svg ",
            '<svg x="' + (width - sumWidth) / 2 + '" y="250" ',
          ),
        explanation(kind, s, f),
      );
    }
    case "addition":
      return eq(
        tri(a, { highlight: [p] }),
        op("+"),
        tri([4, 5, 6], { highlight: [p] }),
        op("="),
        tri(
          a.map((x, i) => x + i + 4),
          pick,
        ),
      );
    case "growth":
      return single(
        points(n).map((_, i) => i),
        { labels: "index", ...pick },
      );
    case "basis":
      return single(
        points(n).map((_, i) => Number(i === p)),
        { labels: "monomial", ...pick },
      );
    case "symmetry":
      return eq(
        tri(a, { colors: xyz }),
        op("→"),
        tri(permute(a, s.order), { colors: permute(xyz, s.order) }),
      );
    case "derivative": {
      const { source, values } = differentiate(result, axis);
      return eq(
        tri(result, { highlight: source, labels: "monomial" }),
        op("∂" + vars[axis] + " →"),
        tri(values, { colors: xyz, labels: "monomial" }),
      );
    }
    case "columns":
      return eq(
        tri(a, { colors: xyz }),
        op("×"),
        op(vars[axis]),
        op("="),
        tri(
          matrix.map((row) => row[axis]),
          {
            labels: "monomial",
            highlight: points(2).flatMap((t, i) => (t[axis] ? [i] : [])),
          },
        ),
      );
    case "stages": {
      const b = [2, 5, 1],
        scores = product(a, b, s.ring).result;
      return eq(
        tri(a),
        op("⋆"),
        tri(b),
        op("="),
        tri(scores, { labels: "index", ...pick }),
      );
    }
    case "packing":
      return single(
        points(n).map((_, i) => i),
        {
          ...pick,
          labels: points(n).map(([, j, k]) => "M[" + (j + k) + "," + k + "]"),
        },
      );
    case "probability":
    case "heat": {
      const total = result.reduce((sum, v) => sum + v, 0);
      const colors = result.map(
        (v) =>
          "rgb(" +
          [231, 249, 247]
            .map(
              (x, i) =>
                x - Math.round(([131, 51, 83][i] * v) / Math.max(...result)),
            )
            .join(",") +
          ")",
      );
      return single(
        kind === "heat" ? result : result.map((x) => x + "/" + total),
        { fills: colors, labels: "monomial", ...pick },
      );
    }
    case "patch": {
      const t = s.n / 10;
      return single(
        [t * t, 2 * t * (1 - t), 0, (1 - t) ** 2, 0, 0].map((x) =>
          x.toFixed(2),
        ),
        { labels: "monomial", highlight: [1] },
      );
    }
    case "diffusion": {
      const h = s.n / 60;
      return eq(
        tri([1, 0, 0]),
        op("→"),
        tri(
          [1 - 2 * h, h, h].map((x) => x.toFixed(2)),
          { colors: xyz },
        ),
      );
    }
    case "graded":
      return eq(
        tri([1]),
        op("+"),
        tri([1, 1, 0], { labels: "monomial" }),
        op("+"),
        tri([0, 1, 0, 0, 0, 0], { labels: "monomial" }),
      );
    default:
      throw RangeError("Unknown illustration: " + kind);
  }
}
export function explanation(kind, s, f) {
  const { a, p, n, axis } = s;
  const { result, terms, matrix } = product(a, a);
  const t = points(n)[p];
  const term = labels[p];
  switch (kind) {
    case "comparison":
      return "One row, a rectangle, then a triangle. Read each shape from top to bottom.";
    case "square":
      return term + "  ·  " + terms[p].join(" + ") + " = " + result[p];
    case "ice":
      return (
        pairs[p].map((i) => flavours[i]).join(" + ") +
        "  ·  " +
        terms[p].join(" + ") +
        " = " +
        result[p]
      );
    case "addition":
      return a[p] + " + " + (p + 4) + " = " + (a[p] + p + 4) + " at " + vars[p];
    case "growth":
      return (
        "Degree " +
        n +
        " · " +
        points(n).length +
        " positions. Address " +
        p +
        " is (" +
        t.join(", ") +
        ")."
      );
    case "packing":
      return "Address " + p + " → row " + (t[1] + t[2]) + ", column " + t[2];
    case "basis":
      return (
        "A single 1 selects " + monomial(t) + ". All other coefficients vanish."
      );
    case "symmetry":
      return (
        "Read from (" +
        s.order.map((i) => "ijk"[i]).join(", ") +
        "). The values move with their colours."
      );
    case "allocation": {
      const [r] = solve(n, f.allocation.c, f.allocation.A, f.allocation.b);
      return (
        "Orange wins · (" +
        r.winners.join(") or (") +
        ") earns " +
        r.best +
        ". Teal marks other feasible choices."
      );
    }
    case "multiply":
      return "Scale A by each entry of B and add like terms.";
    case "shift":
      return [
        "Start with three copies of the same triangle.",
        "Shift each copy towards its own corner.",
        "Scale the copies by " + a.join(", ") + ", respectively.",
        "Add the overlaps. The middle of the base receives " +
          terms[4].join(" + ") +
          " = " +
          result[4] +
          ".",
      ][s.step];
    case "derivative":
      return (
        "Keep terms containing " +
        vars[axis] +
        ". Multiply by its exponent, then remove one " +
        vars[axis] +
        "."
      );
    case "columns":
      return (
        "Column " +
        (axis + 1) +
        " = [" +
        matrix.map((row) => row[axis]).join(", ") +
        "]"
      );
    case "stages": {
      const r = product(a, [2, 5, 1], s.ring);
      return r.combine + " { " + r.terms[p].join(", ") + " } = " + r.result[p];
    }
    case "probability":
    case "heat":
      return (
        term +
        " · " +
        result[p] +
        " of " +
        a.reduce((x, y) => x + y) ** 2 +
        " ordered choices."
      );
    case "patch":
      return (
        "At u = " +
        n / 10 +
        " and v = " +
        (10 - n) / 10 +
        ", the mixed weight is " +
        ((2 * n * (10 - n)) / 100).toFixed(2) +
        "."
      );
    case "diffusion":
      return (
        "Step size " +
        n +
        "/60. The two lower sites each receive " +
        n +
        "/60 of the initial unit."
      );
    case "graded":
      return "Separate layers of 1 + (x + y) + xy. Each layer has its own degree.";
  }
}
