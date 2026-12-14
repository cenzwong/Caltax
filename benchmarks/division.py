"""Warm single-instance measurements. Run from repository root."""

import json
import platform
import tracemalloc
from statistics import median
from timeit import repeat

import numpy as np
import scipy
import sympy as sp
from scipy.linalg import solve_triangular
from scipy.sparse.linalg import spsolve_triangular

from caltax import Caltax
from caltax.polynomial import xyz


def measure(call):
    result = call()
    times = repeat(call, number=1, repeat=9)
    tracemalloc.start()
    call()
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return result, {"median_us": round(median(times) * 1e6, 2), "peak_bytes": peak}


def run(a):
    b = Caltax.ones(4)
    c = a * b
    results = {}

    def record(name, domain, setup, solve):
        data, build = measure(setup)
        q, cost = measure(lambda: solve(data))
        assert q == b
        results[name] = {
            "domain": domain,
            "setup": build,
            "solve": cost,
            "error": float(np.linalg.norm((a * q - c).to_vector().astype(float))),
        }

    record("peel", "QQ", lambda: (c, a), lambda v: v[0].divide(v[1]))

    def symbolic(pair):
        qs, r = sp.reduced(pair[0], [pair[1]], *xyz, domain="QQ", order="lex")
        assert r == 0
        return Caltax.from_polynomial(qs[0])

    record("SymPy", "QQ", lambda: (c.to_polynomial(), a.to_polynomial()), symbolic)

    # Apex pivot means the first N_n rows form the pivot block.
    def block():
        return a.multiplication_matrix(b.degree)[: b.size].astype(float)

    y = c.to_vector()[: b.size].astype(float)
    record(
        "dense",
        "float64",
        lambda: block().toarray(),
        lambda m: Caltax(solve_triangular(m, y, lower=True), b.degree),
    )
    record(
        "sparse",
        "float64",
        block,
        lambda m: Caltax(spsolve_triangular(m, y, lower=True), b.degree),
    )
    return {
        "stamp": a.to_vector().tolist(),
        "m": a.degree,
        "d": c.degree,
        "stamp_density": np.count_nonzero(a.to_vector()) / a.size,
        "dividend_density": np.count_nonzero(c.to_vector()) / c.size,
        "results": results,
    }


if __name__ == "__main__":
    print(
        json.dumps(
            {
                "python": platform.python_version(),
                "machine": platform.machine(),
                "numpy": np.__version__,
                "scipy": scipy.__version__,
                "sympy": sp.__version__,
                "cases": [run(Caltax.ones(2)), run(Caltax([1, 0, 0, 0, 0, 1], 2))],
            },
            indent=2,
        )
    )
