import json
from pathlib import Path

assets = Path("book/assets")
trial = json.loads((assets / "results.json").read_text())["trials"][1]


def chart(name, values, unit):
    bars = []
    for i, (label, value) in enumerate(values.items()):
        y = 36 + i * 42
        width = 310 * value / max(values.values())
        bars.append(
            f'<text x="12" y="{y}">{label}</text><rect x="170" y="{y - 16}" width="{width}" height="18" fill="#00766f"/><text x="{180 + width}" y="{y}">{value:.2f} {unit}</text>'
        )
    (assets / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 {len(values) * 42 + 14}" font-family="sans-serif" font-size="16" fill="#101939"><rect width="100%" height="100%" fill="white"/>'
        + "".join(bars)
        + "</svg>\n"
    )


chart("memory", {k: v["live_bytes"] for k, v in trial["builds"].items()}, "B")
chart(
    "time",
    {k: v["median_us"] for k, v in trial["operations"].items() if k.endswith("square")},
    "µs",
)
