"""From repository root run uv run benchmarks/run.py."""

import json
import platform
import tracemalloc
from math import comb
from pathlib import Path
from statistics import median
from timeit import repeat

import numpy as np
import scipy
import sympy

from caltax import Caltax
from caltax.indexing import points, size
from caltax.optimisation import allocate, continuous

reps = 7


def sample(fn):
    fn()
    tracemalloc.start()
    retained = fn()
    live, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    del retained
    runs = [t * 1e6 for t in repeat(fn, number=1, repeat=reps)]
    return {
        "live_bytes": live,
        "peak_bytes": peak,
        "microseconds": runs,
        "median_us": median(runs),
    }


def trial(n):
    v = np.random.default_rng(42).integers(0, 4, size(n), dtype=np.int64)
    a = Caltax(v, n)
    T = a.multiplication_matrix(n)

    def sparse():
        return {t: int(x) for t, x in zip(points(n), v) if x}

    def tensor():
        z = np.zeros((n + 1,) * 3, dtype=v.dtype)
        for t, x in zip(points(n), v):
            z[t] = x
        return z

    def compressed():
        return np.array(
            [x / (comb(n, i) * comb(n - i, j)) for (i, j, k), x in zip(points(n), v)]
        )

    def sparse_square():
        result = {}
        for (i, j, k), x in d.items():
            for (u, w, h), y in d.items():
                key = i + u, j + w, k + h
                result[key] = result.get(key, 0) + x * y
        return result

    d = sparse()
    p = sympy.Poly(a.to_polynomial(), *sympy.symbols("x y z"))
    expected = (a * a).to_vector()
    assert np.array_equal(expected, T @ v)
    squared = sparse_square()
    assert np.array_equal(expected, [squared.get(t, 0) for t in points(2 * n)])
    assert (p * p).as_expr() == (a * a).to_polynomial()
    args = (10, [7, 4, 2], [[2, 1, 0], [1, 0, 0]], [12, 4])
    builds = {
        "Packed": (size(n), lambda: Caltax(v, n)),
        "Square": ((n + 1) ** 2, a.to_matrix),
        "Dense cube": ((n + 1) ** 3, tensor),
        "Sparse dictionary": (len(d), sparse),
        "Symmetric orbits": (size(n), compressed),
        "SymPy": (
            len(d),
            lambda: sympy.Poly(a.to_polynomial(), *sympy.symbols("x y z")),
        ),
        "CSR operator": (int(T.nnz), lambda: a.multiplication_matrix(n)),
    }
    m = a.to_matrix()

    def apply():
        for _ in range(100):
            T @ v

    ops = {
        "pack matrix": lambda: Caltax.from_matrix(m),
        "packed square": lambda: a * a,
        "dictionary square": sparse_square,
        "SymPy square": lambda: p * p,
        "CSR apply x100": apply,
        "enumerate n=10": lambda: allocate(*args),
        "HiGHS n=10": lambda: continuous(*args),
    }
    return {
        "degree": n,
        "zero_fraction": 1 - len(d) / size(n),
        "dtype": str(v.dtype),
        "builds": {
            k: dict(elements=count, **sample(fn)) for k, (count, fn) in builds.items()
        },
        "operations": {k: sample(fn) for k, fn in ops.items()},
    }


cpu = platform.machine()
if Path("/proc/cpuinfo").exists():
    cpu = next(
        (
            line.split(":")[1].strip()
            for line in Path("/proc/cpuinfo").read_text().splitlines()
            if line.startswith("model name")
        ),
        cpu,
    )
data = {
    "cpu": cpu,
    "os": platform.system() + " " + platform.release(),
    "python": platform.python_version(),
    "numpy": np.__version__,
    "scipy": scipy.__version__,
    "sympy": sympy.__version__,
    "repetitions": reps,
    "trials": [trial(n) for n in (3, 8, 12)],
}
Path("book/assets/results.json").write_text(json.dumps(data, indent=2) + "\n")
