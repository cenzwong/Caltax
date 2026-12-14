const svg = document.querySelector("#lattice");
const [minus, plus] = document.querySelectorAll(".stepper button");
let degree = 7;
function draw(n) {
  degree = n;
  minus.disabled = n <= 1;
  plus.disabled = n >= 10;
  document.querySelector(".stepper output").textContent = "Degree " + n;
  const pos = (r, c) => [260 + (410 * (c - r / 2)) / n, 24 + (299 * r) / n];
  let lines = "",
    dots = "";
  for (let r = 0; r <= n; r++)
    for (let c = 0; c <= r; c++) {
      const [x, y] = pos(r, c),
        t = [n - r, r - c, c];
      for (const [u, v] of [
        [r, c + 1],
        [r + 1, c],
        [r + 1, c + 1],
      ])
        if (u <= n && v <= u)
          lines += '<path d="M' + x + " " + y + " L" + pos(u, v) + '"/>';
      const edge = c === 0 ? -1 : c === r ? 1 : 0;
      const dx = r > 0 && r < n ? edge * 34 : 0,
        dy = r === n ? 23 : dx ? 0 : -14;
      dots +=
        "<g><title>(" +
        t +
        ')</title><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="6.5" fill="' +
        (r % 2 ? "#4138a6" : "#008f82") +
        '"/>';
      if (n <= 7 || edge || r === n)
        dots +=
          '<text x="' +
          (x + dx) +
          '" y="' +
          (y + dy) +
          '">(' +
          t.join(", ") +
          ")</text>";
      dots += "</g>";
    }
  svg.innerHTML =
    '<g stroke="#909bb6" stroke-width="1.1">' +
    lines +
    '</g><g font-size="' +
    (n > 7 ? 10 : 12) +
    '" font-weight="bold" fill="var(--ink)" text-anchor="middle" stroke="var(--bs-body-bg)" stroke-width="3" paint-order="stroke">' +
    dots +
    "</g>";
}
minus.onclick = () => draw(degree - 1);
plus.onclick = () => draw(degree + 1);
draw(degree);
