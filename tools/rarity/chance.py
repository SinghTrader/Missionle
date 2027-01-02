"""
Asks a small open language model (Qwen2.5-0.5B, Apache 2.0) how likely an answer is.

The model never writes an answer. It only tells how surprised it is when it reads "Name a fruit. Answer: satsuma",
which says something the other numbers cannot: how often this word turns up as an answer to this question.
"""
import json
import os
import subprocess
import sys

from lookup import CACHE, Store

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
MODEL = "Qwen/Qwen2.5-0.5B"
ASK = "We asked a hundred people: \"Name {}.\"\nOne of them said:"
NOTHING = "One of them said:"

store = Store("chance")


def score(pairs: list[tuple[str, str]], batch: int = 64) -> list[float]:
    """The log probability of every (start, answer)."""
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    reader = AutoTokenizer.from_pretrained(MODEL, cache_dir=CACHE / "model")
    model = AutoModelForCausalLM.from_pretrained(MODEL, cache_dir=CACHE / "model", dtype=torch.float16 if device == "mps" else torch.float32).to(device).eval()
    tokens = []
    for start, answer in pairs:
        first = reader(start).input_ids
        tokens.append((first, reader(f" {answer}\n").input_ids))
    order = sorted(range(len(pairs)), key=lambda i: sum(map(len, tokens[i])))
    result = [0.0] * len(pairs)
    with torch.inference_mode():
        for at in range(0, len(order), batch):
            group = order[at:at + batch]
            longest = max(sum(map(len, tokens[i])) for i in group)
            ids = torch.zeros(len(group), longest, dtype=torch.long)
            for row, i in enumerate(group):
                line = tokens[i][0] + tokens[i][1]
                ids[row, :len(line)] = torch.tensor(line)
            # Padding stands behind the text, where a model that reads from left to right cannot see it.
            seen = model.model(ids.to(device)).last_hidden_state
            # Only the words of the answer matter, and a full list of chances for every word is slow.
            where = [(row, len(tokens[i][0]) + n - 1, token) for row, i in enumerate(group) for n, token in enumerate(tokens[i][1])]
            rows, places, wanted = torch.tensor(where, device=device).T
            logits = model.lm_head(seen[rows, places]).float()
            values = (logits.gather(1, wanted[:, None])[:, 0] - logits.logsumexp(-1)).cpu().tolist()
            for (row, _, _), value in zip(where, values):
                result[group[row]] += value
    return result


def chances(rows: list[tuple[str, str]]) -> list[tuple[float, float]]:
    """For every (topic, name): the chance as an answer to this question, and the chance of the name by itself."""
    pairs = list(dict.fromkeys(pair for topic, name in rows for pair in ((ASK.format(topic), name), (NOTHING, name))))
    key = "{}\t{}".format
    known = store.read([key(*pair) for pair in pairs])
    new = [pair for pair in pairs if key(*pair) not in known]
    if new:
        # As a program of its own: PyTorch and LightGBM each bring their own OpenMP and crash together.
        reply = subprocess.run([sys.executable, __file__], input=json.dumps(new), capture_output=True, text=True)
        if reply.returncode:
            raise RuntimeError(reply.stderr[-1500:])
        fresh = {key(*pair): value for pair, value in zip(new, json.loads(reply.stdout.splitlines()[-1]))}
        store.save(fresh)
        known |= fresh
    return [(known[key(ASK.format(topic), name)], known[key(NOTHING, name)]) for topic, name in rows]


if __name__ == "__main__":
    print(json.dumps(score([tuple(pair) for pair in json.load(sys.stdin)])))
