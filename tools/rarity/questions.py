"""Reads the questions from lib/questions and writes new points back, without touching anything else."""
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path

FOLDER = Path(__file__).resolve().parents[2] / "lib" / "questions"
THEMES = ["world", "food", "nature", "science", "screen", "sport", "life"]
COUNTRIES = "a country"


LETTERS = str.maketrans({"ł": "l", "ø": "o", "đ": "d", "ð": "d", "ı": "i", "æ": "ae", "œ": "oe", "ß": "ss", "þ": "th"})


def normalize(text: str) -> str:
    """The same as normalize() in lib/game/answers.ts."""
    text = unicodedata.normalize("NFKD", text).lower()
    text = text.replace("&", "and").replace("+", "plus").replace("#", "sharp")
    return re.sub(r"[^a-z0-9]", "", text.translate(LETTERS))


@dataclass
class Answer:
    names: list[str]
    points: int
    tags: str = ""

    @property
    def id(self) -> str:
        return normalize(self.names[0])


@dataclass
class Question:
    theme: str
    text: str
    answers: list[Answer] = field(default_factory=list)

    @property
    def topic(self) -> str:
        """'Name a type of pasta' -> 'a type of pasta'."""
        return re.sub(r"^Name (?=\w|“)", "", self.text)


def read() -> list[Question]:
    questions: list[Question] = []
    for theme in THEMES:
        source = (FOLDER / f"{theme}.ts").read_text()
        for line in source.split("\n"):
            line = line.strip()
            if line.startswith("? "):
                questions.append(Question(theme, line[2:].strip()))
            elif match := re.match(r"^(\d+) ([^;]+)$", line):
                for item in match[2].split(","):
                    questions[-1].answers.append(Answer([n.strip() for n in item.split("=")], int(match[1])))
        if theme == "world":
            countries = Question(theme, f"Name {COUNTRIES}")
            for block in re.findall(r": ?`([^`]+)`", source[: source.index("interface Country")]):
                for item in block.split(";"):
                    points, names, tags = re.match(r"^\s*(\d+) (.+?)(?: ([A-Z]{1,5}))?\s*$", item).groups()
                    countries.answers.append(Answer(names.split("="), int(points), tags or ""))
            questions.append(countries)
    return questions



def write(questions: list[Question]):
    """Puts the answers and points of these questions in lib/questions. Everything else in the files stays the same."""
    found = {question.text: question for question in questions}
    for theme in THEMES:
        path = FOLDER / f"{theme}.ts"
        lines, current = [], None
        for line in path.read_text().split("\n"):
            if line.startswith("? "):
                current = found.get(line[2:].strip())
                lines.append(line)
                for points in sorted({answer.points for answer in current.answers}) if current else []:
                    group = [" = ".join(answer.names) for answer in current.answers if answer.points == points]
                    lines.append(f"{points} {', '.join(group)}")
            elif not (current and re.match(r"^\d+ [^;]+$", line)):
                lines.append(line)
        source = "\n".join(lines)
        if theme == "world" and (countries := found.get(f"Name {COUNTRIES}")):
            for country in countries.answers:
                source, count = re.subn(rf"(?<![\w])\d+ (?={re.escape('='.join(country.names))}( [A-Z]{{1,5}})?[;`])", f"{country.points} ", source)
                if count != 1:
                    raise ValueError(f"{country.names[0]} is in the table {count} times")
        path.write_text(source)

if __name__ == "__main__":
    found = read()
    print(len(found), "questions,", sum(len(q.answers) for q in found), "answers")
