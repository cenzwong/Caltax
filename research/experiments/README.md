# exp-packed-storage

Run uv run benchmarks/run.py then uv run benchmarks/charts.py. Review the raw JSON and update the dated observations in book/applications/performance.qmd before publishing a changed run. The initial degree-eight packed array uses 45 entries against 81 padded slots. Traced live allocations were 544 and 800 bytes respectively. Conversion, allocator state and backend differ, so this is not a claim of general superiority. See the performance chapter for methodology and units.
