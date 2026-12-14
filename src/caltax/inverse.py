"""Verified rational roots and factors, numerical least squares."""

from dataclasses import dataclass
from fractions import Fraction
from math import isqrt

import numpy as np
import sympy as sp

from .core import Caltax
from .division import add
from .indexing import index, points, size
from .polynomial import xyz


def rational(c):
    if c.dtype.kind not in "iuO":
        raise TypeError("integer or Fraction coefficients required")
    return [Fraction(x) for x in c.to_vector().tolist()]


def square_root(c):
    values = rational(c)
    if c.degree % 2:
        raise ValueError("a fixed-degree square requires even degree")
    n = c.degree // 2
    if not any(values):
        return Caltax.zeros(n)
    t = next(t for t in points(c.degree) if c[t])
    v = values[index(c.degree, t)]
    if any(i % 2 for i in t) or v < 0:
        raise ValueError("invalid leading square term")
    lead = Fraction(isqrt(v.numerator), isqrt(v.denominator))
    if lead**2 != v:
        raise ValueError("irrational leading root")
    h = tuple(i // 2 for i in t)
    q = [Fraction(0)] * size(n)
    partial = [Fraction(0)] * c.size
    known: list[tuple[tuple[int, int, int], Fraction]] = []
    for b in points(n):
        if b > h:
            continue
        j = index(c.degree, add(h, b))
        u = lead if b == h else (values[j] - partial[j]) / (2 * lead)
        q[index(n, b)] = u
        if u:
            for prior, w in known:
                partial[index(c.degree, add(prior, b))] += 2 * w * u
            partial[index(c.degree, add(b, b))] += u * u
            known.append((b, u))
    root = Caltax(q, n)
    if root * root != c:
        raise ValueError("incompatible square coefficients")
    return root


def factor(c):
    rational(c)
    if not any(c.to_vector()):
        raise ValueError("zero has no unique factorisation")
    scalar, terms = sp.Poly(c.to_polynomial(), *xyz, domain="QQ").factor_list()
    result = Caltax([Fraction(scalar)], 0)
    factors = []
    for poly, power in terms:
        f = Caltax.from_polynomial(poly.as_expr())
        factors.append((f, int(power)))
        for _ in range(power):
            result = result * f
    if result != c:
        raise ArithmeticError("factor reconstruction failed")
    return Fraction(scalar), factors


@dataclass(frozen=True)
class Fit:
    quotient: Caltax
    residual_norm: float
    relative_residual: float
    rank: int
    condition: float


def deconvolve(c, a, method):
    n = c.degree - a.degree
    if not any(a.to_vector()):
        raise ZeroDivisionError("zero stamp")
    if n < 0 or method != "least_squares":
        raise ValueError("expected compatible degrees and least_squares")
    dtype = complex if "c" in (a.dtype.kind, c.dtype.kind) else float
    matrix = (
        Caltax(a.to_vector().astype(dtype), a.degree).multiplication_matrix(n).toarray()
    )
    y = c.to_vector().astype(dtype)
    if not np.isfinite(matrix).all() or not np.isfinite(y).all():
        raise ValueError("finite data required")
    q, _, rank, s = np.linalg.lstsq(matrix, y, rcond=None)
    residual = float(np.linalg.norm(matrix @ q - y))
    norm = float(np.linalg.norm(y))
    return Fit(
        Caltax(q, n),
        residual,
        residual / norm if norm else 0.0,
        int(rank),
        float(s[0] / s[-1]) if s[-1] else float("inf"),
    )
