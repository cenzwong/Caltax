# Caltax

[Visual guide](https://cenzwong.github.io/Caltax/visual-guide/) · [Beyond vectors and matrices](https://cenzwong.github.io/Caltax/) · [Playground](https://cenzwong.github.io/Caltax/playground/) · [English PDF](https://cenzwong.github.io/Caltax/Caltax.pdf) · [Traditional Chinese original](book/assets/Caltax_Algebra_Textbook.pdf)

Caltax explores triangular arrays as coefficient lists of homogeneous polynomials, resource allocations and states in dynamic programmes. The name was inspired by [u/polygon3002’s post](https://www.reddit.com/r/mathmemes/comments/1yiqftf/caltax/). These definitions are project conventions. The English edition builds on the owner-supplied teaching draft. The text, diagrams and code received substantial AI assistance and await independent mathematical review.

![The three-sided Caltax brackets. Squaring 1 over 2 and 3 gives 1 over 4 and 6 over 4, 12 and 9.](book/assets/notation.svg)

## Quick start

Review mise.toml before trusting it. With mise installed, run these commands from the checkout.

```sh
mise trust
mise install
mise exec -- uv sync --locked
mise exec -- uv run examples/basics.py
mise exec -- uv run ruff format --check .
mise exec -- uv run ruff check .
mise exec -- uv run mypy src
mise exec -- uv run pytest
mise exec -- node tests/math.mjs
mise exec -- bash scripts/build.sh
mise exec -- quarto preview book
```

The pinned Python 3.13 workspace uses uv.lock. The library targets Python 3.11+. Node runs the dependency-free diagram generator, browser mathematics checks and optional Python SVG adapter. Use `quarto render book --to html` for an HTML-only iteration in an activated mise shell. Quarto clears its output directory on render. For both downloads use the build script, then `uv run python -m http.server 8000 --bind 127.0.0.1 -d book/_book` and open http://127.0.0.1:8000/. The PDF requires Quarto's bundled Typst and network access for its initial template packages. Build it separately with `quarto render book --to typst --output-dir _pdf`. No TeX installation is required.

```python
from caltax import Caltax

a = Caltax.from_rows([[1], [2, 3]])
assert (a * a).to_vector().tolist() == [1, 4, 6, 4, 12, 9]
assert (a.multiplication_matrix(1) @ a.to_vector()).tolist() == [1, 4, 6, 4, 12, 9]
```

## Architecture and decisions

The [multiplication lesson](book/visual-guide/multiplication.qmd) starts with different operands to separate the source from the scaling factors. The optional visitor in `product` records each source, multiplier, destination and score for the diagram. Run `node tests/multiplication.cjs` using the same browser setup as the peeling test below.

- `book/` holds nine visual lessons and 21 formal chapters from coordinates through polynomial algebra, symmetry, sparse linearisation, optimisation, tropical programming, applications and open questions. Quarto provides search, navigation, MathJax and Typst. Static SVG and JavaScript modules share calculations across the demos. Observable JS supplies a reactive storage calculation. No application server or JavaScript package installation is required.
- `src/caltax/` separates packed NumPy storage from Python pair enumeration, SciPy CSR operators, HiGHS optimisation and SymPy verification. At degree n use i+j+k=n, row j+k, column k and address row(row+1)/2+k. See [API limitations](book/reference/index.qmd) for overflow, symbolic conversion and solver precision.
- `tests/` exercises algebraic properties, symbolic examples, book code and [shared fixtures](book/assets/cases.json). `examples/` contains executable examples. `research/` records claims and review state. `benchmarks/` generates raw results and charts using the [experiment protocol](research/experiments/README.md). `formal/` describes future work. Tests are not general proofs.
- Editorial precedents include [HoTT](https://github.com/HoTT/book) for source review, [Book of Proofs](https://bookofproofs.github.io/) for linked statements, [Interactive Linear Algebra](https://sites.math.duke.edu/~jdr/ila.html) for diagrams, [QuantEcon](https://dp.quantecon.org/) for executable lessons, and [Quarto](https://quarto.org/docs/books/) and [Jupyter Book](https://jupyterbook.org/) for multi-format publishing.

## Publishing and recovery

The Pages source is GitHub Actions. Checks run on pushes and pull requests. A successful push check at the current main commit triggers a fresh static build and deployment through the github-pages environment. Never deploy a PR artifact. Revert a bad change with `git revert <commit>` and push the reviewed revert to main to rebuild. An authorised matching version tag such as v0.1.0 produces workflow artifacts containing HTML, PDF, wheel, source archive, notes and metadata. No tag, PyPI publication or public registry reservation is automatic. Check ownership before any registry release.

See [contribution and review rules](CONTRIBUTING.md) and [the handoff](PROJECTS.md). Proposed licences are MIT for software and CC BY-SA 4.0 for new textbook content and diagrams. Both await owner confirmation. The archived original retains its own rights. The next milestone is independent review of indexing and linearisation followed by the [FFT comparison](research/conjectures/fft.md).

## Caltax Visual

Read a triangle from the apex down and left to right within each row. Three separate brackets mark its sides. Try the [two-scoop lesson](https://cenzwong.github.io/Caltax/visual-guide/multiplication.html). Select an output entry with a pointer, or focus it and use the arrow keys. Play, pause or step through the three shifted copies. Download SVG captures the current diagram.

The renderer lives in `src/caltax/caltax-visual.mjs` and ships in the Python wheel. It accepts literal labels and coefficient rows, independently of the calculation backend. The book pre-render hook copies it into the static site and builds fallback SVGs from `book/assets/cases.json` and the browser maths engine. This keeps the same geometry in print, browsers and notebooks.

```python
from caltax import Caltax

a = Caltax.from_rows([[1], [2, 3]])
(a * a).to_svg("square.svg", labels="monomial", highlight=[4])
```

With Node on PATH, Jupyter can display an array directly via its SVG representation. Computation does not require Node. For standalone JavaScript, import `renderCaltax` and `renderEquation` from the [renderer](src/caltax/caltax-visual.mjs). See the [API guide](book/reference/index.qmd) for examples. Load `book/assets/caltax-components.mjs` from a rendered site to register the `caltax-array` and `caltax-demo` HTML elements.

### Authoring a chapter

Use the following shortcodes in a chapter one directory below the book root. Separate rows with semicolons and cells with commas. The single triangle accepts literal strings. The product requires numeric inputs. A named demo adds interactive controls where applicable and prints a static alternative.

```markdown
{{< caltax "a; b,c" >}}
{{< caltax-product "1; 2,3" "1; 2,3" >}}
{{< caltax-demo shift "Three scaled copies add to the square" >}}
```

See `book/assets/illustrations.mjs` for diagram names. Quarto runs the generator automatically. For standalone checks run `mise exec -- node scripts/generate-figures.mjs` then `mise exec -- node tests/visual.mjs`. The generated directory and browser copy of the core are ignored. The tracked README figure is the generated square. Refresh it with `cp book/assets/generated/square.svg book/assets/notation.svg` after intentional changes.

The renderer displays fractions such as 1/3 as text. Native MathJax, LaTeX and Typst notation packages remain future work. Quarto currently embeds SVG in the Typst edition.

## Inverse operations · v0.2.0 candidate

Start with [Taking triangles apart](book/visual-guide/division.qmd), then read the [proofs](book/algebra/division.qmd) and [API limits](book/reference/index.qmd). The Triangular Peeling Algorithm is our visual presentation of single-divisor polynomial division with descending lex order. It uses the existing packed scan and reduces at the first nonzero stamp cell. No operator overloads or negative degrees were added.

```python
from caltax import Caltax

a = Caltax([1, 2, 3], 1)
c = Caltax([1, 4, 6, 4, 12, 10], 2)
q, r, steps = c.divmod(a, trace=True)
assert a * q + r == c and not c.is_divisible_by(a)
assert (c - r).divide(a) == (c - r).sqrt() == a
```

Integer and Fraction division stays rational. Browser arithmetic, floating-point checks and dense least squares are numerical. Python factors over the rationals using SymPy. Try `mise exec -- uv run examples/division.py` and `mise exec -- uv run examples/deconvolution.py`. The shared [division cases](book/assets/division.json) drive the browser and both test suites. See the [benchmark protocol](research/experiments/README.md) for the initial measurements.

For optional Chromium verification, serve the combined build as above and run `BOOK_URL=http://127.0.0.1:8000 node tests/peeling.cjs` in an environment where Node can resolve Playwright. Set `CHROMIUM` to use an existing headless executable. Playwright is a test tool only. The website runs locally without it.

Independent review is pending. The six [inverse research questions](book/research/index.qmd#inverse-questions) include pivot stability, geometric factorisation and rational expressions. Sparse and constrained deconvolution remain research directions. The original Traditional Chinese PDF stays unchanged.
