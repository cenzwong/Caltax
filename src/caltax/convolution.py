import numpy as np

from .indexing import points, size
from .semiring import MAX_PLUS, MIN_PLUS, STANDARD


def pairs(m, n):
    for p, (i, j, k) in enumerate(points(m)):
        for q, (x, y, z) in enumerate(points(n)):
            r = j + k + y + z
            yield p, q, r * (r + 1) // 2 + k + z


def convolve(a, b, ring=STANDARD, trace=False):
    if trace and ring not in (MAX_PLUS, MIN_PLUS):
        raise ValueError("trace requires ordered tropical scores")
    degree = a.degree + b.degree
    values = [ring.zero] * size(degree)
    choices = {}
    left, right = a.to_vector().tolist(), b.to_vector().tolist()
    for p, q, r in pairs(a.degree, b.degree):
        score = ring.product(left[p], right[q])
        best = ring.combine(values[r], score)
        if trace and best != values[r]:
            choices[r] = (p, q)
        values[r] = best
    dtype = np.result_type(a.dtype, b.dtype) if ring == STANDARD else None
    result = type(a)(np.array(values, dtype=dtype), degree)
    return (result, choices) if trace else result
