"""Connect two Jaridor Actors. Offline by default. See CONNECT.md."""
import argparse
import json
import re
from pathlib import Path
from run import live

SAMPLES = json.loads(Path(__file__).with_name("samples.json").read_text("utf-8"))
SOURCES = {"headlines": "news", "gaps": "citations", "markets": "keywords"}


def source_input(flow, seed):
    if flow == "markets":
        return dict(project="jaridor-demo", preview=True, seeds=seed,
                    countries="us,gb", languages="en", maxQueries=2)
    return SAMPLES[SOURCES[flow]]["input"]


def handoff(flow, rows, topics=()):
    if not isinstance(rows, list) or not all(isinstance(r, dict) for r in rows):
        raise ValueError("Supply a JSON array of dataset rows.")
    if flow == "markets":
        markets = {"us": [], "gb": []}
        for row in rows:
            country = row["country"].lower()
            if country not in markets or row["language"].lower() != "en" or not row.get("rank"):
                continue
            markets[country].append({k: row[k] for k in ("seed", "suggestion", "rank")})
        if not all(markets.values()):
            raise ValueError("Need ranked US and GB English results. No comparison started.")
        if sum(map(len, markets.values())) > 80:
            raise ValueError("Use a smaller export with up to 80 ranked rows.")
        return "merge", dict(previous=markets["us"], current=markets["gb"],
                             keys=["seed", "suggestion"], mode="exact",
                             view="review", includeUnchanged=True, preserve=[])
    if flow == "gaps":
        texts = [row["query"] for row in rows if row.get("competitorGap") is True]
    else:
        texts = [row["title"] for row in rows]
    if not texts:
        raise ValueError("No matching source records. No second run started.")
    topics = topics or (["electric bus"] if flow == "headlines" else ["crm"])
    selected = []
    for topic in topics:
        term = " ".join(topic.casefold().split())
        if not 1 <= len(term) <= 120:
            raise ValueError("Use 1–120 characters per topic.")
        if term not in selected and any(re.search(r"(?<!\w)" + re.escape(term) + r"(?!\w)",
                                                 t.casefold()) for t in texts):
            selected.append(term)
    if not 1 <= len(selected) <= 10:
        raise ValueError("Need 1–10 matching topics. No Google request started.")
    return "keywords", dict(seeds="\n".join(selected), country="us", language="en",
                            project="jaridor-demo", preview=True, maxQueries=len(selected))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("flow", choices=SOURCES)
    parser.add_argument("--rows", type=Path, help="Local JSON dataset export instead of Actor 1")
    parser.add_argument("--topic", action="append", help="Repeat to match multiple phrases")
    parser.add_argument("--seed", default="crm software", help="One keyword for the live markets demo")
    parser.add_argument("--live", action="store_true", help="Run billable Actors")
    args = parser.parse_args()
    source = SOURCES[args.flow]
    if args.rows:
        rows = json.loads(args.rows.read_text("utf-8-sig"))
    elif args.live:
        rows = live(dict(actor=SAMPLES[source]["actor"],
                         input=source_input(args.flow, " ".join(args.seed.split()))))
    elif args.flow == "markets":
        rows = json.loads(Path(__file__).with_name("markets.json").read_text("utf-8"))
    else:
        rows = SAMPLES[source]["expected"]
    dest, payload = handoff(args.flow, rows, args.topic)
    request = dict(actor=SAMPLES[dest]["actor"], input=payload)
    print(json.dumps(live(request) if args.live else request, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, TypeError, AttributeError) as exc:
        raise SystemExit(f"Check the input dataset or options. {exc}") from None
