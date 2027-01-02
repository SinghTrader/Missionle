"""
Gives every answer in the game its points.

    python score.py            shows what would change
    python score.py --write    writes the points to lib/questions, and report.md

1. The model (model.py) learns from a survey how likely it is that somebody gives an answer.
2. That is combined with the points an editor gave by hand. How much each of them counts is learned from the survey too.
3. Where the survey asked the same question, what people really said counts directly.
4. The chance decides the points. The 15 (a joke) and the 100 (one per question) are picked by people, and stay.

editor.json has the points by hand, fixed.json the few that were changed after looking at the result.
"""
import hashlib
import json
import sys

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold

import people
from features import measure
from lookup import CACHE
from model import Rarity, diversity, logit, share
from questions import normalize, read, write

# Questions in the game that are also a category in the survey. Here it counts what people said, and what they did not say.
SAME = {
    "a bird": ["a bird"], "a dog breed": ["a dog breed"], "a chemical element": ["a chemical element"], "a piece of clothing": ["a piece of clothing"], "a colour": ["a colour"],
    "a fabric or material that clothes are made of": ["a fabric"], "a disease, illness or injury": ["a disease", "an injury", "an infectious disease"], "a feeling or emotion": ["an emotion"],
    "a flower": ["a flower"], "a fruit": ["a fruit"], "a piece of furniture": ["a piece of furniture"], "a gemstone, crystal or mineral": ["a gemstone"],
    "a shape, flat or solid": ["a geometric shape", "a two-dimensional shape", "a three-dimensional shape"], "a herb or spice": ["an herb", "a herb or spice"], "an insect": ["an insect"],
    "a musical instrument": ["a musical instrument"], "a job": ["an occupation or profession"], "a rodent": ["a rodent"], "a tool, or something you find in a toolbox": ["a tool", "a carpenter's tool"],
    "a tree": ["a tree"], "a vegetable": ["a vegetable"], "a winter sport": ["a winter sport"], "an animal that lives on a farm": ["a farm animal"],
}
# Almost the same: a whale is a mammal, but nobody names it as a four-legged animal. These only help the model to learn.
CLOSE = {
    "a mammal": ["a four-legged animal", "an animal"], "a hat, helmet or other thing worn on the head": ["a hat"], "something you find in a kitchen": ["a kitchen utensil", "a kitchen appliance"],
    "a kind of doctor or another medical specialist": ["a medical specialty", "a healthcare profession"], "a mythical creature or monster": ["a mythical creature or supernatural being"],
    "a means of transport": ["a vehicle"], "a type of weather or natural disaster": ["a type of weather"], "a school subject": ["an academic subject"], "a nut or an edible seed": ["a nut"],
    "a fish or other seafood that people eat": ["a fish"], "something you find in a bathroom": ["a bathroom fixture"],
}
# Questions where the model was compared with a second survey, in another country, and did well.
CHECKED = {*SAME, *CLOSE, "a country", "a U.S. state", "a city in the United States", "a currency", "a toy", "a kind of shoe", "a style of music", "a type of dance"}
# No survey asks for films, games or athletes, so there the model only gets half a vote.
CAREFUL = 0.5
# In the survey only twenty people answered each question. Their answers count as much as the calculated chance.
TRUST = 20
EASY, MANY_EASY = 8, {"a country": 14}
TIERS = [10, 30, 60, 85]
EDITOR = {10: 3, 30: 2, 60: 1, 85: 0}
EDITOR_FILE, FIXED_FILE = CACHE.parent / "editor.json", CACHE.parent / "fixed.json"
JOKE, KRILLION = 15, 100


def key(name: str) -> str:
    return normalize(people.singular(name.lower()))


def survey() -> pd.DataFrame:
    path = CACHE / "people.pkl"
    if not path.exists():
        measure(people.read()).to_pickle(path)
    return pd.read_pickle(path)


