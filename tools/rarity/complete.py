"""
Finds right answers that are missing, by comparing the questions with complete lists on Wikidata.

Only for questions where a list says exactly what is right. "Something round" needs a person.
The number is in how many languages Wikipedia must have a page: high enough to leave out what nobody has heard of.
"""
import json
import re
from concurrent.futures import ThreadPoolExecutor, as_completed

from lookup import CACHE, Store, sparql
from questions import normalize, read

KIND = "?item wdt:P31/wdt:P279* wd:{}."
JOB = "?item wdt:P106 wd:{}."
PART = "?item wdt:P279* wd:{}."
LISTS = {
    "a city in the United States": ("?item wdt:P31 wd:Q1093829; wdt:P1082 ?people. FILTER(?people > 250000)", 40),
    "a city in Italy": ("?item wdt:P31 wd:Q747074; wdt:P1082 ?people. FILTER(?people > 70000)", 40),
    "a river": (KIND.format("Q4022"), 50),
    "a mountain, volcano or mountain range": ("VALUES ?kind { wd:Q8502 wd:Q46831 wd:Q8072 } ?item wdt:P31 ?kind.", 45),
    "a desert": (KIND.format("Q8514"), 18),
    "an island": ("VALUES ?kind { wd:Q23442 wd:Q33837 } ?item wdt:P31 ?kind.", 65),
    "a lake": (KIND.format("Q23397"), 42),
    "a language": ("?item wdt:P31 wd:Q1288568.", 75),
    "a currency": ("?item wdt:P31/wdt:P279* wd:Q8142.", 35),
    "a type of pasta": (PART.format("Q178"), 4),
    "a cheese": (PART.format("Q10943"), 9),
    "a cocktail or mixed drink": (PART.format("Q134768"), 7),
    "a fast-food or coffee chain": ("VALUES ?kind { wd:Q18509232 wd:Q18534542 wd:Q76212517 } ?item wdt:P31 ?kind.", 8),
    "a dog breed": (KIND.format("Q39367"), 16),
    "a cat breed": (KIND.format("Q43577"), 8),
    "a constellation or star sign": ("?item wdt:P31 wd:Q8928.", 40),
    "somebody who has been to space, or an animal that has": (JOB.format("Q11631"), 30),
    "a famous scientist, inventor or mathematician": ("VALUES ?job { wd:Q169470 wd:Q170790 wd:Q205375 wd:Q593644 wd:Q864503 wd:Q11063 wd:Q901 } ?item wdt:P106 ?job.", 95),
    "a programming or markup language": ("VALUES ?kind { wd:Q9143 wd:Q37045 } ?item wdt:P31 ?kind.", 20),
    "a technology or internet company": ("VALUES ?field { wd:Q11661 wd:Q880371 wd:Q11650 wd:Q638608 wd:Q21198 wd:Q75 wd:Q581105 } VALUES ?kind { wd:Q4830453 wd:Q891723 wd:Q6881511 wd:Q18388277 wd:Q783794 } ?item wdt:P452 ?field; wdt:P31 ?kind.", 28),
    "an animated Disney or Pixar film": ("VALUES ?studio { wd:Q127552 wd:Q1047410 wd:Q191224 } ?item wdt:P272 ?studio; wdt:P31/wdt:P279* wd:Q202866; wdt:P2047 ?length. FILTER(?length > 55)", 20),
    "a superhero": (JOB.format("Q188784"), 18),
    "a character from the Harry Potter stories": ("?item wdt:P1080|wdt:P1441/wdt:P179* wd:Q5410773.", 3),
    "a character from Star Wars": (KIND.format("Q33125444"), 7),
    "a style of music": ("?item wdt:P31 wd:Q188451.", 33),
    "a musical instrument": ("?item wdt:P31 wd:Q110295396.", 26),
    "a video game": ("VALUES ?kind { wd:Q7889 wd:Q7058673 } ?item wdt:P31 ?kind.", 38),
    "an animated TV series": ("VALUES ?kind { wd:Q117467246 wd:Q581714 wd:Q63952888 } ?item wdt:P31 ?kind.", 36),
    "a film director": ("?item wdt:P106 wd:Q2526255; wdt:P166 ?prize.", 62),
    "a band or a pop group": ("VALUES ?kind { wd:Q215380 wd:Q5741069 wd:Q216337 wd:Q641066 wd:Q9212979 } ?item wdt:P31 ?kind.", 38),
    "a comedy series with real actors": ("VALUES ?genre { wd:Q170238 wd:Q9335576 } ?item wdt:P136 ?genre; wdt:P31 wd:Q5398426.", 24),
    "a classical composer": ("VALUES ?genre { wd:Q9730 wd:Q1344 wd:Q9734 wd:Q207591 } ?item wdt:P106 wd:Q36834; wdt:P136 ?genre.", 45),
    "a board game": ("?item wdt:P31/wdt:P279* wd:Q131436.", 11),
    "a card game": ("?item wdt:P31/wdt:P279* wd:Q142714.", 10),
    "a football (soccer) club": ("?item wdt:P31 wd:Q476028.", 62),
    "a footballer, past or present": ("?item wdt:P106 wd:Q937857.", 76),
    "a Formula 1 driver or team, past or present": ("?item wdt:P106 wd:Q10841764.", 26),
    "a tennis player, past or present": ("?item wdt:P106 wd:Q10833314.", 52),
    "a type of dance": ("?item wdt:P31 wd:Q107357104.", 16),
    "a mythical creature or monster": ("?item wdt:P31/wdt:P279* wd:Q2239243.", 30),
    "a god, goddess, hero or monster from Greek or Roman mythology": ("VALUES ?kind { wd:Q22988604 wd:Q22989102 wd:Q11688446 wd:Q878099 } ?item wdt:P31 ?kind.", 42),
    "a dinosaur or other prehistoric animal": ("VALUES ?group { wd:Q430 wd:Q36496 wd:Q188438 } ?item wdt:P31 wd:Q23038290; wdt:P171* ?group; wdt:P105 wd:Q34740.", 34),
    "a king or queen, from any country or time": ("?item wdt:P106 wd:Q116.", 100),
    "a gemstone, crystal or mineral": ("?item wdt:P31 wd:Q12089225.", 40),
}


