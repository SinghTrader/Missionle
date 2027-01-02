# How rare is an answer?

These programs give every answer in the game its points: the fewer people would say it, the more it is worth. They only
run on your own computer, when the questions change. Nothing in here ends up on the website.

## How it works

1. **Complete the lists.** `complete.py` compares the questions with lists on Wikidata and writes the right answers that
   are missing to `cache/missing.json`. Read them before adding any: Wikidata also calls Thomas Edison a film director.
2. **Measure every answer.** `features.py` looks up how common the word is, how many people open its Wikipedia page, in
   how many languages that page exists, how well the meaning fits the question, and how surprised a small language model
   is to read it as an answer.
3. **Learn from people.** In a survey, twenty people per category named everything they could think of: fruits, birds,
   jobs, and 114 more. `model.py` learns how the measurements turn into the share of people who give an answer.
4. **Decide the points.** `score.py` combines the model with the points that were given by hand (`editor.json`). Where
   the survey asked the same question, what people said counts directly. `fixed.json` has the last word.

The joke of 15 points and the one answer of 100 points are always picked by a person.

## How good is it?

Measured on categories that the model had never seen. 1 is the same order as people, 0 is guessing.

| | Same order as people |
| --- | --- |
| How common the word is | 0.21 |
| Visitors on Wikipedia | 0.29 |
| Languages on Wikipedia | 0.36 |
| The language model | 0.53 |
| **Everything together** | **0.55** |
| Another group of twenty people | 0.60 |

`python check.py` calculates this table again. The model was also compared with a second survey, of 246 people in the
United States, that it never learned from. The number is how often it knows which of two answers is the better known one,
when one is given by at least 5% of people and the other is not:

| | United States |
| --- | --- |
| How common the word is | 0.78 |
| The model | 0.91 |
| Points by hand | 0.92 |
| **Model and hand together** | **0.94** |

What to keep in mind:

- The surveys only asked adults in the United Kingdom and the United States, and no survey asked about films, games,
  bands or athletes. For those questions the model only gets half a vote, and nobody has checked it.
- Measurements are not people. Once many people have played, the answers they really gave are better than any estimate.
  The database already counts them.

`report.md` shows for every question how varied the answers are. *Diversity* is the number of answers people really
choose between, and mostly follows from how long the list is. *Top three* is the part of all answers that goes to the
three easiest ones, and the model predicts that well (0.81 on categories it had never seen). A high number means that
most people will say the same.

## Running it

You need Python 3.12 and about 3 GB of disk space.

```sh
cd tools/rarity
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python visitors.py         # once: two dozen big files from Wikipedia
.venv/bin/python score.py            # shows what would change
.venv/bin/python score.py --write    # changes lib/questions and report.md
```

The first run takes a while, because everything has to be looked up. After that only new answers are. Everything that
was downloaded is in `cache/`, which can always be thrown away.

After adding a question or an answer to `lib/questions`, with the points you think it is worth, run
`score.py --write`. It remembers your points in `editor.json` and may move them one step. To disagree with the result,
use `fixed.json`. A spelling or a capital never needs a new run.

## Sources

| What | From | Licence |
| --- | --- | --- |
| What people say | Banks & Connell (2022), [Category production norms for 117 concrete and abstract categories](https://doi.org/10.3758/s13428-021-01787-z), [data](https://osf.io/v4mkp/) | CC BY 4.0 |
| How common words are | [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer, which includes [SUBTLEX](https://www.ugent.be/pp/experimentele-psychologie/en/research/documents/subtlexus) and other word lists | Apache 2.0, data CC BY-SA 4.0 |
| Meanings and lists | [Wikidata](https://www.wikidata.org) | CC0 |
| Visitors | [Wikimedia pageviews](https://dumps.wikimedia.org/other/pageviews/readme.html) | CC0 |
| Fit between answer and question | [bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) | MIT |
| Surprise | [Qwen2.5-0.5B](https://huggingface.co/Qwen/Qwen2.5-0.5B) | Apache 2.0 |
| Only to check the result, not included | Castro, Curley & Hertzog (2021), [Category norms with a cross-sectional sample of adults in the United States](https://doi.org/10.3758/s13428-020-01454-9) | |

The idea of scoring answers with a familiarity database and checking them by hand comes from
[Krillion](https://krillion.io/faq). None of its questions, answers or scores were used.
