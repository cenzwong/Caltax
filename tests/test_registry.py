import json
from pathlib import Path


def test_registry():
    objects = json.loads(Path("research/registry.json").read_text())
    seen = set()
    for item in objects:
        assert item["id"] not in seen
        assert set(item["dependencies"]) <= seen
        seen.add(item["id"])
        for link in [item["implementation"], *item["references"], *item["tests"]]:
            path, _, fragment = link.partition("#")
            assert Path(path).is_file()
            if fragment:
                assert "#" + fragment in Path(path).read_text()
