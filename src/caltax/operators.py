from scipy.sparse import csr_matrix

from .convolution import pairs
from .indexing import index, natural, points, size


def multiplication(a, n):
    n = natural(n)
    values = a.to_vector()
    rows, cols, data = [], [], []
    for p, q, r in pairs(a.degree, n):
        if values[p]:
            rows.append(r)
            cols.append(q)
            data.append(values[p])
    return csr_matrix(
        (data, (rows, cols)), shape=(size(a.degree + n), size(n)), dtype=a.dtype
    )


def derivative(n, axis):
    if axis not in ("x", "y", "z", 0, 1, 2):
        raise ValueError("axis must be x, y or z")
    d = "xyz".index(axis) if isinstance(axis, str) else axis
    rows, cols, data = [], [], []
    for p, t in enumerate(points(n)):
        if t[d]:
            u = list(t)
            u[d] -= 1
            rows.append(index(n - 1, u))
            cols.append(p)
            data.append(t[d])
    return csr_matrix(
        (data, (rows, cols)), shape=(size(max(0, n - 1)), size(n)), dtype=int
    )
