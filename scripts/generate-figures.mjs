import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import {
  renderCaltax,
  renderEquation,
  rowsOf,
} from "../src/caltax/caltax-visual.mjs";
import { product } from "../book/assets/math.mjs";

const assets = new URL("../book/assets/", import.meta.url);
const output = new URL("generated/", assets);
mkdirSync(output, { recursive: true });
const save = (name, svg) =>
  writeFileSync(new URL(name + ".svg", output), svg + "\n");
const arg = process.argv.slice(2);
if (arg.length) {
  const rows = arg.map((v) =>
    v.split(";").map((row) => row.split(",").map((x) => x.trim())),
  );
  const name =
    "figure-" +
    createHash("sha256")
      .update(JSON.stringify(rows))
      .digest("hex")
      .slice(0, 18);
  let svg = renderCaltax(rows[0]);
  if (rows.length === 2) {
    renderCaltax(rows[1]);
    const [a, b] = rows.map((r) => r.flat().map(Number));
    if (![...a, ...b].every(Number.isFinite))
      throw TypeError("Product requires numeric rows");
    svg = renderEquation([
      { rows: rows[0] },
      { type: "operator", value: "×" },
      { rows: rows[1] },
      { type: "operator", value: "=" },
      { rows: rowsOf(product(a, b).result) },
    ]);
  }
  save(name, svg);
  process.stdout.write(name);
} else {
  copyFileSync(
    new URL("../src/caltax/caltax-visual.mjs", import.meta.url),
    new URL("caltax-visual.mjs", assets),
  );
  const { initial, names, illustration } = await import(
    "../book/assets/illustrations.mjs"
  );
  const f = JSON.parse(readFileSync(new URL("cases.json", assets)));
  save("ones", illustration("square", initial("square", f), f));
  for (const kind of names) {
    const state = initial(kind, f);
    if (kind === "square") state.a = f.a;
    if (kind === "symmetry") state.order = [1, 2, 0];
    save(kind, illustration(kind, state, f));
  }
  console.log(
    "Generated " + names.length + " diagrams in " + fileURLToPath(output),
  );
}