def game() -> pd.DataFrame:
    """
    Every answer in the game, measured. `editor` is what a person gave it, `counted` how many people in the survey said it.
    An answer that is not in editor.json yet is new, so the points it has now were given by a person.
    """
    by_hand = json.loads(EDITOR_FILE.read_text())
    rows = [dict(topic=q.topic, theme=q.theme, names=a.names, id=a.id, points=a.points, editor=by_hand.get(q.topic, {}).get(a.id, a.points)) for q in read() for a in q.answers]
    rows.sort(key=lambda row: (row["topic"], row["id"]))  # always the same order, so always the same result
    path, print_of = CACHE / "answers.pkl", repr([(r["topic"], r["names"]) for r in rows])
    if path.exists() and (old := pd.read_pickle(path)).attrs.get("rows") == hash_of(print_of):
        table = old
    else:
        table = measure(rows)
        table.attrs["rows"] = hash_of(print_of)
        table.to_pickle(path)
    fresh = pd.DataFrame(rows)
    table["points"], table["editor"] = fresh.points, fresh.editor
    said = {}
    for row in people.read():
        for name in row["names"]:
            spot = (row["topic"], key(name))
            said[spot] = max(said.get(spot, 0), row["count"])
    table["counted"] = [max((said.get((topic_asked, key(name)), 0) for topic_asked in SAME[topic] for name in names), default=0) if topic in SAME else np.nan
                        for topic, names in zip(table.topic, table.names)]
    return table


