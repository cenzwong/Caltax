import { renderCaltax, rowsOf } from "./caltax-visual.mjs";
import {
  points,
  degree,
  size,
  index,
  permute,
  product,
  solve,
  dot,
} from "./math.mjs";
const $ = (id) => document.getElementById(id);
const mode = $("mode"),
  inputs = $("inputs"),
  out = $("result");
const load = async (file) =>
  (await fetch(new URL(file + ".json", import.meta.url))).json();
const f = await load("cases");
const data = await load("results");
const labels = [
  "Caltax explorer",
  "Symmetry explorer",
  "Multiplication visualiser",
  "Transformation matrix builder",
  "Optimisation simulator",
  "Semiring convolution",
  "Performance explorer",
];
const options = (list) =>
  list.map((x) => "<option>" + x + "</option>").join("");
mode.innerHTML = options(labels);
const field = (name, id, v) =>
  "<label>" + name + '<input id="' + id + '" value="' + v + '"></label>';
const select = (name, id, list) =>
  "<label>" +
  name +
  '<select id="' +
  id +
  '">' +
  options(list) +
  "</select></label>";
const range = (name, n, max = 8, min = 0) =>
  "<label>" +
  name +
  ' <input id="n" type="range" min="' +
  min +
  '" max="' +
  max +
  '" value="' +
  n +
  '"><output id="count"></output></label>';
const list = (id, count) => {
  const raw = $(id).value.split(",");
  const values = raw.map(Number);
  if (
    raw.some(
      (x, i) =>
        !x.trim() || !Number.isFinite(values[i]) || Math.abs(values[i]) > 10000,
    ) ||
    (count
      ? values.length !== count
      : !Number.isInteger(degree(values)) || values.length > 15)
  )
    throw Error(
      "Use " +
        (count || "1, 3, 6, 10 or 15") +
        " comma-separated numbers between −10000 and 10000.",
    );
  return values;
};
const format = (x) => Number(x.toFixed(5));
const coord = (t) => "(" + t.map(format).join(", ") + ")";
let selected = 0,
  order = [0, 1, 2],
  lab;
