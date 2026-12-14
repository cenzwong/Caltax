from fractions import Fraction
from numbers import Rational

import numpy as np

from .indexing import size


def packed(values, n):
    a = np.array(values, copy=True, order="C")
    if (
        a.shape == (size(n),)
        and a.dtype.kind == "O"
        and all(isinstance(x, Rational) for x in a)
    ):
        return np.array(
            [Fraction(int(x.numerator), int(x.denominator)) for x in a], dtype=object
        )
    # NumPy keeps object dtype after Fraction arithmetic with a numerical array.
    # Re-infer only if every result is already inexact.
    if (
        a.ndim == 1
        and a.dtype.kind == "O"
        and all(isinstance(x, (float, complex, np.inexact)) for x in a)
    ):
        a = np.asarray(a.tolist())
    if a.shape != (size(n),) or a.dtype.kind not in "biufc":
        raise ValueError("expected a packed numeric vector of matching size")
    return a.astype(int) if a.dtype.kind == "b" else a


def unpack(matrix):
    a = np.asarray(matrix)
    if a.ndim != 2 or not len(a) or a.shape[1] != len(a) or np.any(np.triu(a, 1)):
        raise ValueError("expected nonempty lower triangular matrix")
    return a[np.tril_indices(len(a))], len(a) - 1
