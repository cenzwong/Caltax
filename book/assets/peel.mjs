import { squareRoot, fitLinear } from "./math.mjs";
import {
  points,
  degree,
  index,
  translate,
  divmod,
  product,
  leadingCoordinate,
} from "./math.mjs";
import {
  renderCaltax,
  renderEquation,
  rowsOf,
  monomial,
} from "./caltax-visual.mjs";
import { move, reduceMotion } from "./caltax-animation.mjs";
const $ = (id) => document.getElementById(id);
const examples = await (
  await fetch(new URL("./division.json", import.meta.url))
).json();
const fmt = (x) => (typeof x === "number" ? String(+x.toPrecision(6)) : x);
const read = (id) => {
  const s = $(id).value.trim(),
    v = s.split(/[\s,]+/).map(Number);
  if (
    !s ||
    /(^,|,$|,\s*,)/.test(s) ||
    !Number.isInteger(degree(v)) ||
    degree(v) > 8 ||
    !v.every(Number.isFinite)
  )
    throw Error(
      "Use a triangular count of finite numbers through degree eight.",
    );
  return v;
};
const labels = (v) => points(degree(v)).map((t) => "(" + t + ")");
function options(id, list, initial = 0) {
  $(id).replaceChildren(...list.map((x, i) => new Option(x, i)));
  $(id).value = initial;
}
const figure = (title, part) =>
  "<figure><figcaption>" +
  title +
  "</figcaption>" +
  renderCaltax(part.rows, { ...part, theme: "auto" }) +
  "</figure>";
function part(v, highlight = [], color = 0, extra = {}) {
  return {
    type: "caltax",
    rows: rowsOf(v.map(fmt)),
    colors: v.map(() => color),
    highlight,
    labels: $("coords").checked ? "index" : null,
    ...extra,
  };
}
const polynomial = (v) =>
  points(degree(v))
    .flatMap((t, i) => (v[i] ? [fmt(v[i]) + "·" + monomial(t)] : []))
    .join(" + ")
    .replaceAll("+ -", "− ") || "0";
