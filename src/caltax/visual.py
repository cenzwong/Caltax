"""Optional Node adapter for the same SVG renderer used by the book."""

import json
import shutil
import subprocess
from pathlib import Path


def render(array, *, labels=None, theme="light", brackets=True, highlight=()):
    node = shutil.which("node")
    if not node:
        raise RuntimeError("SVG export requires Node.js on PATH (mise install)")
    vector = array.to_vector().tolist()
    rows = []
    offset = 0
    for length in array.shape:
        rows.append([str(v) for v in vector[offset : offset + length]])
        offset += length
    module = Path(__file__).with_name("caltax-visual.mjs").as_uri()
    program = """import {readFileSync} from 'node:fs';
const {renderCaltax}=await import(process.argv[1]);
process.stdout.write(renderCaltax(...JSON.parse(readFileSync(0,'utf8'))));"""
    options = {
        "labels": labels,
        "theme": theme,
        "brackets": brackets,
        "highlight": list(highlight),
    }
    return subprocess.run(
        [node, "--input-type=module", "-e", program, module],
        input=json.dumps([rows, options]),
        capture_output=True,
        text=True,
        check=True,
        timeout=15,
    ).stdout
