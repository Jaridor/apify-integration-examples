# Connect Jaridor Actors

Use Python 3.10+ from the [examples repository](https://github.com/Jaridor/apify-integration-examples). No external packages required. Each command prints the second Actor's input using saved data. You can paste the inner `input` object into that Actor's JSON editor.

| Workflow | Start with | Send to | Preview |
| --- | --- | --- | --- |
| [News topics](#news-topics) | [RSS News Deduplicator](https://apify.com/jaridor/rss-news-deduplicator-for-n8n-ai-briefings) | [Google Autocomplete](https://apify.com/jaridor/autocomplete-keyword-monitor) | `python connect.py headlines` |
| [Competitor citations](#competitor-citations) | [AI Citation Change Monitor](https://apify.com/jaridor/ai-citation-change-monitor) | [Google Autocomplete](https://apify.com/jaridor/autocomplete-keyword-monitor) | `python connect.py gaps` |
| [Country comparison](#country-comparison) | [Google Autocomplete](https://apify.com/jaridor/autocomplete-keyword-monitor) | [Dataset Merge](https://apify.com/jaridor/dataset-merge-deduplicate-change-tracker) | `python connect.py markets` |

## Run a live example

Set APIFY_TOKEN in your environment. Keep it private. Add `--live` to run both Actors and print the final dataset.

```bash
python connect.py markets --seed "crm software" --live
```

The existing Python runner requests a $0.02 charge limit per Actor, up to $0.04 across two calls in event fees. Platform usage may cost extra. Preview preserves keyword history and still counts toward billing. These examples do not create schedules or webhooks. Check Apify Runs before retrying a timeout. No live calls occur without `--live`.

## News topics

The sample groups four articles into two stories. The connector checks the resulting titles for “electric bus” and sends that topic once. For your own data, export the RSS Actor dataset as a JSON array, then choose the phrases you want to monitor.

```bash
python connect.py headlines --rows stories.json --topic "electric bus" --topic "solar energy"
```

## Competitor citations

The built-in demo uses synthetic answers. Only prompts with `competitorGap=true` qualify. If “CRM” appears in several qualifying queries, Google receives the phrase once. The citation Actor needs existing answers for real comparisons. It does not generate answers from keywords.

```bash
python connect.py gaps --rows citations.json --topic "crm" --topic "email automation"
```

Both topic workflows match whole phrases without regard to case. They send only matching topics to Google, up to ten in US English. No match stops the workflow. With `--rows`, the first Actor is skipped, including in live mode.

## Country comparison

The first Actor checks one seed in US and UK English. The connector sends the ranks to Dataset Merge using seed and suggestion as the combined key. US rows are the reference and UK rows are the comparison. These labels describe geography, not a change over time.

| Dataset Merge status | Meaning | Saved example |
| --- | --- | ---: |
| changed | Both countries, different ranks | 6 |
| unchanged | Both countries, same rank | 2 |
| missing | US only | 7 |
| new | UK only | 7 |

The [saved snapshot](markets.json) uses 30 ranked rows from December 31, 2026. “crm software brands” ranked seventh in the US and third in the UK. Live results vary. To compare your own export, use complete, unfiltered US and GB English results for the same seed. The example accepts up to 80 ranked rows.

```bash
python connect.py markets --rows keywords.json
```