let model, timer, exportSvg;
function pause() {
  clearInterval(timer);
  timer = null;
}
function show(k, animate = false) {
  const { a, c, steps, quotient, remainder, unstable } = model;
  k = Math.max(0, Math.min(steps.length, k));
  $("step").value = k;
  const s = steps[k - 1],
    focus = s || steps[0],
    last = k === steps.length;
  if (last) pause();
  $("next").disabled = $("play").disabled = last;
  $("back").disabled = !k;
  const p = index(leadingCoordinate(a)),
    row = focus ? index(focus.residual_coordinate) : -1;
  const r = s ? s.residual_after : c;
  const q = quotient.map((x, i) => (i < k || !steps.length ? x : "?"));
  const stamp = c.map(() => "·");
  for (const [t, x] of s?.translated_contributions || []) stamp[index(t)] = x;
  const calculation = s
    ? fmt(s.residual_before[row]) +
      " ÷ " +
      fmt(a[p]) +
      " = " +
      fmt(s.recovered_coefficient) +
      " · shift by (" +
      s.quotient_coordinate +
      ")"
    : "Locate the first nonzero stamp entry";
  $("report").textContent =
    `Step ${k} of ${steps.length} · ${calculation}` +
    (last
      ? remainder.some(Boolean)
        ? " · Nonzero remainder"
        : " · Exact at machine precision"
      : "") +
    (unstable ? " · Small pivot, check stability" : "");
  const parts = [
    part(a, [p], 1),
    part(q, focus ? [focus.step_index] : [], 2),
    part(s ? s.residual_before : c, [row], 0, {
      fills: c.map((_, i) =>
        i !== row && s?.translated_contributions.some(([t]) => index(t) === i)
          ? "#e6dcff"
          : null,
      ),
    }),
    part(stamp, s ? s.translated_contributions.map(([t]) => index(t)) : [], 3),
    part(r, last ? r.flatMap((x, i) => (x ? [i] : [])) : [row], last ? 3 : 0),
  ];
  const titles = [
    "Stamp A",
    "Quotient Q",
    "Before",
    "Subtract this stamp",
    last ? "Remainder" : "After",
  ];
  $("board").classList.toggle("large", degree(c) > 3 || $("coords").checked);
  $("board").innerHTML = parts.map((v, i) => figure(titles[i], v)).join("");
  const drawings = $("board").querySelectorAll("svg");
  const cell = (i, j) => drawings[i].querySelector('[data-cell="' + j + '"]');
  r.forEach((x, i) => {
    if (!x) cell(4, i).setAttribute("data-zero", "");
  });
  if (s && animate && !reduceMotion()) {
    const duration = +$("speed").value * 0.32;
    cell(1, s.step_index).animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: duration / 2,
    });
    for (const [t] of s.translated_contributions) {
      const target = cell(3, index(t)),
        source = cell(0, index(t.map((x, i) => x - s.quotient_coordinate[i])));
      move(source, target, false, target, duration, duration / 2);
      move(target, cell(4, index(t)), false, target, duration, duration * 1.5);
    }
  }
  exportSvg = () =>
    renderEquation([
      parts[2],
      { type: "operator", value: "−" },
      parts[3],
      { type: "operator", value: "=" },
      parts[4],
    ]);
  $("details").replaceChildren();
  if ($("poly").checked) {
    const line = document.createElement("p");
    line.textContent =
      "C = (" +
      polynomial(a) +
      ") (" +
      polynomial(s ? s.quotient_after : quotient.map(() => 0)) +
      ") + (" +
      polynomial(r) +
      ")";
    $("details").append(line);
  }
  if ($("matrix").checked && focus) {
    const { matrix } = product(a, quotient);
    $("details").insertAdjacentHTML(
      "beforeend",
      "<table><caption>Multiplication matrix · outlined equation and current column</caption><thead><tr><th>Row</th>" +
        labels(q)
          .map((t, j) => "<th>" + t + "<br>" + fmt(q[j]) + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        matrix
          .map(
            (line, i) =>
              '<tr class="' +
              (i === row ? "active" : "") +
              '"><th>' +
              labels(c)[i] +
              "</th>" +
              line
                .map(
                  (x, j) =>
                    "<td>" +
                    (j === focus.step_index
                      ? "<strong>" + fmt(x) + "</strong>"
                      : fmt(x)) +
                    "</td>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>",
    );
  }
}
function refresh() {
  pause();
  try {
    const a = read("stamp"),
      c = read("dividend");
    model = { a, c, ...divmod(c, a, { trace: true }) };
    $("step").max = model.steps.length;
    $("peel")
      .querySelectorAll("button,input[type=range]")
      .forEach((b) => (b.disabled = false));
    show(0);
  } catch (e) {
    model = null;
    $("report").textContent = e.message;
    $("board").replaceChildren();
    $("details").replaceChildren();
    $("peel")
      .querySelectorAll("button,input[type=range]")
      .forEach((b) => (b.disabled = true));
  }
}
options(
  "sample",
  examples.map((x) => x.name),
);
$("sample").onchange = () => {
  const { a, c } = examples[$("sample").value];
  $("stamp").value = a.join(" ");
  $("dividend").value = c.join(" ");
  refresh();
};
$("sample").onchange();
$("stamp").oninput = $("dividend").oninput = refresh;
const step = () => +$("step").value;
$("play").onclick = () => {
  pause();
  show(step() + 1, true);
  if (step() < model.steps.length)
    timer = setInterval(() => show(step() + 1, true), +$("speed").value);
};
$("speed").onchange = pause;
$("pause").onclick = pause;
$("next").onclick = () => {
  pause();
  show(step() + 1, true);
};
$("back").onclick = () => {
  pause();
  show(step() - 1);
};
$("reset").onclick = refresh;
$("step").oninput = () => {
  pause();
  show(step());
};
for (const id of ["coords", "poly", "matrix"])
  $(id).onchange = () => {
    if (model) show(step());
  };
$("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([exportSvg()], { type: "image/svg+xml" }),
  );
  link.download = "peel-" + step() + ".svg";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
function compare() {
  try {
    const a = read("maker"),
      q = read("original");
    const { result: c } = product(a, q);
    if ($("cell").length !== c.length) options("cell", labels(c), c.length - 1);
    const before = divmod(c, a);
    const modified = c.slice();
    modified[+$("cell").value] += +$("delta").value;
    const after = divmod(modified, a);
    $("comparison").innerHTML =
      '<div class="pair">' +
      [
        ["Product", c],
        ["Recovered", before.quotient],
        ["Edited", modified],
        ["New quotient", after.quotient],
        ["Remainder", after.remainder],
      ]
        .map(([title, v]) => figure(title, part(v)))
        .join("") +
      "</div>";
  } catch (e) {
    $("comparison").textContent = e.message;
  }
}
$("change").oninput = compare;
compare();
function region(event) {
  const d = +$("d").value;
  if (!event || event.target.id === "d")
    options(
      "m",
      Array.from({ length: d + 1 }, (_, i) => i),
      Math.min(d, event ? +$("m").value : 1),
    );
  const m = +$("m").value,
    ps = points(m);
  if (event?.target.id !== "pivot")
    options(
      "pivot",
      ps.map((t) => "(" + t + ")"),
    );
  const pivot = ps[+$("pivot").value],
    set = points(d - m).map((t) => index(translate(t, pivot)));
  const v = points(d).map((_, i) => (set.includes(i) ? "Q" : "R"));
  $("region").innerHTML = figure(
    "Rank · " +
      set.length +
      " quotient cells | Codimension · " +
      (v.length - set.length) +
      " independent checks",
    part(v, set, 3, { labels: null }),
  );
}
options("d", [0, 1, 2, 3, 4, 5, 6, 7, 8], 4);
$("d").onchange = $("m").onchange = $("pivot").onchange = region;
region();

function roots() {
  const out = $("check");
  out.replaceChildren();
  try {
    const c = read("squareInput");
    if (c.length !== 6) throw Error("Enter six entries.");
    out.innerHTML = figure(
      "Corners give squared magnitudes",
      part(c, [0, 3, 5]),
    );
    const q = squareRoot(c, { rtol: 1e-12 });
    const [x, y, z] = q;
    out.insertAdjacentHTML(
      "beforeend",
      figure("One signed root", part(q, [], 2)) +
        "<p>Cross terms verified · 2ab = " +
        fmt(2 * x * y) +
        ", 2ac = " +
        fmt(2 * x * z) +
        ", 2bc = " +
        fmt(2 * y * z) +
        "</p>",
    );
  } catch (e) {
    out.append(e.message);
  }
}
$("squareInput").oninput = roots;
roots();

function experiment() {
  const p = +$("strength").value,
    a = [p, 2, 3],
    original = [1, 2, 3],
    c = product(a, original).result;
  const noise = +$("noise").value;
  c[0] += noise;
  const error = (x, y) => fmt(Math.hypot(...x.map((v, i) => v - y[i])));
  const describe = (title, q) =>
    figure(title, part(q, [], 2)) +
    "<p>Euclidean error in Q " +
    error(q, original) +
    " · reconstruction error " +
    error(product(a, q).result, c) +
    "</p>";
  $("errors").innerHTML =
    "<p>Apex " +
    p +
    " · added noise " +
    noise +
    " · pivot block condition (∞ norm) " +
    fmt((1 + 3 / p) ** 2) +
    "</p>" +
    figure("Observed product", part(c, [0])) +
    describe("Peeling", divmod(c, a).quotient) +
    describe("Least squares", fitLinear(a, c));
}
$("noise").oninput = $("strength").oninput = experiment;
experiment();
