import re
from pathlib import Path

import pytest

examples = [
    pytest.param(chapter, code, id=str(chapter))
    for chapter in sorted(Path("book").rglob("*.qmd"))
    for code in re.findall(r"```python\n(.*?)```", chapter.read_text(), re.DOTALL)
]


def test_example_coverage():
    # Every formal chapter, visual lesson and API guide has a runnable example.
    expected = {
        str(path)
        for path in Path("book").glob("*/*.qmd")
        if path.parent.name not in {"exercises", "playground"}
    }
    assert len(expected) >= 29
    assert expected <= {example.id for example in examples}


@pytest.mark.parametrize(("chapter", "code"), examples)
def test_examples(chapter, code):
    exec(compile(code, str(chapter), "exec"), {})  # noqa: S102 - repository examples are tests
