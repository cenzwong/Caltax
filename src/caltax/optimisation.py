import numpy as np
from scipy.optimize import linprog

from .indexing import natural, points


def enumerate_best(n, objective, feasible=lambda t: True):
    scores = {t: objective(t) for t in points(n) if feasible(t)}
    best = max(scores.values(), default=None)
    return best, [t for t, v in scores.items() if v == best]


def allocate(n, c, A, b):
    return enumerate_best(
        n, lambda t: np.dot(c, t), lambda t: np.all(np.dot(A, t) <= b)
    )


def continuous(n, c, A, b):
    return linprog(
        -np.array(c, dtype=float), A, b, [[1, 1, 1]], [natural(n)], method="highs"
    )


def cover(a, n, c, d):
    return linprog(
        c,
        -a.multiplication_matrix(n).astype(float),
        -np.array(d, dtype=float),
        method="highs",
    )
