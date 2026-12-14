import json
from fractions import Fraction as F
from pathlib import Path

import pytest
import sympy as sp
from hypothesis import given, settings
from hypothesis import strategies as st

from caltax import Caltax
from caltax.indexing import index, size
from caltax.polynomial import xyz


def array(v):
    return Caltax(v, next(i for i in range(len(v)) if size(i) == len(v)))


def test_shared():
    for case in json.loads(Path("book/assets/division.json").read_text()):
        a, c, q, r = [array(case[k]) for k in "acqr"]
        x, y, steps = c.divmod(a, trace=True)
        assert x == q and y == r and len(steps) == q.size
        before = c.to_vector().tolist()
        for i, s in enumerate(steps):
            assert tuple(before) == s.residual_before
            assert s.step_index == i and s.quotient_after[i] == q[s.quotient_coordinate]
            for t, v in s.translated_contributions:
                before[index(c.degree, t)] -= v
            assert tuple(before) == s.residual_after
            assert json.loads(json.dumps(s.to_dict()))["recovered_coefficient"]["den"]
        assert before == r.to_vector().tolist()
        assert c.is_divisible_by(a) == (not any(before))


@st.composite
def triangles(draw):
    n = draw(st.integers(0, 3))
    return Caltax(
        draw(st.lists(st.integers(-4, 4), min_size=size(n), max_size=size(n))), n
    )


@given(triangles().filter(lambda a: any(a.to_vector())), triangles(), st.data())
@settings(deadline=None, max_examples=60)
def test_laws(a, b, data):
    c = a * b
    assert c.divide(a) == b
    assert c.divmod(a) == (b, Caltax.zeros(c.degree))
    d = Caltax(
        data.draw(st.lists(st.integers(-5, 5), min_size=c.size, max_size=c.size)),
        c.degree,
    )
    q, r, steps = d.divmod(a, trace=True)
    assert a * q + r == d
    assert all(r[s.residual_coordinate] == 0 for s in steps)
    quotients, rem = sp.reduced(
        d.to_polynomial(), [a.to_polynomial()], *xyz, order="lex", domain="QQ"
    )
    assert (quotients or [0], rem) == ([q.to_polynomial()], r.to_polynomial())


def test_domains():
    a = array([0, -3, 0])
    c = array([1])
    assert c.divmod(a) == (array([0]), c)
    with pytest.raises(ValueError):
        c.divide(a)
    with pytest.raises(ZeroDivisionError):
        c.divmod(array([0, 0, 0]))
    q = c.divide(array([3]))
    assert q[0, 0, 0] == F(1, 3)
    assert Caltax.from_polynomial(q.to_polynomial()) == q
    assert array([1j]).divide(array([1j])) == c
    assert Caltax.zeros(2).divide(a) == Caltax.zeros(1)
    noisy = array([1.0, 1e-10, 0])
    assert not noisy.is_divisible_by(array([1, 0, 0]))
    assert noisy.is_divisible_by(array([1, 0, 0]), atol=1e-9)
    with pytest.warns(RuntimeWarning):
        noisy.divmod(array([1e-12, 1, 0]))


@given(triangles())
@settings(deadline=None, max_examples=45)
def test_square(a):
    c = a * a
    root = c.sqrt()
    assert root * root == c
    assert sp.expand(root.to_polynomial() ** 2) == c.to_polynomial()


def test_inverse():
    a = array([0, F(1, 3), -2])
    assert (a * a).sqrt() == a
    for bad in [[1, 2, 3], [2], [-1], [0, 1, 0, 0, 0, 0], [1, 0, 0, 1, 0, 1]]:
        with pytest.raises(ValueError):
            array(bad).sqrt()
    with pytest.raises(TypeError):
        array([1.0]).sqrt()
    c = (a * a) * array([1, 2, 3])
    k, terms = c.factor()
    assert sorted(p for f, p in terms) == [1, 2]
    assert (
        sp.expand(k * sp.prod(f.to_polynomial() ** p for f, p in terms))
        == c.to_polynomial()
    )
    with pytest.raises(ValueError):
        array([0]).factor()
    fit = c.deconvolve(a)
    assert fit.relative_residual < 1e-13 and fit.rank == 6
    assert fit.quotient.to_vector().tolist() == pytest.approx(
        [float(x) for x in (a * array([1, 2, 3])).to_vector()]
    )
    noisy = array([1, 4, 6, 4, 12, 10])
    assert noisy.deconvolve(array([1, 2, 3])).residual_norm < 1


