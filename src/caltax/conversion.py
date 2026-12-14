import numpy as np

from .indexing import size


def packed(values, n):
    a = np.array(values, copy=True, order="C")
    if a.shape != (size(n),) or a.dtype.kind not in "biufc":
        raise ValueError("expected a packed numeric vector of matching size")
    return a.astype(int) if a.dtype.kind == "b" else a


def unpack(matrix):
    a = np.asarray(matrix)
    if a.ndim != 2 or not len(a) or a.shape[1] != len(a) or np.any(np.triu(a, 1)):
        raise ValueError("expected nonempty lower triangular matrix")
    return a[np.tril_indices(len(a))], len(a) - 1
