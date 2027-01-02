"""
What people really say: the category production norms of Banks & Connell (2022).

Twenty people per category named as many examples as they could in a minute, for 117 categories. The data is
CC BY 4.0, https://doi.org/10.3758/s13428-021-01787-z, files at https://osf.io/v4mkp/.
"""
import csv
import io
import re
import zipfile

import requests

from lookup import CACHE

FOLDER = "https://files.osf.io/v1/resources/v4mkp/providers/osfstorage/6101211fc7a976023b9dccf3/?zip="
ASKED = 20
# The name of a category as a question: most only need an article in front.
TOPICS = {
    "clothing": "a piece of clothing", "furniture": "a piece of furniture", "jewellery": "a piece of jewellery", "weather": "a type of weather",
    "living room furniture": "a piece of living room furniture", "reading material": "a type of reading material", "meat": "a type of meat", "metal": "a metal",
    "fabric": "a fabric", "time of day": "a time of day", "royal title": "a royal title", "hair colour": "a hair colour", "day of the week": "a day of the week",
    "camping equipment": "a piece of camping equipment", "building material": "a building material", "symptom of illness": "a symptom of illness",
    "part of the body": "a part of the human body", "breed of dog": "a dog breed", "profession": "an occupation or profession", "herb": "an herb", "spice": "a herb or spice",
    "supernatural being": "a mythical creature or supernatural being", "drug": "a drug",
}


def topic_of(category: str) -> str:
    return TOPICS.get(category) or f"{'an' if re.match('[aeio]|un[^i]', category) else 'a'} {category}"


def singular(word: str) -> str:
    if re.search(r"(ss|us|is)$", word):
        return word
    return re.sub(r"ies$", "y", word) if word.endswith("ies") and len(word) > 5 else re.sub(r"(?<=(ch|sh))es$|(?<=x)es$|(?<=[a-z])s$", "", word)


def read() -> list[dict]:
    """One row per answer: the question, the answer, and the share of people who gave it."""
    path = CACHE / "people.csv"
    if not path.exists():
        reply = requests.get(FOLDER, headers={"User-Agent": "rarity-research/1.0"}, timeout=90)
        reply.raise_for_status()
        archive = zipfile.ZipFile(io.BytesIO(reply.content))
        path.write_bytes(archive.read(next(name for name in archive.namelist() if "Item level" in name)))
    rows = []
    for row in csv.DictReader(path.open(encoding="utf-8-sig")):
        word = row["category.member"].strip()
        if len(word) > 30:
            continue  # "something to transport things in"
        rows.append({"topic": topic_of(row["category"]), "names": list(dict.fromkeys([word, singular(word)])), "count": int(row["prod.freq"]), "share": int(row["prod.freq"]) / ASKED})
    return rows


if __name__ == "__main__":
    found = read()
    print(len(found), "answers in", len({row["topic"] for row in found}), "categories")
