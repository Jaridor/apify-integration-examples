"""Explore an offline fixture or request one live Apify dataset."""
import argparse
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError


def live(example):
    token = os.environ.get("APIFY_TOKEN")
    if not token:
        raise SystemExit("Set APIFY_TOKEN in your environment to use --live.")
    url = (f"https://api.apify.com/v2/acts/{example['actor']}"
           "/run-sync-get-dataset-items?maxTotalChargeUsd=0.02")
    req = Request(url, json.dumps(example["input"]).encode(), headers={
        "Authorization": "Bearer " + token, "Content-Type": "application/json"
    })
    try:
        with urlopen(req, timeout=315) as response:
            rows = json.load(response)
    except (OSError, ValueError) as exc:
        status = f"HTTP {exc.code}" if isinstance(exc, HTTPError) else "Request failed"
        raise SystemExit(status + ". Check Apify Runs before retrying.") from None
    if not isinstance(rows, list):
        raise SystemExit("Unexpected response. Check Apify Runs.")
    return rows


if __name__ == "__main__":
    samples = json.loads(Path(__file__).with_name("samples.json").read_text("utf-8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("example", choices=samples)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--live", action="store_true", help="Start a potentially billable run")
    mode.add_argument("--input", action="store_true", help="Print the input only")
    args = parser.parse_args()
    item = samples[args.example]
    result = live(item) if args.live else item["input" if args.input else "expected"]
    print(json.dumps(result, indent=2, ensure_ascii=False))
