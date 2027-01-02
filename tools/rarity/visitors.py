"""
How many people open a Wikipedia page, from the public hourly counts at dumps.wikimedia.org (CC0).

Takes two hours from every month of a year, so that one busy news day or one season does not decide.
"""
import gzip
import math
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HOURS = Path(__file__).parent / "cache" / "hours"
YEAR = 2026
MOMENTS = [(month, day, hour) for month in range(1, 13) for day, hour in ((7 + month % 5, 2), (19 + month % 5, 18))]


def fetch(moment) -> str:
    month, day, hour = moment
    name = f"pageviews-{YEAR}{month:02}{day:02}-{hour:02}0000.gz"
    target = HOURS / name.replace(".gz", ".tsv.gz")
    if not target.exists():
        url = f"https://dumps.wikimedia.org/other/pageviews/{YEAR}/{YEAR}-{month:02}/{name}"
        # Only the English pages, desktop and mobile together, that were opened at least twice.
        pick = r"""/^en(\.m)? /{ v[$2] += $3 } END { for (t in v) if (v[t] > 1) print t "\t" v[t] }"""
        partly = target.with_suffix(".part")
        subprocess.run(f"curl -sf --retry 3 -A rarity-research/1.0 '{url}' | gunzip | awk '{pick}' | gzip > '{partly}'",
                       shell=True, check=True, executable="/bin/bash")
        if partly.stat().st_size < 100_000:
            partly.unlink()
            return f"{name}: nothing received"
        partly.rename(target)
    return f"{name}: {target.stat().st_size // 1024} KB"


def count(titles: set[str]) -> dict[str, float]:
    """Visitors in an ordinary hour. Averaging the logarithms keeps one peak from counting too much."""
    wanted = {title.replace(" ", "_") for title in titles}
    files = sorted(HOURS.glob("*.tsv.gz"))
    total: dict[str, float] = {}
    for file in files:
        with gzip.open(file, "rt", encoding="utf8", errors="replace") as lines:
            for line in lines:
                title, _, number = line.rstrip("\n").partition("\t")
                if title in wanted:
                    total[title] = total.get(title, 0) + math.log10(1 + int(number))
    return {title: total.get(title.replace(" ", "_"), 0) / len(files) for title in titles}


if __name__ == "__main__":
    HOURS.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(2) as pool:
        for line in pool.map(fetch, MOMENTS):
            print(line, flush=True)
