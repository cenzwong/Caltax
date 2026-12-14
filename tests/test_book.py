import re
from pathlib import Path

import pytest


@pytest.mark.parametrize("chapter", list(Path("book").rglob("*.qmd")), ids=str)
def test_examples(chapter):
    for code in re.findall(r"~~~python\n(.*?)~~~", chapter.read_text(), re.S):
        exec(compile(code, str(chapter), "exec"), {})  # noqa: S102 - repository examples are tests