def test_print_examples_match_fixtures():
    lesson = Path("book/visual-guide/division.qmd").read_text()
    cases = json.loads(Path("book/assets/division.json").read_text())

    def packed(values):
        return " ".join(str(F(x)) for x in values)

    for i in (1, 3, 4):
        case = cases[i]
        assert (
            "|" + case["name"][0] + "|" + "|".join(packed(case[k]) for k in "acq") + "|"
            in lesson
        )
    a, c = (array(cases[0][key]) for key in "ac")
    for step in c.divmod(a, trace=True)[2]:
        stamp = [0] * c.size
        for t, v in step.translated_contributions:
            stamp[index(c.degree, t)] = v
        assert (
            f"|{step.step_index + 1}|{step.recovered_coefficient} / 1|{packed(stamp)}|{packed(step.residual_after)}|"
            in lesson
        )


def test_numerical_boundaries():
    a = array([1.0, 2.0, 3.0])
    noisy = array([1.0, 4.0, 6.0, 4.0, 12.0, 9.000001])
    assert noisy.is_divisible_by(a, rtol=1e-6)
    with pytest.raises(ValueError):
        noisy.divide(a, rtol=-1)
    with pytest.raises(ArithmeticError):
        noisy.divide(array([float("inf")]))
    assert array([0.0]).deconvolve(array([1])).relative_residual == 0.0
    with pytest.raises(ZeroDivisionError):
        noisy.deconvolve(array([0]))
    with pytest.raises(ValueError):
        noisy.deconvolve(a, method="unknown")
    assert array([1j]).divmod(array([1]), trace=True)[2][0].to_dict()[
        "recovered_coefficient"
    ] == {"real": 0.0, "imag": 1.0}


def test_large_rational_pivot_and_incompatible_degrees():
    a = array([F(1, 3), 0, 0])
    b = array([10**40])
    assert (a * b).divide(a) == b
    c = array([F(1, 3)])
    q, r, steps = c.divmod(array([1.0, 2.0, 3.0]), trace=True)
    assert r == c and steps == []
    with pytest.raises(ValueError):
        _ = q * a + r


def test_browser_trace_schema():
    import shutil
    import subprocess

    node = shutil.which("node")
    if not node:
        pytest.skip("Node required for cross-language trace comparison")
    program = """
import {divmod} from './book/assets/math.mjs';
import cases from './book/assets/division.json' with {type:'json'};
console.log(JSON.stringify(cases.map(({a,c})=>divmod(c,a,{trace:true}).steps)));
"""
    browser = json.loads(
        subprocess.check_output([node, "--input-type=module", "-e", program])
    )

    def rational(obj):
        if set(obj) == {"num", "den"}:
            return F(int(obj["num"]), int(obj["den"]))
        return obj

    for case, actual in zip(
        json.loads(Path("book/assets/division.json").read_text()), browser, strict=True
    ):
        a, c = array(case["a"]), array(case["c"])
        steps = [s.to_dict() for s in c.divmod(a, trace=True)[2]]
        assert json.loads(json.dumps(steps), object_hook=rational) == actual


@pytest.mark.parametrize("x", [1.0, 1j])
def test_mixed_reconstruction(x):
    a = array([F(1, 2), 0, 0])
    c = array([x, 0, 0])
    q, r = c.divmod(a)
    assert a * q + r == c
    assert q * a == c
    assert a * x + x * a == c
