# Caltax

[Beyond vectors and matrices](https://cenzwong.github.io/Caltax/) · [Playground](https://cenzwong.github.io/Caltax/playground/) · [English PDF](https://cenzwong.github.io/Caltax/Caltax.pdf) · [Traditional Chinese original](book/assets/Caltax_Algebra_Textbook.pdf)

Caltax explores triangular arrays as coefficient lists of homogeneous polynomials, resource allocations and states in dynamic programmes. The name was inspired by [u/polygon3002’s post](https://www.reddit.com/r/mathmemes/comments/1yiqftf/caltax/). These definitions are project conventions. The English edition builds on the owner-supplied teaching draft. The text, diagrams and code received substantial AI assistance and await independent mathematical review.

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

The pinned Python 3.13 workspace uses uv.lock. The library targets Python 3.11+. Node runs the dependency-free browser mathematics checks. Use `quarto render book --to html` for an HTML-only iteration in an activated mise shell. Quarto clears its output directory on render. For both downloads use the build script, then `uv run python -m http.server 8000 --bind 127.0.0.1 -d book/_book` and open http://127.0.0.1:8000/. The PDF requires Quarto's bundled Typst and network access for its initial template packages. Build it separately with `quarto render book --to typst --output-dir _pdf`. No TeX installation is required.

```python
from caltax import Caltax

a = Caltax.from_rows([[1], [2, 3]])
assert (a * a).to_vector().tolist() == [1, 4, 6, 4, 12, 9]
assert (a.multiplication_matrix(1) @ a.to_vector()).tolist() == [1, 4, 6, 4, 12, 9]
```

## Architecture and decisions

- `book/` holds 20 chapters from coordinates through polynomial algebra, symmetry, sparse linearisation, optimisation, tropical programming, applications and open questions. Quarto provides search, navigation, MathJax and Typst. Static SVG and JavaScript modules share calculations across the demos. Observable JS supplies a reactive storage calculation. No application server or JavaScript package installation is required.
- `src/caltax/` separates packed NumPy storage from Python pair enumeration, SciPy CSR operators, HiGHS optimisation and SymPy verification. At degree n use i+j+k=n, row j+k, column k and address row(row+1)/2+k. See [API limitations](book/reference/index.qmd) for overflow, symbolic conversion and solver precision.
- `tests/` exercises algebraic properties, symbolic examples, book code and [shared fixtures](book/assets/cases.json). `examples/` contains executable examples. `research/` records claims and review state. `benchmarks/` generates raw results and charts using the [experiment protocol](research/experiments/README.md). `formal/` describes future work. Tests are not general proofs.
- Editorial precedents include [HoTT](https://github.com/HoTT/book) for source review, [Book of Proofs](https://bookofproofs.github.io/) for linked statements, [Interactive Linear Algebra](https://sites.math.duke.edu/~jdr/ila.html) for diagrams, [QuantEcon](https://dp.quantecon.org/) for executable lessons, and [Quarto](https://quarto.org/docs/books/) and [Jupyter Book](https://jupyterbook.org/) for multi-format publishing.

## Publishing and recovery

The Pages source is GitHub Actions. Checks run on pushes and pull requests. A successful push check at the current main commit triggers a fresh static build and deployment through the github-pages environment. Never deploy a PR artifact. Revert a bad change with `git revert <commit>` and push the reviewed revert to main to rebuild. An authorised matching version tag such as v0.1.0 produces workflow artifacts containing HTML, PDF, wheel, source archive, notes and metadata. No tag, PyPI publication or public registry reservation is automatic. Check ownership before any registry release.

See [contribution and review rules](CONTRIBUTING.md) and [the handoff](PROJECTS.md). Proposed licences are MIT for software and CC BY-SA 4.0 for new textbook content and diagrams. Both await owner confirmation. The archived original retains its own rights. The next milestone is independent review of indexing and linearisation followed by the [FFT comparison](research/conjectures/fft.md).
