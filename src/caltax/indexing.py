from math import isqrt
from numbers import Integral


def natural(n):
    if isinstance(n, bool) or not isinstance(n, Integral) or n < 0:
        raise ValueError("expected nonnegative integer")
    return int(n)


def size(n):
    n = natural(n)
    return (n + 1) * (n + 2) // 2


def index(n, t):
    i, j, k = map(natural, t)
    if i + j + k != natural(n):
        raise IndexError(t)
    r = j + k
    return r * (r + 1) // 2 + k


def coords(n, p):
    p = natural(p)
    if p >= size(n):
        raise IndexError(p)
    r = (isqrt(8 * p + 1) - 1) // 2
    k = p - r * (r + 1) // 2
    return int(n) - r, r - k, k


def points(n):
    for p in range(size(n)):
        yield coords(n, p)
