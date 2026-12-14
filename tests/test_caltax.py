import json
from pathlib import Path

import numpy as np
import pytest
import sympy as sp
from hypothesis import given
from hypothesis import strategies as st

from caltax import Caltax as C
from caltax.indexing import coords, index, points, size
from caltax.optimisation import allocate, continuous, cover, enumerate_best
from caltax.semiring import BOOLEAN, MAX_PLUS, MIN_PLUS, STANDARD

f = json.loads(Path("book/assets/cases.json").read_text())
a = C.from_rows([[1], [2, 3]])


def test_visual_products():
    x, y, z = sp.symbols("x y z")
    for left, key in [(f["source"], "product"), (f["a"], "square")]:
        poly = sp.Poly(
            sum(v * t for v, t in zip(left, (x, y, z), strict=True))
            * (x + 2 * y + 3 * z),
            x,
            y,
            z,
        )
        assert [poly.coeff_monomial(tuple(t)) for t in f["coordinates"]] == f[key]
        assert (C(left, 1) * a).to_vector().tolist() == f[key]


def test_canonical():
    assert a.to_vector().tolist() == f["a"]
    assert [list(t) for t in points(2)] == f["coordinates"]
    assert (a * a).to_vector().tolist() == f["square"]
    assert a.multiplication_matrix(1).toarray().tolist() == f["matrix"]
    assert a.shape == (1, 2) and a.size == 3
    assert a.argmax() == (0, 0, 1) and a.argmin() == (1, 0, 0)
    assert a.evaluate(1, 2, 3) == 14
    assert 2 * a - a == a and a + a == a * 2
    assert C.ones(0).differentiate("z") == C.zeros(0)
    assert C.from_polynomial(0) == C.zeros(0)
    assert C.from_matrix([[4]])[0, 0, 0] == 4
    assert C.from_vector([1.5], 0) * a == 1.5 * a


@pytest.mark.parametrize(
    "op",
    [
        lambda: C.zeros(-1),
        lambda: C.ones(1.2),
        lambda: C.from_rows([[1], [2]]),
        lambda: C(["x"], 0),
        lambda: C.from_matrix([[1, 1], [0, 1]]),
        lambda: C.from_matrix([[1, 2]]),
        lambda: C.from_vector([], 1),
        lambda: a + C.ones(0),
        lambda: a[0, 0, 0],
        lambda: a[1, -1, 1],
        lambda: a[1.0, 0, 0],
        lambda: coords(1, 3),
        lambda: coords(1, -1),
        lambda: a.differentiate("w"),
        lambda: C.from_polynomial(sp.Symbol("x") + 1),
    ],
)
def test_invalid(op):
    with pytest.raises((ValueError, IndexError)):
        op()


def test_dihedral():
    r = a.rotate()
    assert r.to_vector().tolist() == [3, 1, 2]
    assert a.reflect().to_vector().tolist() == [1, 3, 2]
    rotations = [a, r, r.rotate()]
    assert (
        len(
            {tuple(b.to_vector()) for b in rotations + [v.reflect() for v in rotations]}
        )
        == 6
    )
    assert a.reflect().rotate().reflect() == r.rotate()


@st.composite
def arrays(draw, degree=None):
    n = draw(st.integers(0, 3)) if degree is None else degree
    return C(draw(st.lists(st.integers(-6, 6), min_size=size(n), max_size=size(n))), n)


@given(arrays(), arrays(), st.data())
def test_laws(u, v, data):
    w = data.draw(arrays(v.degree))
    assert v + w == w + v
    assert u * v == v * u
    assert (u * v) * w == u * (v * w)
    assert u * (v + w) == u * v + u * w
    assert u.rotate().rotate().rotate() == u == u.reflect().reflect()
    assert C.from_vector(u.to_vector(), u.degree) == u == C.from_matrix(u.to_matrix())
    for p, t in enumerate(points(u.degree)):
        assert index(u.degree, t) == p
    assert np.array_equal(
        u.multiplication_matrix(v.degree) @ v.to_vector(), (u * v).to_vector()
    )
    assert (
        (u * v).multiplication_matrix(1)
        != u.multiplication_matrix(v.degree + 1) @ v.multiplication_matrix(1)
    ).nnz == 0


def test_symbolic():
    x, y, z = sp.symbols("x y z")
    p = x**2 - 2 * y * z + z**2
    b = C.from_polynomial(p)
    assert (a * b).to_polynomial() == sp.expand((x + 2 * y + 3 * z) * p)
    for axis in (x, y, z):
        assert b.differentiate(str(axis)).to_polynomial() == sp.diff(p, axis)
        assert (a * b).differentiate(str(axis)) == a.differentiate(
            str(axis)
        ) * b + a * b.differentiate(str(axis))


@pytest.mark.parametrize("ring", [STANDARD, MAX_PLUS, MIN_PLUS, BOOLEAN])
def test_semiring(ring):
    b = C([1, 0, 1] if ring == BOOLEAN else [-4, -2, -3], 1)
    assert b.convolve(C([ring.one], 0), ring) == b
    assert b.convolve(C([ring.zero], 0), ring) == C([ring.zero] * 3, 1)


def test_trace():
    result, path = C([-4, -3, -1], 1).convolve(C([-2, -5, -3], 1), MAX_PLUS, trace=True)
    assert result[1, 1, 0] == -5 and path[1] == (1, 0)


def test_lp():
    case = f["allocation"]
    args = [case[k] for k in ("n", "c", "A", "b")]
    assert allocate(*args) == (case["best"], [tuple(case["point"])])
    lp = continuous(*args)
    assert lp.success and np.allclose(lp.x, case["point"]) and -lp.fun == case["best"]
    assert cover(a, 0, [1], [2, 2, 3]).fun == 2
    assert enumerate_best(1, sum) == (1, list(points(1)))
    assert enumerate_best(1, sum, lambda t: False) == (None, [])
    assert not continuous(1, [1] * 3, [[1] * 3], [0]).success
