#!/usr/bin/env bash
set -euo pipefail
node scripts/generate-figures.mjs
node tests/visual.mjs
quarto render book --to typst --output-dir _pdf
quarto render book --to html
cp book/_pdf/Caltax.pdf book/_book/
uv run python tests/links.py
