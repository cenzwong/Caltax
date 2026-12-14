from fractions import Fraction

import sympy as sp

from .indexing import points

xyz = sp.symbols("x y z")


def coefficients(expr):
    poly = sp.Poly(expr, *xyz)
    if not poly.is_homogeneous:
        raise ValueError("expected homogeneous polynomial")
    n = int(poly.total_degree())
    values = [poly.coeff_monomial(t) for t in points(n)]
    if any(not c.is_number for c in values):
        raise ValueError("numeric coefficients required")
    cast = (
        int
        if all(c.is_Integer for c in values)
        else Fraction
        if all(c.is_Rational for c in values)
        else float
        if all(c.is_real for c in values)
        else complex
    )
    return [cast(c) for c in values], n
