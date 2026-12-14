// Pure SVG layout. Accepts coefficient rows, never evaluates expressions.
export const escapeXML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c],
  );
export function rowsOf(values) {
  const rows = [];
  for (let start = 0, r = 1; start < values.length; start += r++) {
    if (start + r > values.length)
      throw RangeError("Incomplete triangular row");
    rows.push(values.slice(start, start + r));
  }
  return rows;
}
export function monomial(t) {
  return (
    t
      .map((n, i) =>
        n
          ? "xyz"[i] +
            (n === 1 ? "" : String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]))
          : "",
      )
      .join("") || "1"
  );
}
const palette = {
  light: ["#14213e", "#2455bd", "#007565", "#8537b6"],
  dark: ["#eef3ff", "#92bfff", "#62e2ca", "#d5a1ff"],
};
function ink(theme, i = 0) {
  if (theme === "auto") return "var(--cv-" + i + ", " + palette.light[i] + ")";
  return (palette[theme] || palette.light)[i];
}
export const textAt = (x, y, value, size = 24, fill = "currentColor") =>
  '<text x="' +
  x +
  '" y="' +
  (y + size * 0.33) +
  '" font-size="' +
  size +
  '" fill="' +
  fill +
  '">' +
  escapeXML(value) +
  "</text>";
export function frame(width, height, body, title, interactive = false) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" class="cv-svg" role="' +
    (interactive ? "group" : "img") +
    '" aria-label="' +
    escapeXML(title) +
    '" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif"><title>' +
    escapeXML(title) +
    "</title>" +
    body +
    "</svg>"
  );
}
function caption(labels, t, p) {
  if (Array.isArray(labels)) return labels[p] ?? "";
  if (labels === "index") return "(" + t.join(",") + ")";
  return labels === "monomial" ? monomial(t) : "";
}
function layout(part, theme) {
  const {
    type,
    rows,
    value,
    labels,
    interactive,
    highlight = [],
    colors = [],
    fills = [],
    brackets = true,
  } = part;
  const color = ink(theme);
  if (type === "operator") {
    const width = Math.max(38, String(value).length * 25 + 12);
    return {
      width,
      height: 36,
      body: textAt(width / 2, 18, value, 30, color),
      title: String(value),
    };
  }
  if (
    !rows?.length ||
    rows.some((row, r) => !Array.isArray(row) || row.length !== r + 1)
  )
    throw RangeError("Rows must have lengths 1, 2, …");
  const n = rows.length - 1,
    cells = [];
  let dx = 58;
  rows.forEach((row, r) =>
    row.forEach((v, k) => {
      const t = [n - r, r - k, k],
        p = cells.length,
        label = caption(labels, t, p);
      const text = String(v).replace(/^-/, "−");
      dx = Math.max(
        dx,
        Array.from(text).length * 21 + 18,
        String(label).length * 12 + 16,
      );
      cells.push({ r, k, p, t, text, label });
    }),
  );
  const dy = labels ? 62 : 52;
  const width = (n + 1) * dx + 26,
    height = (n + 1) * dy + 26;
  const mid = width / 2,
    top = 7,
    bottom = height - 7;
  // Three open sides leave gaps at the three vertices.
  const a = mid - dx / 2 - 3,
    b = width - a;
  const path =
    "M" +
    (a + 14) +
    " " +
    top +
    "H" +
    a +
    "L5 " +
    (bottom - 22) +
    "l11 10 M" +
    (b - 14) +
    " " +
    top +
    "H" +
    b +
    "L" +
    (width - 5) +
    " " +
    (bottom - 22) +
    "l-11 10 M24 " +
    (bottom - 11) +
    "v11H" +
    (width - 24) +
    "v-11";
  let body =
    brackets && brackets !== "none"
      ? '<path d="' +
        path +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="2.6" stroke-linecap="round"/>'
      : "";
  for (const { r, k, p, t, text, label } of cells) {
    const x = mid + (k - r / 2) * dx,
      y = 13 + (r + 0.5) * dy;
    const selected = highlight.includes(p);
    const name = (label || "(" + t.join(", ") + ")") + " = " + text;
    const attrs = interactive
      ? ' role="button" tabindex="0" aria-pressed="' +
        selected +
        '" aria-label="' +
        escapeXML(name) +
        '"'
      : "";
    body +=
      '<g data-cell="' +
      p +
      '"' +
      attrs +
      ' transform="translate(' +
      x +
      " " +
      y +
      ')"><title>' +
      escapeXML(name) +
      "</title>";
    const fill = fills[p] || (selected ? "#ccf5e9" : "transparent");
    if (interactive || selected || fills[p])
      body +=
        '<rect x="' +
        (-dx / 2 + 3) +
        '" y="' +
        (-dy / 2 + 2) +
        '" width="' +
        (dx - 6) +
        '" height="' +
        (dy - 4) +
        '" rx="13" fill="' +
        escapeXML(fill) +
        '" stroke="' +
        (selected ? "#008675" : "none") +
        '" stroke-width="2"/>';
    const fg = selected || fills[p] ? "#102947" : ink(theme, colors[p] || 0);
    body +=
      textAt(0, label ? -8 : 0, text, 25, fg) +
      (label ? textAt(0, 16, label, 14, fg) : "") +
      "</g>";
  }
  return {
    width,
    height,
    body,
    title: rows.map((r) => r.join(", ")).join(" / "),
  };
}
export function renderEquation(parts, { theme = "light", wrap = false } = {}) {
  if (!parts.length) throw RangeError("Empty equation");
  const boxes = parts.map((p) => layout(p, p.theme || theme));
  const lines =
    wrap && boxes.length === 5 ? [boxes.slice(0, 3), boxes.slice(3)] : [boxes];
  const total = (line) => line.reduce((sum, box) => sum + box.width, 0);
  const width = Math.max(...lines.map(total));
  let height = 0;
  const body = lines
    .map((line) => {
      const h = Math.max(...line.map((box) => box.height));
      let x = (width - total(line)) / 2;
      const y = height;
      height += h;
      return line
        .map((box) => {
          const left = x;
          x += box.width;
          return (
            '<g transform="translate(' +
            left +
            " " +
            (y + (h - box.height) / 2) +
            ')">' +
            box.body +
            "</g>"
          );
        })
        .join("");
    })
    .join("");
  return frame(
    width,
    height,
    body,
    boxes.map((b) => b.title).join(" "),
    parts.some((p) => p.interactive),
  );
}
export function renderCaltax(rows, options = {}) {
  return renderEquation([{ ...options, type: "caltax", rows }]);
}
