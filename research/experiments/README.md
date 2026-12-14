# exp-packed-storage

Run uv run benchmarks/run.py then uv run benchmarks/charts.py. Review the raw JSON and update the dated observations in book/applications/performance.qmd before publishing a changed run. The initial degree-eight packed array uses 45 entries against 81 padded slots. Traced live allocations were 544 and 800 bytes respectively. Conversion, allocator state and backend differ, so this is not a claim of general superiority. See the performance chapter for methodology and units.

## Division pilot

Run `mise exec -- uv run python benchmarks/division.py > research/experiments/division.json` from the root. Each case multiplies a degree-two integer stamp by a degree-four all-ones triangle. We measure the median of nine warm single calls and peak incremental tracemalloc bytes in a separate call. Native allocations may be missing. Setup passes through existing arrays for peeling, converts to expressions for SymPy and assembles CSR plus pivot slicing and optional dense conversion for SciPy. SymPy reduction includes conversion back. Matrix methods solve the pivot block only. The driver independently checks the known quotient and records full reconstruction error in Euclidean norm. Exact and floating workloads differ. The two cases give no general speed ranking.
