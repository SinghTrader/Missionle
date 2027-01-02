"""
How good is the model? Every category is predicted by a model that never saw that category.

    python check.py
"""
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupKFold

from model import Rarity, agreement, share
from people import ASKED
from score import survey, target


def unseen(table: pd.DataFrame, folds: int = 10) -> np.ndarray:
    guess = np.zeros(len(table))
    for learn, test in GroupKFold(folds).split(table, groups=table.topic):
        guess[test] = Rarity().fit(table.iloc[learn], target(table["count"].iloc[learn])).predict(table.iloc[test])
    return guess


def top_three(table: pd.DataFrame, value) -> pd.Series:
    """The part of all answers that goes to the three that are given most."""
    groups = pd.Series(np.asarray(value, float)).groupby(table.topic.to_numpy())
    return groups.apply(lambda group: group.nlargest(3).sum() / group.sum())


if __name__ == "__main__":
    asked = survey()
    asked["model"] = unseen(asked)
    print("Same order as people, inside a category (1 is perfect, 0 is guessing)")
    for name, label in (("word", "how common the word is"), ("visitors", "visitors on Wikipedia"), ("languages", "languages on Wikipedia"),
                        ("chance", "the language model"), ("model", "everything together")):
        print(f"  {label:24}{agreement(asked, asked[name], asked['count']):.2f}")
    dice, chance = np.random.default_rng(0), (asked["count"] / ASKED).clip(0.02, 0.98)
    others = [agreement(asked, dice.binomial(ASKED, chance), dice.binomial(ASKED, chance)) for _ in range(5)]
    print(f"  {'twenty other people':24}{np.mean(others):.2f}")
    real, guess = top_three(asked, asked["count"]), top_three(asked, share(asked.model))
    print(f"Which questions have the most obvious answers: {real.corr(guess, method='spearman'):.2f}")
    print("What the model looks at:", ", ".join(f"{name} {part:.0%}" for name, part in Rarity().fit(asked, target(asked["count"])).importance().head(8).items()))
