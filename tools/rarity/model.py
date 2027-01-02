"""
The model: how likely is it that somebody gives this answer?

It learns from people. In category production norms, researchers asked people things like "name as many fruits as you
can" and counted every answer. The model sees what can be measured about an answer (features.py) and learns how that
turns into the share of people who say it. After that it can judge questions nobody was ever asked in a study.
"""
import lightgbm as lgb
import numpy as np
import pandas as pd
from scipy.stats import spearmanr

from features import FEATURES

# Better known can never make an answer rarer. This keeps the model from learning accidents.
ONLY_UP = {"word", "word_rank", "visitors", "visitors_rank", "languages", "languages_rank", "fits", "fits_rank",
           "chance", "chance_rank", "pull", "pull_rank", "found"}
SETTINGS = dict(n_estimators=260, learning_rate=0.03, num_leaves=12, min_child_samples=25, subsample=0.8, subsample_freq=1,
                colsample_bytree=0.7, reg_lambda=5.0, verbose=-1, n_jobs=6, deterministic=True, force_row_wise=True)
SEEDS = range(5)


def logit(share):
    return np.log(share / (1 - share))


def share(value):
    return 1 / (1 + np.exp(-value))


class Rarity:
    """Five small forests of decision trees that vote together."""

    def fit(self, table: pd.DataFrame, target: pd.Series, weight=None):
        rules = [1 if name in ONLY_UP else 0 for name in FEATURES]
        self.trees = [lgb.LGBMRegressor(**SETTINGS, monotone_constraints=rules, random_state=seed).fit(table[FEATURES], target, sample_weight=weight)
                      for seed in SEEDS]
        return self

    def predict(self, table: pd.DataFrame) -> np.ndarray:
        return np.mean([tree.predict(table[FEATURES]) for tree in self.trees], axis=0)

    def importance(self) -> pd.Series:
        gain = np.mean([tree.booster_.feature_importance("gain") for tree in self.trees], axis=0)
        return pd.Series(gain / gain.sum(), FEATURES).sort_values(ascending=False)


def agreement(table: pd.DataFrame, guess, truth) -> float:
    """Average rank correlation inside a category: 1 is the same order as people, 0 is guessing."""
    frame = pd.DataFrame({"topic": table.topic.to_numpy(), "guess": np.asarray(guess, float), "truth": np.asarray(truth, float)})
    frame["guess"] = frame.guess.fillna(frame.guess.min())
    scores = [spearmanr(group.guess, group.truth).statistic for _, group in frame.groupby("topic") if len(group) > 7 and group.truth.nunique() > 2 and group.guess.nunique() > 1]
    return float(np.mean(scores))


def diversity(shares: np.ndarray) -> float:
    """How many answers people really choose between: the effective number of answers (exponent of the Shannon entropy)."""
    p = np.asarray(shares, float)
    p = p[p > 0] / p.sum()
    return float(np.exp(-(p * np.log(p)).sum()))
