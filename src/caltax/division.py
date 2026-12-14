"""Single homogeneous divisor, descending lex order."""

from dataclasses import asdict, dataclass
from fractions import Fraction
from math import isfinite
from warnings import warn

from .core import Caltax
from .indexing import index, points, size

Point = tuple[int, int, int]
Scalar = Fraction | float | complex


@dataclass(frozen=True)
class DivisionStep:
    step_index: int
    pivot_coordinate: Point
    pivot_coefficient: Scalar
    quotient_coordinate: Point
    residual_coordinate: Point
    recovered_coefficient: Scalar
    translated_contributions: tuple[tuple[Point, Scalar], ...]
    residual_before: tuple[Scalar, ...]
    residual_after: tuple[Scalar, ...]
    quotient_after: tuple[Scalar, ...]

    def to_dict(self):
        def encode(x):
            if isinstance(x, Fraction):
                return {"num": str(x.numerator), "den": str(x.denominator)}
            if isinstance(x, complex):
                return {"real": x.real, "imag": x.imag}
            if isinstance(x, tuple):
                return [encode(y) for y in x]
            return x

        return {k: encode(v) for k, v in asdict(self).items()}


def add(t, u):
    return (t[0] + u[0], t[1] + u[1], t[2] + u[2])


def checked(x):
    if not isinstance(x, Fraction) and not isfinite(abs(x)):
        raise ArithmeticError("nonfinite input or overflow")
    return x


def peel(c, a, trace):
    kinds = {a.dtype.kind, c.dtype.kind}
    cast = complex if "c" in kinds else float if "f" in kinds else Fraction
    terms = [(t, checked(cast(a[t]))) for t in points(a.degree) if a[t]]
    if not terms:
        raise ZeroDivisionError("zero stamp")
    pivot, lead = terms[0]
    if cast is not Fraction and abs(lead) < 1e-8 * max(abs(x) for _, x in terms):
        warn("small relative pivot may amplify errors", RuntimeWarning, stacklevel=3)
    n = c.degree - a.degree
    if n < 0:
        result = (Caltax([cast(0)], 0), Caltax(c.to_vector(), c.degree))
        return (*result, []) if trace else result
    r = [checked(cast(v)) for v in c.to_vector().tolist()]
    q = [cast(0)] * size(n)
    steps = []
    for j, beta in enumerate(points(n)):
        gamma = add(pivot, beta)
        scale = q[j] = checked(r[index(c.degree, gamma)] / lead)
        if trace:
            before = tuple(r)
            contributions = []
        for alpha, v in terms:
            target = add(alpha, beta)
            p = index(c.degree, target)
            delta = scale * v
            r[p] = checked(r[p] - delta)
            if trace:
                contributions.append((target, delta))
        if trace:
            steps.append(
                DivisionStep(
                    j,
                    pivot,
                    lead,
                    beta,
                    gamma,
                    scale,
                    tuple(contributions),
                    before,
                    tuple(r),
                    tuple(q),
                )
            )
    result = (Caltax(q, n), Caltax(r, c.degree))
    return (*result, steps) if trace else result


def agrees(c, r, atol, rtol):
    if any(x < 0 or not isfinite(x) for x in (atol, rtol)):
        raise ValueError("finite nonnegative tolerances required")
    if r.dtype.kind in "iuO":
        if atol or rtol:
            raise ValueError("tolerances require numerical inputs")
        return not any(r.to_vector())
    return all(abs(r[t]) <= atol + rtol * abs(c[t]) for t in points(c.degree))
