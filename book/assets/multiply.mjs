import { renderCaltax, rowsOf, frame, textAt } from "./caltax-visual.mjs";
import { copyFills, labels, traceProduct } from "./illustrations.mjs";
import { move } from "./caltax-animation.mjs";

const axes = ["x", "y", "z"];
function polynomial(values, names) {
  return (
    values
      .reduce((sum, v, i) => {
        if (!v) return sum;
        const sign = v < 0 ? " − " : sum ? " + " : "";
        return sum + sign + (Math.abs(v) === 1 ? "" : Math.abs(v)) + names[i];
      }, "")
      .trim() || "0"
  );
}
function operand(id, title) {
  return `<div><strong>${title} ${id}</strong>
    <div class="operand"></div><div class="cv-polynomial"></div>
    ${axes
      .map(
        (x, i) => `<label style="color:var(--cv-${i + 1})">Coefficient of ${x}
      <input aria-label="${id} coefficient of ${x}" type="number" min="-99" max="99" required data-id="${id}" data-index="${i}"></label>`,
      )
      .join("")}</div>`;
}

// Preserve responsive diagram sizes and resolve theme colours for standalone SVG.
function snapshot(root) {
  const style = getComputedStyle(root);
  const width = root.clientWidth,
    height = root.clientHeight;
  const origin = root.getBoundingClientRect();
  const body = Array.from(root.querySelectorAll("svg"), (svg) => {
    const box = svg.getBoundingClientRect();
    const clone = svg.cloneNode(true);
    for (const [key, v] of Object.entries({
      x: box.left - origin.left,
      y: box.top - origin.top,
      width: box.width,
      height: box.height,
    }))
      clone.setAttribute(key, v);
    clone
      .querySelectorAll("[tabindex]")
      .forEach((el) => el.removeAttribute("tabindex"));
    return clone.outerHTML.replace(/var\((--cv-\d), [^)]+\)/g, (_, key) =>
      style.getPropertyValue(key).trim(),
    );
  }).join("");
  const captions = Array.from(
    root.querySelectorAll(
      "strong,b,.cv-polynomial,.cv-prompt,.instruction,.cv-insight",
    ),
    (el) => {
      const box = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      if (!box.width || !el.textContent) return "";
      const lines = el.textContent.split("\n");
      const dy = box.height / lines.length;
      return lines
        .map((line, i) =>
          textAt(
            box.left - origin.left + box.width / 2,
            box.top - origin.top + dy * (i + 0.5),
            line,
            Math.min(parseFloat(css.fontSize), box.width / (line.length * 0.6)),
            css.color,
          ),
        )
        .join("");
    },
  ).join("");
  return frame(
    width,
    height,
    `<rect width="100%" height="100%" fill="${style.getPropertyValue("--bs-body-bg")}"/>` +
      body +
      captions,
    "Source A, multiplier B and current multiplication step",
  );
}

