"""Everything that can be measured about an answer, without asking a single person."""
import math
import re

import numpy as np
import pandas as pd
from wordfreq import zipf_frequency

from chance import chances
from lookup import embed, find_meanings, meanings
from questions import normalize
from topics import qualifiers
from visitors import count

FEATURES = ["word", "word_rank", "visitors", "visitors_rank", "languages", "languages_rank", "fits", "fits_rank",
            "chance", "chance_rank", "pull", "pull_rank", "meaning_fits", "found",
            "words", "letters", "size"]
NAMES = 4


def text_of(meaning: dict) -> str:
    return f"{re.sub(r' [(].*', '', meaning['title'] or '')}, {meaning['about']}".strip(", ") or meaning["item"]


def shortlist(options: list[dict], words: list[str]) -> list[dict]:
    """The best known meanings, and those that mention what the question is about."""
    options = [m for m in options if m["title"]] or options
    named = [m for m in options if any(word.lower() in text_of(m).lower() or f"({word}" in (m["title"] or "") for word in words)]
    return list({m["item"]: m for m in options[:8] + named[:8]}.values())


def measure(rows: list[dict]) -> pd.DataFrame:
    """Each row needs a topic ('a fruit') and names (['satsuma']). Adds the features."""
    table = pd.DataFrame(rows).reset_index(drop=True)
    hints = {topic: qualifiers(topic) for topic in table.topic.unique()}
    find_meanings([name for names in table.names for name in names[:NAMES]])
    known = meanings.read({name for names in table.names for name in names[:NAMES]})
    options = [shortlist(sorted({m["item"]: m for name in names[:NAMES] for m in known.get(name, [])}.values(), key=lambda m: -m["languages"]), hints[topic])
               for topic, names in zip(table.topic, table.names)]
    ask = {topic: f"{topic} ({', '.join(words)})" if words else topic for topic, words in hints.items()}
    close = embed([*table.topic, *ask.values(), *(names[0] for names in table.names), *(text_of(m) for group in options for m in group)])

    best, fit = [], []
    for topic, names, group in zip(table.topic, table.names, options):
        scores = []
        for meaning in group:
            text = text_of(meaning)
            score = float(close[ask[topic]] @ close[text]) + 0.02 * math.log10(1 + meaning["languages"])
            if any(re.search(rf"\b{re.escape(word)}", f"{meaning['title']} {meaning['about']}", re.I) for word in hints[topic]):
                score += 0.1
            scores.append(score)
        top = int(np.argmax(scores)) if scores else None
        best.append(group[top] if group else None)
        fit.append(scores[top] if group else np.nan)
    visitors = count({m["title"] for m in best if m and m["title"]})

    table["page"] = [m and (m["title"] or m["item"]) for m in best]
    table["item"] = [m and m["item"] for m in best]
    table["about"] = [m and m["about"] for m in best]
    table["meaning_fits"] = fit
    table["found"] = [float(m is not None) for m in best]
    table["word"] = [max(zipf_frequency(name, "en") for name in names) for names in table.names]
    table["visitors"] = [visitors[m["title"]] if m and m["title"] else np.nan for m in best]
    table["languages"] = [math.log10(1 + m["languages"]) if m else np.nan for m in best]
    table["fits"] = [float(close[topic] @ close[names[0]]) for topic, names in zip(table.topic, table.names)]
    said = np.array(chances([(topic, names[0]) for topic, names in zip(table.topic, table.names)]))
    table["chance"] = said[:, 0]
    table["pull"] = said[:, 0] - said[:, 1]  # how much more likely the question makes this answer
    table["words"] = [len(names[0].split()) for names in table.names]
    table["letters"] = [len(normalize(names[0])) for names in table.names]
    table["size"] = np.log10(table.groupby("topic").topic.transform("size"))
    # How an answer compares with the other answers to the same question matters more than the number itself.
    for name in ("word", "visitors", "languages", "fits", "chance", "pull"):
        table[f"{name}_rank"] = table.groupby("topic")[name].rank(pct=True)
    return table