def hash_of(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def target(count):
    return logit((count + 0.3) / (people.ASKED + 1))


def lessons(asked: pd.DataFrame, answers: pd.DataFrame, without=()) -> tuple[pd.DataFrame, pd.Series, np.ndarray]:
    """
    What the model learns from: every answer in the survey, and for the questions that are the same also the right
    answers that nobody gave. Without those it would never see how rare an answer can be.
    """
    hidden = {name for topic in without for name in SAME.get(topic, []) + CLOSE.get(topic, [])}
    own = answers[answers.counted.notna() & ~answers.topic.isin(without)]
    table = pd.concat([asked[~asked.topic.isin(hidden)], own.assign(count=own.counted, topic=own.topic + " (game)")], ignore_index=True)
    return table, target(table["count"]), np.where(table["count"] > 0, 1.0, 0.3)


def honest_guesses(asked: pd.DataFrame, answers: pd.DataFrame, folds: int = 6) -> pd.Series:
    """For the questions that are also in the survey: what the model says when it never saw that category."""
    known = answers[answers.counted.notna()]
    guess = pd.Series(index=known.index, dtype=float)
    for _, test in GroupKFold(folds).split(known, groups=known.topic):
        part = known.iloc[test]
        guess[part.index] = Rarity().fit(*lessons(asked, answers, part.topic.unique())).predict(part)
    return guess


class Mix:
    """Learns how much the model and the editor should count, from how many people said an answer."""

    def fit(self, guess: pd.Series, editor: pd.Series, count: pd.Series):
        keep = editor.isin(TIERS)
        x, said = np.c_[guess[keep], editor[keep].map(EDITOR)], count[keep].to_numpy(float) / people.ASKED
        # Every answer counts twice: once for the people who said it, and once for those who did not.
        self.line = LogisticRegression(alpha=0.01).fit(np.r_[x, x], np.repeat([1, 0], len(x)), sample_weight=np.r_[said, 1 - said])
        return self

    def chance(self, guess, editor) -> np.ndarray:
        """The share of people who would say it."""
        return self.line.predict_proba(np.c_[guess, editor.map(EDITOR)])[:, 1]


def limits(answers: pd.DataFrame, guess: pd.Series) -> list[float]:
    """Where one tier ends and the next begins: halfway between how often people said the answers of both, by hand."""
    known = answers.loc[guess.index]
    said = [known.counted[known.editor == tier].mean() / people.ASKED for tier in TIERS]
    return [float(np.sqrt(a * b)) for a, b in zip(said, said[1:])]


def grade(table: pd.DataFrame, borders: list[float]) -> pd.Series:
    """Points from the chance. Some questions are so wide that nothing is said often, so the best known always count as such."""
    points = pd.Series(TIERS[-1], index=table.index)
    for border, tier in reversed(list(zip(borders, TIERS))):
        points[table.chance_said >= border] = tier
    for topic, group in table.groupby("topic"):
        order = group[~group.points.isin([JOKE, KRILLION])].sort_values("chance_said", ascending=False).index
        points[order[:3]] = 10
        easy = MANY_EASY.get(topic, EASY)
        points[order[easy:]] = points[order[easy:]].clip(lower=30)  # and there are never too many of those
        points[order[3:8]] = points[order[3:8]].clip(upper=30)
        points[order[8:20]] = points[order[8:20]].clip(upper=60)
    return points.where(~table.points.isin([JOKE, KRILLION]), table.points)


def decide() -> tuple[pd.DataFrame, list[float]]:
    asked, answers = survey(), game()
    guess = honest_guesses(asked, answers)
    mix = Mix().fit(guess, answers.editor[guess.index], answers.counted[guess.index])
    answers["guess"] = Rarity().fit(*lessons(asked, answers)).predict(answers)
    answers.loc[guess.index, "guess"] = guess
    by_hand = answers.editor.replace({JOKE: 60, KRILLION: 85})  # not obvious, and hardly ever said
    answers["chance_said"] = mix.chance(answers.guess, by_hand)
    known = answers.loc[guess.index]
    usual = by_hand.map({tier: logit(known.counted[known.editor == tier].mean() / people.ASKED) for tier in TIERS})
    careful = ~answers.topic.isin(CHECKED)
    answers.loc[careful, "chance_said"] = share(CAREFUL * logit(answers.chance_said) + (1 - CAREFUL) * usual)[careful]
    asked_here = answers.counted.notna()
    answers.loc[asked_here, "chance_said"] = ((answers.chance_said * TRUST + answers.counted) / (TRUST + people.ASKED))[asked_here]
    borders = limits(answers, guess)
    answers["new"] = grade(answers, borders)
    return answers, borders


def report(table: pd.DataFrame) -> str:
    """One line for every question: how much choice there is, and how much of it goes to the easiest answers."""
    lines = []
    for topic, group in table.groupby("topic"):
        group = group.sort_values("chance_said", ascending=False)
        top = group.chance_said.head(3).sum() / group.chance_said.sum()
        lines.append((top, f"| {topic} | {len(group)} | {diversity(group.chance_said):.0f} | {top:.0%} | {', '.join(names[0] for names in group.names.head(3))} |"))
    return "\n".join(["# How varied is every question?", "", "Written by `python score.py --write`. The questions where most people say the same come first.", "",
                      "| Question | Answers | Diversity | Top three | Easiest answers |", "| --- | --- | --- | --- | --- |",
                      *(line for _, line in sorted(lines, reverse=True)), ""])


if __name__ == "__main__":
    table, borders = decide()
    fixed = json.loads(FIXED_FILE.read_text())
    for topic, tiers in fixed.items():
        for points, ids in tiers.items():
            spot = (table.topic == topic) & table.id.isin(ids)
            if spot.sum() != len(ids):
                raise SystemExit(f"fixed.json: not every answer of '{topic}' exists: {set(ids) - set(table.id[spot])}")
            table.loc[spot, "new"] = int(points)
    table.to_pickle(CACHE / "scores.pkl")
    print("from", ", ".join(f"{border:.1%}" for border in borders), "of people an answer moves up one tier")
    print(pd.crosstab(table.editor, table.new))
    if "--write" in sys.argv:
        questions = read()
        points = {(row.topic, row.id): int(row.new) for row in table.itertuples()}
        for question in questions:
            for answer in question.answers:
                answer.points = points[question.topic, answer.id]
        write(questions)
        by_hand = {question.topic: {row.id: int(row.editor) for row in table[table.topic == question.topic].itertuples()} for question in questions}
        lines = [f"{json.dumps(topic, ensure_ascii=False)}: {json.dumps(points, ensure_ascii=False, separators=(',', ':'))}" for topic, points in by_hand.items()]
        EDITOR_FILE.write_text("{\n" + ",\n".join(lines) + "\n}\n")
        (CACHE.parent / "report.md").write_text(report(table))
        print("written to lib/questions and report.md")