export function mountProduct(root, f, download) {
  root.innerHTML = `<div class="cv-controls">
    <label><input type="checkbox"> Link operands: A = B</label>
    <button data-action="square">Square (1, 2, 3)</button><button data-action="reset">Reset</button></div>
    <div class="operands">${operand("A", "Source")}<b>×</b>${operand("B", "Multiplier")}</div>
    <div class="cv-controls"><button data-action="previous">← Back</button>
    <button data-action="play">Play steps</button><button data-action="next">Next →</button>
    <button data-action="inspect">Inspect result</button></div>
    <div aria-live="polite"><div class="cv-prompt"></div><div class="instruction"></div></div>
    <div class="stages"><div class="work"></div><div class="cv-sum"></div></div><div class="cv-polynomial"></div>
    <div class="cv-insight" aria-live="polite"></div>
    <div class="cv-tools"><button data-action="download">Download SVG</button></div>`;
  const get = (sel) => root.querySelector(sel);
  const button = (name) => get(`[data-action="${name}"]`);
  const linked = get("[type=checkbox]");
  const fields = [...root.querySelectorAll("[data-id]")];
  const inputs = [...root.querySelectorAll(".operand")];
  const work = get(".work"),
    sum = get(".cv-sum");
  const values = { A: [...f.source], B: [...f.a] };
  // Each axis has a selection, scale and shift frame.
  const add = 10,
    inspect = 11;
  let step = 0,
    selected = 4;
  function sync() {
    fields.forEach((el) => {
      el.value = values[el.dataset.id][el.dataset.index];
      el.disabled = linked.checked && el.dataset.id === "B";
    });
  }
  function pause() {
    clearInterval(root.timer);
    root.timer = null;
    button("play").textContent =
      step === inspect ? "Replay steps" : "Play steps";
  }
  function draw(animate = false) {
    const { A: a, B: b } = values;
    const { copies, sources, result } = traceProduct(a, b);
    const axis = Math.floor((step - 1) / 3),
      phase = (step - 1) % 3;
    const x = axes[axis],
      factor = b[axis];
    const active = axes
      .map((_, i) => i)
      .filter((i) =>
        step === inspect ? sources[i][selected] !== null : i === axis,
      );
    const triangle = (v, options = {}) =>
      renderCaltax(rowsOf(v), {
        theme: "auto",
        labels: "monomial",
        ...options,
      });
    const cell = (parent, i) => parent.querySelector(`[data-cell="${i}"]`);
    const source =
      step === inspect
        ? active.map((i) => sources[i][selected])
        : step > 0 && step < add
          ? [0, 1, 2]
          : [];
    inputs[0].innerHTML = triangle(a, { highlight: source });
    inputs[1].innerHTML = triangle(b, {
      highlight: active,
      colors: [1, 2, 3],
      fills: b.map((_, i) => (active.includes(i) ? copyFills[i] : null)),
    });
    inputs.forEach(
      (el, i) =>
        (el.nextElementSibling.textContent = polynomial(i ? b : a, axes)),
    );
    button("previous").disabled = !step;
    button("next").disabled = step === inspect;
    let title = "0 · Understand the inputs",
      instruction =
        "Copy A once for each nonzero entry of B. Its position gives the direction and its value gives the factor.";
    work.parentElement.classList.toggle("adding", step >= add);
    work.replaceChildren();
    sum.replaceChildren();
    sum.parentElement.nextElementSibling.textContent = "";
    get(".cv-insight").textContent = "";
    const diagram = (v, i, caption, highlight = []) =>
      `<div style="color:var(--cv-${i + 1})"><strong>${caption}</strong>${triangle(
        v.map((n) => n ?? "·"),
        { fills: v.map((n) => (n === null ? null : copyFills[i])), highlight },
      )}</div>`;
    if (step > 0 && step < add) {
      title = `${[1, 4, 5][axis] + (axis === 0 ? phase : 0)} · ${["Select", "Scale", "Shift"][phase]} · ${x} copy`;
      const reason = [
        "Read the position and coefficient from the outlined entry in B.",
        `Multiply every entry of A by ${factor}. Keep its position.`,
        `Raise each ${x} exponent by one. The copy moves to the ${["top", "lower left", "lower right"][axis]}.`,
      ][phase];
      instruction = `Position ${x} · Coefficient ${factor} · Multiply A by ${factor}${x}. ${factor === 0 ? "This copy is zero and can be skipped." : reason}`;
      if (phase) {
        const scaled = a.map((_, p) => copies[axis][sources[axis].indexOf(p)]);
        work.innerHTML =
          (phase === 1
            ? diagram(a, axis, "A")
            : diagram(scaled, axis, "Scaled A")) +
          `<b style="color:var(--cv-${axis + 1})">× ${phase === 1 ? factor : x} →</b>` +
          (phase === 1
            ? diagram(scaled, axis, "Scaled A")
            : diagram(copies[axis], axis, x + " copy"));
        if (animate)
          sources[axis].forEach((p, r) => {
            if (p !== null)
              move(
                cell(work.firstElementChild, p),
                cell(work.lastElementChild, phase === 1 ? p : r),
              );
          });
      }
    } else if (step >= add) {
      title = step === add ? "6 · Add like terms" : "7 · Inspect contributions";
      instruction =
        step === add
          ? "Add entries at the same position. Dots mark positions outside a copy."
          : "Select a result below or use the arrow keys. The outlines trace its inputs.";
      work.innerHTML = copies
        .map((v, i) =>
          diagram(
            v,
            i,
            axes[i] + " copy",
            active.includes(i) ? [selected] : [],
          ),
        )
        .join("<b>+</b>");
      sum.innerHTML =
        "<strong>Sum</strong>" +
        triangle(result, {
          interactive: true,
          highlight: step === inspect ? [selected] : [],
        });
      sum.parentElement.nextElementSibling.textContent = polynomial(
        result,
        labels,
      );
      if (step === add && animate)
        copies.forEach((v, i) => {
          const copy = work.querySelectorAll("svg")[i];
          v.forEach((n, r) => {
            if (n !== null)
              move(cell(copy, r), cell(sum, r), false, cell(copy, r));
          });
        });
      if (step === inspect) {
        const lines = active.map(
          (i) =>
            `From the ${axes[i]} copy: ${a[sources[i][selected]]} × ${b[i]} = ${copies[i][selected]}`,
        );
        if (lines.length > 1)
          lines.push(
            active
              .map((i) => copies[i][selected])
              .join(" + ")
              .replace(" + -", " − ") +
              " = " +
              result[selected],
          );
        get(".cv-insight").textContent = [
          labels[selected] + " coefficient = " + result[selected],
          ...lines,
        ].join("\n");
      }
    }
    get(".cv-prompt").textContent = title;
    get(".instruction").textContent = instruction;
    if (step === inspect) pause();
    else if (!root.timer) button("play").textContent = "Play steps";
  }
  root.oninput = ({ target: el }) => {
    pause();
    if (el === linked) {
      if (linked.checked) values.B = [...values.A];
      sync();
    } else {
      if (!el.validity.valid) return;
      values[el.dataset.id][el.dataset.index] = el.valueAsNumber;
      if (linked.checked) {
        values.B = [...values.A];
        fields[3 + Number(el.dataset.index)].value = el.value;
      }
    }
    draw();
  };
  root.addEventListener("focusout", (e) => {
    if (e.target.matches("[data-id]:invalid")) sync();
  });
  function select(i) {
    selected = i;
    step = inspect;
    draw();
    sum.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }
  root.onkeydown = (e) => {
    const el = e.target.closest("[role=button]");
    if (!el) return;
    const delta = {
      ArrowLeft: -1,
      ArrowUp: -1,
      ArrowRight: 1,
      ArrowDown: 1,
      Enter: 0,
      " ": 0,
    }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    select((Number(el.dataset.cell) + delta + 6) % 6);
  };
  root.onclick = (e) => {
    const el = e.target.closest("[role=button]");
    if (el) return select(Number(el.dataset.cell));
    const action = e.target.dataset.action;
    if (!action) return;
    const playing = root.timer;
    pause();
    switch (action) {
      case "download":
        return download("caltax-multiply", snapshot(root));
      case "reset":
      case "square":
        linked.checked = action === "square";
        values.A = linked.checked ? [...f.a] : [...f.source];
        values.B = [...f.a];
        selected = 4;
        step = 0;
        sync();
        break;
      case "play":
        if (playing) return;
        if (step === inspect) step = 0;
        button("play").textContent = "Pause";
        root.timer = setInterval(() => {
          step++;
          draw(true);
        }, 3000);
        break;
      case "inspect":
        step = inspect;
        break;
      case "previous":
        step--;
        break;
      case "next":
        step++;
        break;
    }
    draw(action === "next");
  };
  sync();
  draw();
}