function cell(p, x, t) {
  return (
    '<button data-p="' +
    p +
    '" title="' +
    coord(t) +
    '" aria-pressed="' +
    (selected === p) +
    '">' +
    x +
    "</button>"
  );
}
function triangle(a, interactive = false) {
  const svg = renderCaltax(rowsOf(a), {
    theme: "auto",
    interactive,
    highlight: interactive ? [selected] : [],
  });
  return (
    '<div class="triangle">' +
    svg.replaceAll("data-cell=", "data-p=") +
    "</div>"
  );
}
const table = (rows) =>
  '<div class="scroll"><table>' +
  rows
    .map((r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>")
    .join("") +
  "</table></div>";
function polynomial(a) {
  return (
    points(degree(a))
      .map((t, p) => {
        if (!a[p]) return "";
        let mon = t
          .map((x, i) =>
            x ? "xyz"[i] + (x > 1 ? "<sup>" + x + "</sup>" : "") : "",
          )
          .join("");
        return (
          (a[p] < 0 ? " − " : " + ") +
          (mon && Math.abs(a[p]) === 1 ? "" : Math.abs(a[p])) +
          mon
        );
      })
      .join("")
      .replace(/^ \+ /, "") || "0"
  );
}
function explore(n) {
  const ts = points(n),
    a = ts.map((_, p) => p);
  const t = ts[selected],
    r = t[1] + t[2];
  const vector = ts.map((u, p) => cell(p, p, u)).join("");
  const matrix = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, k) => {
      if (k > i) return "·";
      const u = [n - i, i - k, k],
        p = index(u);
      return cell(p, p, u);
    }),
  );
  return (
    "<h3>Position " +
    coord(t) +
    "</h3>Address " +
    selected +
    " · row " +
    r +
    " · column " +
    t[2] +
    triangle(a, true) +
    "<h4>Packed vector</h4>" +
    vector +
    "<h4>Lower triangular storage</h4>Dots mark zero padding." +
    table(matrix)
  );
}
function multiply() {
  const a = list("a"),
    b = list("b"),
    mode = $("ring")?.value || "Standard";
  const { matrix, result, terms, combine } = product(a, b, mode);
  const inputs =
    '<div class="pair">' +
    [a, b]
      .map(
        (v, i) =>
          "<div><b>" +
          "AB"[i] +
          "</b>" +
          triangle(v) +
          (mode === "Standard" ? polynomial(v) : "") +
          "</div>",
      )
      .join("") +
    "</div>";
  if (lab === 3) {
    const ts = points(degree(b));
    const mv = matrix.map((row) => dot(row, b));
    return (
      inputs +
      '<h3>Basis columns</h3><div class="scroll">' +
      ts
        .map(
          (t, q) =>
            "e" + coord(t) + " → [" + matrix.map((r) => r[q]).join(", ") + "]",
        )
        .join("<br>") +
      "</div><h3>Multiplication matrix</h3>" +
      table(matrix) +
      "<h4>Sparsity pattern</h4>" +
      table(matrix.map((r) => r.map((x) => (x ? "●" : "·")))) +
      "<h4>Matrix × B</h4>[" +
      mv.join(", ") +
      "]" +
      triangle(mv)
    );
  }
  return (
    inputs +
    "<h3>Result</h3>" +
    triangle(result, true) +
    (mode === "Standard" ? polynomial(result) : "") +
    "<h4>Contributions at " +
    coord(points(degree(result))[selected]) +
    "</h4>" +
    combine +
    " { " +
    terms[selected].join(", ") +
    " } = " +
    result[selected] +
    "<p>Select a result entry to inspect its inputs.</p>"
  );
}
function optimise(n) {
  const c = list("c", 3),
    rows = [list("row0", 4), list("row1", 4)];
  const results = solve(
    n,
    c,
    rows.map((r) => r.slice(0, 3)),
    rows.map((r) => r[3]),
  );
  const continuous = $("decision").selectedIndex;
  const { feasible, winners, best } = results[continuous];
  const pos = ([i, j, k]) => [230 + (190 * (k - j)) / n, 340 - (310 * i) / n];
  const face = (ts, color) =>
    ts.length
      ? '<polygon points="' +
        ts.map(pos).join(" ") +
        '" fill="' +
        color +
        '" fill-opacity=".22" stroke="' +
        color +
        '" stroke-width="4"/>'
      : "";
  const dots = (ts) =>
    ts
      .map((t) => {
        const [x, y] = pos(t);
        const color = winners.includes(t)
          ? "#dc751c"
          : feasible.includes(t)
            ? "#00877c"
            : "#a6aec0";
        return (
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="' +
          (continuous ? 6 : Math.min(9, 110 / n)) +
          '" fill="' +
          color +
          '"><title>' +
          coord(t) +
          " = " +
          format(dot(c, t)) +
          "</title></circle>"
        );
      })
      .join("");
  const all = continuous
    ? feasible
    : points(n).map((t) => feasible.find((u) => index(u) === index(t)) || t);
  return (
    "<h3>" +
    (winners.length ? "Maximum " + format(best) : "Infeasible") +
    "</h3>" +
    (continuous && winners.length > 1 ? "All convex combinations of " : "") +
    winners.map(coord).join(" · ") +
    '<svg viewBox="0 0 460 375" aria-label="Allocation triangle"><path d="M230 30L40 340H420Z" fill="none" stroke="currentColor"/><g fill="currentColor"><text x="227" y="16">i</text><text x="25" y="362">j</text><text x="425" y="362">k</text></g>' +
    (continuous ? face(feasible, "#00877c") + face(winners, "#dc751c") : "") +
    dots(all) +
    "</svg>" +
    "Teal marks feasible choices. Orange marks optima. Integer / continuous maximum: " +
    results
      .map((r) => (r.winners.length ? format(r.best) : "infeasible"))
      .join(" / ") +
    "<details><summary>Feasible " +
    (continuous ? "vertices" : "points") +
    " and scores</summary>" +
    feasible.map((t) => coord(t) + " = " + format(dot(c, t))).join("<br>") +
    "</details>"
  );
}
function performance(n) {
  const k = size(n),
    s = Number($("density").value);
  const trial = data.trials[$("sample").selectedIndex];
  return (
    "<h3>Theoretical counts</h3>" +
    table([
      ["Representation", "Entries"],
      ["Dense exponent cube", (n + 1) ** 3],
      ["Dense square", (n + 1) ** 2],
      ["Packed", k],
      ["Sparse terms", Math.round((k * s) / 100)],
      ["Symmetric orbits", k],
    ]) +
    "Sparse keys and container overhead are excluded. A full three-symbol tensor with n slots would use 3ⁿ entries." +
    "<h3>Measured allocations</h3>Fixed benchmark input · degree " +
    trial.degree +
    " · " +
    format(trial.zero_fraction * 100) +
    "% zeros" +
    table([
      ["Build", "Live bytes", "Peak bytes"],
      ...Object.entries(trial.builds).map(([name, r]) => [
        name,
        r.live_bytes,
        r.peak_bytes,
      ]),
    ]) +
    '<a href="../applications/performance.html">Method and timings →</a>'
  );
}
function refresh() {
  try {
    const n = Number($("n")?.value);
    if ($("count")) $("count").textContent = n;
    if (lab === 0) out.innerHTML = explore(n);
    if (lab === 1) {
      const a = points(n).map((_, p) => p + 1);
      out.innerHTML =
        "<h3>Read from (" +
        order.map((i) => "ijk"[i]).join(", ") +
        ")</h3>" +
        triangle(permute(a, order));
    }
    if ([2, 3, 5].includes(lab)) out.innerHTML = multiply();
    if (lab === 4) out.innerHTML = optimise(n);
    if (lab === 6) out.innerHTML = performance(n);
  } catch (e) {
    out.textContent = e.message;
  }
}
const transforms = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 2, 1],
  [2, 1, 0],
  [1, 0, 2],
];
function init() {
  lab = mode.selectedIndex;
  selected = 0;
  order = [0, 1, 2];
  let html = range("Degree", 2);
  if (lab === 1)
    html += ["120°", "240°", "Swap j,k", "Swap i,k", "Swap i,j", "Reset"]
      .map((name, i) => '<button data-op="' + i + '">' + name + "</button>")
      .join("");
  if ([2, 3, 5].includes(lab))
    html = field("A", "a", f.a) + field("B", "b", f.a);
  if (lab === 5)
    html +=
      select("Arithmetic", "ring", [
        "Standard",
        "Max-plus",
        "Min-plus",
        "Boolean",
      ]) + "<p>Boolean mode treats every nonzero entry as true.</p>";
  if (lab === 4) {
    const { n, c, A, b } = f.allocation;
    html =
      range("Resources", n, 25, 1) +
      select("Mode", "decision", ["Integer", "Continuous"]) +
      field("Prices for i, j, k", "c", c) +
      "<p>Each constraint uses a, b, c, d for ai + bj + ck ≤ d.</p>" +
      A.map((row, i) =>
        field("Constraint " + (i + 1), "row" + i, [...row, b[i]]),
      ).join("");
  }
  if (lab === 6)
    html =
      range("Degree", 8, 100) +
      select("Nonzero %", "density", [25, 50, 75, 100, 0]) +
      select(
        "Measured degree",
        "sample",
        data.trials.map((t) => t.degree),
      );
  inputs.innerHTML = html;
  refresh();
}
mode.onchange = init;
inputs.oninput = () => {
  selected = 0;
  refresh();
};
inputs.onclick = (e) => {
  if (!e.target.hasAttribute("data-op")) return;
  const op = transforms[e.target.dataset.op];
  order = op ? order.map((i) => op[i]) : [0, 1, 2];
  refresh();
};
out.onclick = (e) => {
  const el = e.target.closest("[data-p][aria-pressed]");
  if (!el) return;
  selected = Number(el.dataset.p);
  const selector = "[data-p][aria-pressed]";
  const focus = [...out.querySelectorAll(selector)].indexOf(el);
  refresh();
  out.querySelectorAll(selector)[focus]?.focus({ preventScroll: true });
};
out.onkeydown = (e) => {
  if (e.target.matches("g[role=button]") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
};
init();
