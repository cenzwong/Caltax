import { differentiate } from "./illustrations.mjs";
import { product, permute } from "./math.mjs";

export const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
// Map cell centres through screen space, so responsive SVG scaling cancels out.
export function move(
  source,
  target,
  turn = false,
  token = null,
  duration = 650,
  delay = 0,
) {
  if (!source || !target || reduceMotion()) return;
  const origin = source.getScreenCTM();
  const dest = target.getScreenCTM();
  if (!origin || !dest || !dest.a || !dest.d) return;
  const x = (origin.e - dest.e) / dest.a,
    y = (origin.f - dest.f) / dest.d;
  const offset = (dx, dy) => ({ translate: dx + "px " + dy + "px" });
  const frames = [offset(x, y)];
  if (turn) frames.push(offset(x / 2 + y * 0.28, y / 2 - x * 0.28));
  frames.push(offset(0, 0));
  if (token) {
    // Keep every summand distinct until the overlapping cells meet.
    const ghost = token.cloneNode(true);
    ghost.setAttribute("transform", target.getAttribute("transform"));
    ghost.setAttribute("aria-hidden", "true");
    ghost.removeAttribute("data-cell");
    target.parentNode.append(ghost);
    ghost.animate(
      delay
        ? [
            { ...frames[0], opacity: 0 },
            { ...frames[0], offset: 0.01, opacity: 1 },
            frames.at(-1),
          ]
        : frames,
      { duration, delay, fill: "backwards", easing: "ease-in-out" },
    ).onfinish = () => ghost.remove();
    target.animate(
      [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }],
      { duration: duration + 100, delay, fill: "backwards" },
    );
  } else target.animate(frames, { duration, easing: "ease-in-out" });
}
export function animateDiagram(kind, root, s, action) {
  if (reduceMotion()) return;
  const groups = [...root.querySelectorAll(".cv-drawing > svg > g")];
  const cells = (g) => [...g.querySelectorAll("[data-cell]")];
  if (kind === "symmetry") {
    const from = permute(
      [0, 1, 2],
      action === "rotate" ? [1, 2, 0] : [0, 2, 1],
    );
    const targets = cells(groups[2]);
    from.forEach((source, p) =>
      move(targets[source], targets[p], action === "rotate"),
    );
  }
  if (kind === "derivative") {
    const { source } = differentiate(product(s.a, s.a).result, s.axis);
    source.forEach((p, q) => move(cells(groups[0])[p], cells(groups[2])[q]));
  }
  if (kind === "shift") {
    const copies = [groups[0], groups[2], groups[4]];
    const sum = root.querySelectorAll(".cv-sum [data-cell]");
    const slots = [
      [0, 1, 2],
      [1, 3, 4],
      [2, 4, 5],
    ];
    copies.forEach((g, i) => {
      const positions = cells(g);
      slots[i].forEach((p) => {
        const current = positions[p];
        if (s.step === 1)
          current.animate(
            [
              {
                translate: [
                  [0, 30],
                  [25, -12],
                  [-25, -12],
                ][i]
                  .map((v) => v + "px")
                  .join(" "),
              },
              { translate: "0px 0px" },
            ],
            { duration: 640, easing: "ease-out" },
          );
        if (s.step === 2)
          current.animate([{ opacity: 0.1 }, { opacity: 1 }], {
            duration: 600,
          });
        if (s.step === 3) move(current, sum[p], false, current);
      });
    });
  }
}
