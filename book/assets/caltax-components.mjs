import { mountProduct } from "./multiply.mjs";
import { renderCaltax, rowsOf, monomial } from "./caltax-visual.mjs";
import { points, product } from "./math.mjs";
import {
  flavours,
  initial,
  illustration,
  explanation,
} from "./illustrations.mjs";
import { animateDiagram, reduceMotion } from "./caltax-animation.mjs";

const f = await (await fetch(new URL("./cases.json", import.meta.url))).json();
const button = (action, label) =>
  '<button type="button" data-action="' + action + '">' + label + "</button>";
const choices = (actions) =>
  Object.entries(actions)
    .map(([key, label]) => button(key, label))
    .join("");
function controls(kind, s) {
  if (
    ["square", "ice", "addition", "probability", "heat", "shift"].includes(kind)
  ) {
    const labels = kind === "ice" ? flavours : ["x", "y", "z"];
    const min = ["probability", "ice", "heat"].includes(kind) ? 1 : 0;
    const fields = labels
      .map(
        (name, i) =>
          '<label style="--tone:var(--cv-' +
          (i + 1) +
          ')">' +
          name +
          '<input type="range" aria-label="' +
          name +
          (kind === "ice" ? " varieties" : " coefficient") +
          '" min="' +
          min +
          '" max="6" step="1" data-coef="' +
          i +
          '" value="' +
          s.a[i] +
          '"><output>' +
          s.a[i] +
          "</output></label>",
      )
      .join("");
    return (
      '<div class="cv-fields">' +
      fields +
      "</div>" +
      (kind === "shift"
        ? choices({ play: "Play steps", previous: "← Back", next: "Next →" })
        : "")
    );
  }
  if (
    ["growth", "packing", "allocation", "patch", "diffusion", "basis"].includes(
      kind,
    )
  ) {
    const [label, min, max] =
      kind === "allocation"
        ? ["Resources", 1, 14]
        : kind === "patch"
          ? ["u × 10", 0, 10]
          : kind === "diffusion"
            ? ["Step × 60", 0, 10]
            : ["Degree", 0, 6];
    return (
      "<label>" +
      label +
      ' <input type="range" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      s.n +
      '" data-number><output>' +
      s.n +
      "</output></label>"
    );
  }
  if (kind === "symmetry")
    return choices({
      rotate: "Rotate 120°",
      reflect: "Reflect",
      reset: "Reset",
    });
  if (kind === "columns" || kind === "derivative")
    return choices({ x: "x", y: "y", z: "z" });
  if (kind === "stages")
    return choices({ "Max-plus": "Maximise", "Min-plus": "Minimise" });
  return "";
}
function polynomial(values, n) {
  return (
    points(n)
      .map((t, i) =>
        values[i] ? (values[i] === 1 ? "" : values[i]) + monomial(t) : "",
      )
      .filter(Boolean)
      .join(" + ") || "0"
  );
}
function download(name, svg) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  link.download = name + ".svg";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export class CaltaxDemo extends HTMLElement {
  connectedCallback() {
    if (this.ready) {
      this.resizer?.observe(this);
      return;
    }
    const kind = this.getAttribute("kind");
    const s = initial(kind, f);
    if (kind === "square" && this.hasAttribute("canonical")) s.a = [...f.a];
    if (kind === "comparison" || kind === "graded") return;
    this.ready = true;
    if (kind === "multiply") return mountProduct(this, f, download);
    this.innerHTML =
      '<div class="cv-controls">' +
      controls(kind, s) +
      '</div><div class="cv-prompt"></div><div class="cv-drawing"></div><div class="cv-sum"></div><div class="cv-insight" aria-live="polite"></div><div class="cv-polynomial"></div><div class="cv-tools">' +
      button("download", "Download SVG") +
      "</div>";
    const query = (sel) => this.querySelector(sel);
    const draw = (action = null) => {
      s.narrow = this.clientWidth < 470;
      const { a, p, axis } = s;
      const result = product(a, a).result;
      query(".cv-drawing").innerHTML = illustration(kind, s, f, true);
      query(".cv-insight").textContent = explanation(kind, s, f);
      if (kind === "square") {
        query(".cv-prompt").textContent = "Select a number in the result";
        query(".cv-polynomial").textContent =
          "(" + polynomial(a, 1) + ")² = " + polynomial(result, 2);
      }
      if (kind === "ice")
        query(".cv-prompt").textContent =
          a.reduce((x, y) => x + y) ** 2 +
          " ordered choices · 6 flavour combinations";
      if (kind === "shift") {
        query(".cv-prompt").textContent = [
          "Three copies",
          "1 · Shift",
          "2 · Scale",
          "3 · Add",
        ][s.step];
        query(".cv-sum").innerHTML =
          s.step === 3
            ? renderCaltax(rowsOf(result), {
                theme: "auto",
                labels: "monomial",
                highlight: [4],
              })
            : "";
        query("[data-action=previous]").disabled = s.step === 0;
        query("[data-action=next]").disabled = s.step === 3;
      }
      if (kind === "columns" || kind === "derivative") {
        this.querySelectorAll(".cv-controls button").forEach((b, i) =>
          b.setAttribute("aria-pressed", axis === i),
        );
      }
      if (kind === "stages")
        this.querySelectorAll(".cv-controls button").forEach((b) =>
          b.setAttribute("aria-pressed", s.ring === b.dataset.action),
        );
      if (action && action !== "reset" && action !== "pause")
        animateDiagram(kind, this, s, action);
      if (action === "cell")
        query('[role=button][data-cell="' + p + '"]')?.focus({
          preventScroll: true,
        });
    };
    this.oninput = (e) => {
      const el = e.target;
      if (!el.matches("input")) return;
      const v = Number(el.value);
      if (el.hasAttribute("data-coef")) s.a[el.dataset.coef] = v;
      else {
        s.n = v;
        s.p = 0;
      }
      el.nextElementSibling.value = v;
      draw();
    };
    this.onclick = (e) => {
      const cell = e.target.closest("[role=button][data-cell]");
      if (cell) {
        s.p = Number(cell.dataset.cell);
        draw("cell");
        return;
      }
      const key = e.target.dataset.action;
      if (!key) return;
      if (key === "download") {
        download("caltax-" + kind, illustration(kind, s, f));
        return;
      }
      clearInterval(this.timer);
      if (key === "rotate" || key === "reflect")
        s.order = s.order.map(
          (i) => (key === "rotate" ? [1, 2, 0] : [0, 2, 1])[i],
        );
      if (key === "reset") s.order = [0, 1, 2];
      if (["x", "y", "z"].includes(key)) s.axis = "xyz".indexOf(key);
      if (kind === "stages") s.ring = key;
      if (kind === "shift") {
        const play = query("[data-action=play],[data-action=pause]");
        play.textContent = "Play steps";
        if (key === "play") {
          s.step = 0;
          play.textContent = "Pause";
          play.dataset.action = "pause";
          this.timer = setInterval(
            () => {
              s.step++;
              draw("play");
              if (s.step === 3) {
                clearInterval(this.timer);
                play.textContent = "Replay steps";
                play.dataset.action = "play";
              }
            },
            reduceMotion() ? 2500 : 1600,
          );
        } else {
          play.dataset.action = "play";
          if (key !== "pause") s.step += key === "next" ? 1 : -1;
        }
      }
      draw(key);
    };
    this.onkeydown = (e) => {
      const el = e.target.closest("[role=button][data-cell]");
      if (!el) return;
      const cells = [...this.querySelectorAll("[role=button][data-cell]")];
      let i = cells.indexOf(el);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") i++;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i--;
      else if (![" ", "Enter"].includes(e.key)) return;
      e.preventDefault();
      s.p = Number(cells[(i + cells.length) % cells.length].dataset.cell);
      draw("cell");
    };
    draw();
    this.resizer = new ResizeObserver(() => {
      const narrow = this.clientWidth < 470;
      if (s.narrow !== narrow) draw();
    });
    this.resizer.observe(this);
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.resizer?.disconnect();
  }
}
customElements.define("caltax-demo", CaltaxDemo);
customElements.define(
  "caltax-array",
  class extends HTMLElement {
    static observedAttributes = ["rows", "labels"];
    connectedCallback() {
      this.attributeChangedCallback();
    }
    attributeChangedCallback() {
      if (!this.hasAttribute("rows")) return;
      const rows = this.getAttribute("rows")
        .split(";")
        .map((row) => row.split(",").map((x) => x.trim()));
      this.innerHTML = renderCaltax(rows, {
        labels: this.getAttribute("labels"),
        theme: "auto",
      });
    }
  },
);
