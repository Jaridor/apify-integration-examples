# Apify integration examples

**Python · JavaScript · Google Sheets · Make.com**

Try five [Jaridor Actors](https://apify.com/jaridor) with small datasets. Start with a concrete question. Which CRM fields would change? Which articles tell the same story? Where does a competitor earn citations?

## Explore five saved runs

[Download the interactive gallery (HTML, 2.2 MB)](https://github.com/Jaridor/apify-integration-examples/raw/refs/heads/main/Jaridor-Demos.html). Open the saved file in your browser and choose a tab. Each example includes a report or slide deck. Use the ZIP link at the bottom for the original walkthrough, frames, GIF, storyboard and reports. The samples work offline without an API token or a paid run.

| Open the Actor | What to look for |
|---|---|
| [Video Frame Extractor](https://apify.com/jaridor/video-frame-extractor-ai-vision-optimizer) | Five slides from a 45-second walkthrough |
| [Dataset Merge](https://apify.com/jaridor/dataset-merge-deduplicate-change-tracker) | Which CRM edits survive a merge? |
| [RSS News Deduplicator](https://apify.com/jaridor/rss-news-deduplicator-for-n8n-ai-briefings) | Four articles become two stories |
| [Google Autocomplete](https://apify.com/jaridor/autocomplete-keyword-monitor) | How language changes brand visibility |
| [AI Citation Monitor](https://apify.com/jaridor/ai-citation-change-monitor) | A mention can still miss the link |

The keyword example is a Google snapshot from 31 December 2026. The other examples use a recorded tutorial or synthetic data.

## Run an example

**No code required.** [See a four-article example and try it in Apify](#try-four-articles-in-apify). Prefer a visual workflow? [Browse the n8n templates](https://github.com/Jaridor/apify-n8n-workflows#choose-a-workflow).

**Start offline** with Python 3.10+ or Node.js 20+. No packages, token, subscription or n8n setup required for the saved examples.

~~~bash
git clone https://github.com/Jaridor/apify-integration-examples.git
cd apify-integration-examples
python run.py news --input
python run.py news
~~~

Prefer JavaScript? Run the same example with `node run.mjs news --input` and `node run.mjs news`. The first command shows the request. The second prints saved dataset rows. No Actor runs until you explicitly add `--live`.

## Connect two Actors

[Try three linked workflows](CONNECT.md) with Google Autocomplete V4. Turn news topics and competitor citation gaps into keyword checks, or compare US and UK suggestion ranks with Dataset Merge. Run `python connect.py markets` for an offline preview.

## Choose a workflow

Replace `news` in either command with any key below. Each link opens the Actor’s input options and pricing.

| Key | Open in Apify Store | Expected result in the sample |
| --- | --- | --- |
| `merge` | [Merge and deduplicate CSV, Excel and Apify datasets](https://apify.com/jaridor/dataset-merge-deduplicate-change-tracker) | Six review rows. Studio A moves to Plovdiv while its registration stays true. |
| `news` | [RSS feed deduplication](https://apify.com/jaridor/rss-news-deduplicator-for-n8n-ai-briefings) | Four articles become two stories. Three inputs share one story with two distinct links. |
| `video` | [Extract video frames and detect slide changes](https://apify.com/jaridor/video-frame-extractor-ai-vision-optimizer) | Three JPEG records from the MDN flower clip, near 0, 2 and 4.5 seconds. |
| `keywords` | [Google Autocomplete keyword monitoring](https://apify.com/jaridor/autocomplete-keyword-monitor) | Two CRM phrases yield 20 ranked suggestions in this snapshot. |
| `citations` | [Track AI citations and competitor mentions](https://apify.com/jaridor/ai-citation-change-monitor) | Three sample rows. Two of three answers cite a rival’s pricing page. |

[Browse all inputs and outputs](samples.json) · [Python](run.py) · [JavaScript](run.mjs) · [Sheets script](Sheets.gs) · [Make.com recipes](MAKE.md)

## Try four articles in Apify

A newsletter editor has four headlines in the queue. One repeats a link with a tracking tag, another publisher covers the same event, and the last headline reports a different number of depots. The [saved results](samples.json) keep two stories.

| Story | Input articles | Distinct links |
| --- | ---: | ---: |
| Sofia opens new electric bus depot | 3 | 2 |
| Sofia opens 3 new electric bus depots | 1 | 1 |

To try it yourself, open [RSS Feed Deduplicator](https://apify.com/jaridor/rss-news-deduplicator-for-n8n-ai-briefings) and check the current price. I maintain this Actor and earn from paid usage. All four valid articles count toward the charge, including duplicates. Platform costs may apply.

1. Open the Actor’s input in Apify Console and select JSON.
2. Copy the full block below into the input. It contains fictional articles and requires no feed credentials.
3. Start one paid run. Open the resulting dataset and check that the story about three depots stays separate. Inspect the source links before sending the results to a summarizer.

~~~json
{
  "items": [
    {"title":"Sofia opens new electric bus depot","url":"https://example.org/bus?utm_source=news"},
    {"title":"Sofia opens new electric bus depot today","link":"https://example.net/city"},
    {"title":"Another headline for the same article","url_overridden_by_dest":"https://example.org/bus"},
    {"title":"Sofia opens 3 new electric bus depots","url":"https://example.com/three"}
  ],
  "windowHours": 48,
  "similarity": 0.72
}
~~~

For your own briefing, replace the four items with a small batch of headlines and URLs. Check the groups before increasing the batch size. To automate this step, use the [Make.com guide](MAKE.md) or the [live API example](#run-one-live-example).

## Read your first result

In the news sample, a tracking parameter and a different headline obscure a shared article. The group retains its original sources. These fields are enough to build a simple digest.

~~~json
{
  "title": "Sofia opens new electric bus depot",
  "url": "https://example.org/bus",
  "inputCount": 3,
  "uniqueLinks": 2
}
~~~

The fixtures are snapshots, not a local implementation of the Actors. They include selected fields and omit temporary media links. Live rankings, IDs, frame times and source availability can change. Preview settings avoid updating monitoring history where supported. Successful keyword previews can still incur charges.

## Run one live example

1. Check the linked Actor's current price. Use your secret manager to set the environment variable `APIFY_TOKEN`. Never paste a token into source, a URL, a screenshot or a GitHub issue.
2. Pick **one** command below. Each starts a separate run. Both request a $0.02 event charge cap. Platform usage can be additional. A cap may limit output.
3. To adapt a job, edit only its `input` object in a private local copy of samples.json. Keep personal data and exports out of Git. Use a unique project name before enabling history.

~~~bash
python run.py news --live
# JavaScript alternative
node run.mjs news --live
~~~

The [synchronous API](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post) returns dataset rows. Look in [Apify Runs](https://console.apify.com/actors/runs) for reports and media. After a timeout, check the existing run before starting another. For HTTP 401 check the token, for 400 check the input schema, and for empty results check the selected view and budget.

## Automate a private Google Sheet

1. In a private spreadsheet open **Extensions → Apps Script**. Paste [Sheets.gs](Sheets.gs), choose a key in `JOB`, save and reload the spreadsheet.
2. Select **Jaridor → Preview one saved row**. Approve the required Google permissions if prompted. The sample tab receives one local record. Repeating the preview appends another copy.
3. For live imports run `saveToken` from the editor and respond in the spreadsheet. The prompt is visible while typing. The token stays in your user properties. Only use a script you control and do not give others edit access. Run `clearToken` to remove it.
4. Select **Jaridor → Run once on Apify**. Check the separate live tab. Nested values become JSON text. The import appends observations, so repeated results are possible.
5. Optional recurring imports incur usage. In Apps Script open **Triggers → Add Trigger**, select `scheduledRun`, choose a time-driven frequency and save. Delete the trigger to stop. Scheduled runs skip the confirmation prompt. Review Google quotas and Apify spend before scheduling.

## Use Make.com

[Follow the Make.com guide](MAKE.md) to group RSS articles, isolate CRM conflicts or import completed video runs. The guide uses the Apify modules directly. You can use either terminal example independently of Make.

## Feedback

Open an [issue](https://github.com/Jaridor/apify-integration-examples/issues) with the example key, runtime version and a sanitized error. Remove tokens, customer records and private run links.
