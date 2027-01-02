"""
Finds out what an answer is, with Wikidata (CC0): every meaning of a word, a short description of each
meaning, and in how many languages Wikipedia has a page about it.

Everything is cached, so a second run only asks what is new.
"""
import json
import sqlite3
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import requests

CACHE = Path(__file__).parent / "cache"
CACHE.mkdir(exist_ok=True)
SPARQL = "https://query.wikidata.org/sparql"

session = requests.Session()
session.headers.update({"User-Agent": "rarity-research/1.0", "Accept": "application/sparql-results+json"})


class Store:
    """A small key-value store on disk."""

    def __init__(self, name: str):
        self.db = sqlite3.connect(CACHE / f"{name}.sqlite", check_same_thread=False)
        self.db.execute("create table if not exists store (key text primary key, value text)")
        self.lock = threading.Lock()

    def missing(self, keys) -> list[str]:
        with self.lock:
            known = {row[0] for row in self.db.execute("select key from store")}
        return [key for key in dict.fromkeys(keys) if key not in known]

    def save(self, rows: dict):
        with self.lock:
            self.db.executemany("insert or replace into store values (?, ?)", [(k, json.dumps(v)) for k, v in rows.items()])
            self.db.commit()

    def read(self, keys) -> dict:
        wanted = set(keys)
        with self.lock:
            return {key: json.loads(value) for key, value in self.db.execute("select key, value from store") if key in wanted}


meanings = Store("meanings")
vectors = Store("vectors")


def sparql(query: str, patience: int = 6) -> list[dict]:
    """Asks Wikidata, patient when it is busy."""
    for attempt in range(patience):
        try:
            reply = session.post(SPARQL, data={"query": query}, timeout=70)
            if reply.status_code == 200:
                return [{key: cell["value"] for key, cell in row.items()} for row in reply.json()["results"]["bindings"]]
            wait = float(reply.headers.get("Retry-After", 2 ** attempt))
        except (requests.RequestException, ValueError):
            wait = 2 ** attempt
        time.sleep(min(wait, 60))
    raise RuntimeError("Wikidata does not answer")


def writings(name: str) -> set[str]:
    """Wikidata is strict about capitals."""
    return {name, name.lower(), name[:1].upper() + name[1:], name.title()}


def find_meanings(names: list[str]):
    """Name -> [{item, title, about, languages}], the best known meaning first."""
    def work(group: list[str]) -> dict:
        owner: dict[str, set[str]] = {}
        for name in group:
            for writing in writings(name):
                owner.setdefault(writing, set()).add(name)
        labels = " ".join(json.dumps(writing, ensure_ascii=False) + "@en" for writing in owner)
        try:
            found = sparql(f"""SELECT ?label ?item ?title ?languages ?about WHERE {{
              VALUES ?label {{ {labels} }} ?item rdfs:label|skos:altLabel ?label . ?item wikibase:sitelinks ?languages . FILTER(?languages > 0)
              OPTIONAL {{ ?page schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title . }}
              OPTIONAL {{ ?item schema:description ?about . FILTER(LANG(?about) = "en") }} }}""")
        except RuntimeError:
            if len(group) == 1:
                return {group[0]: []}
            half = len(group) // 2
            return work(group[:half]) | work(group[half:])
        rows: dict[str, dict] = {name: {} for name in group}
        for row in found:
            about = row.get("about", "")
            if about.startswith("Wikimedia") or "disambiguation" in about:
                continue
            for name in owner.get(row["label"], ()):
                item = row["item"].rsplit("/", 1)[1]
                rows[name][item] = {"item": item, "title": row.get("title"), "about": about, "languages": int(row["languages"])}
        return {name: sorted(found.values(), key=lambda m: -m["languages"])[:60] for name, found in rows.items()}

    todo = meanings.missing(name for name in names if name)
    groups = [todo[i:i + 150] for i in range(0, len(todo), 150)]
    started = time.time()
    with ThreadPoolExecutor(2) as pool:
        for index, rows in enumerate(pool.map(work, groups)):
            meanings.save(rows)
            if index % 10 == 9 or index + 1 == len(groups):
                print(f"  meanings: {index + 1} of {len(groups)} batches, {time.time() - started:.0f} s", flush=True)


_model = None


def embed(texts) -> dict[str, np.ndarray]:
    """Turns texts into numbers, so that texts about the same thing end up close together."""
    global _model
    texts = list(dict.fromkeys(texts))
    todo = vectors.missing(texts)
    if todo:
        from fastembed import TextEmbedding
        _model = _model or TextEmbedding("BAAI/bge-small-en-v1.5", cache_dir=str(CACHE / "model"), threads=6)
        started = time.time()
        for start in range(0, len(todo), 4000):
            part = todo[start:start + 4000]
            vectors.save({text: [round(float(x), 4) for x in vector] for text, vector in zip(part, _model.embed(part, batch_size=256))})
            print(f"  texts: {start + len(part)} of {len(todo)}, {time.time() - started:.0f} s", flush=True)
    found = {}
    for text, vector in vectors.read(texts).items():
        vector = np.array(vector, dtype=np.float32)
        found[text] = vector / (np.linalg.norm(vector) or 1)
    return found
