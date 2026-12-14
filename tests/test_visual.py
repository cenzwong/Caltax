import shutil
from xml.etree import ElementTree

import pytest

from caltax import Caltax


def test_svg_export(tmp_path):
    a = Caltax.from_rows([[1], [2, 3]])
    out = tmp_path / "square.svg"
    svg = (a * a).to_svg(out, labels="monomial", highlight=[4])
    assert out.read_text() == svg
    root = ElementTree.fromstring(svg)
    cells = root.findall(".//{*}g[@data-cell]")
    assert len(cells) == 6
    assert [t.text for t in cells[4].findall("{*}text")] == ["12", "yz"]
    assert a._repr_svg_() == a.to_svg()
    assert "(0,0,0)" in Caltax.ones(0).to_svg(labels="index")


def test_missing_node(monkeypatch):
    monkeypatch.setattr(shutil, "which", lambda _: None)
    a = Caltax.zeros(1)
    assert a._repr_svg_() is None
    with pytest.raises(RuntimeError, match="Node"):
        a.to_svg()