# Words that people leave out: "the Amazon" is the Amazon River.
EXTRA = re.compile(r"^(the|mount|mt\.?|lake|river|monte|isle of|saint|st\.?|fc|ac|as) | (river|desert|lake|mountains?|mount|range|islands?|language|cheese|dog|cat|cocktail|restaurants?|"
                   r"fc|f\.c\.|cf|sc|ac|afc|dance|music|instrument|see|game|series|franchise|corporation|inc\.?|company|group|breed)$", re.I)


def plain(name: str) -> str:
    """The name without additions, to compare it with what is already there."""
    short = re.sub(r" \(.*|, .*", "", name)
    return normalize(EXTRA.sub("", EXTRA.sub("", short)) or short)


store = Store("lists")


def fetch(entry):
    topic, (rule, languages) = entry
    key = f"{topic}|{languages}|{rule}"
    if (known := store.read([key])):
        return topic, known[key], key
    rows = sparql(f"""SELECT DISTINCT ?item ?name ?title ?languages WHERE {{ {rule} ?item wikibase:sitelinks ?languages . FILTER(?languages >= {languages})
      ?page schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title . ?item rdfs:label ?name . FILTER(LANG(?name) = "en") }} LIMIT 1500""", 2)
    return topic, [{"item": r["item"].rsplit("/", 1)[1], "name": r["name"], "title": r["title"], "languages": int(r["languages"])} for r in rows], key


if __name__ == "__main__":
    import pandas as pd

    answers = pd.read_pickle(CACHE / "answers.pkl")
    questions = {question.topic: question for question in read()}
    lists = {}
    with ThreadPoolExecutor(3) as pool:
        jobs = {pool.submit(fetch, entry): entry[0] for entry in LISTS.items()}
        for job in as_completed(jobs):
            try:
                topic, rows, key = job.result()
            except RuntimeError:
                print(f"{jobs[job]}: Wikidata gave no answer")
                continue
            store.save({key: rows})
            have = {plain(name) for answer in questions[topic].answers for name in answer.names}
            items = set(answers[answers.topic == topic].item)
            missing = [r for r in rows if r["item"] not in items and not {plain(r["name"]), plain(r["title"])} & have]
            lists[topic] = missing
            best = ", ".join(r["name"] for r in sorted(missing, key=lambda r: -r["languages"])[:9])
            print(f"{topic[:40]:40} list {len(rows):4}  have {len(items):3}  missing {len(missing):3}: {best}", flush=True)
    (CACHE / "missing.json").write_text(json.dumps(lists, ensure_ascii=False, indent=1))
