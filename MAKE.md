# Connect Apify to Make.com

Choose a recipe below. You need Make and Apify accounts for live scenarios, plus Google Sheets for the spreadsheet step. Start with scheduling off. Check account limits and Actor pricing before clicking **Run once**. The terminal examples' spending parameter does not carry over to Make.

## 1. Group duplicate news before sending it to a spreadsheet

**Goal** — turn four articles into two review rows, keeping the source links.

1. Create a blank scenario. Add **Apify → Run an Actor** and create a private Apify connection in Make. Keep tokens out of input JSON, notes and exported blueprints.
2. Select [RSS Feed Deduplicator](https://apify.com/jaridor/rss-news-deduplicator-for-n8n-ai-briefings) or map its ID `dRfva75VLU4hdc7NY`. Choose **Run synchronously** for this small example.
3. In **Input JSON**, paste only the object produced by `python run.py news --input`. Alternatively copy the value of `news.input` from [samples.json](samples.json). Leave default build and memory settings.
4. Add **Apify → Get Dataset Items**. Map the first module’s **defaultDatasetId** to **Dataset ID**. Choose JSON, with a limit of 10. Run once and inspect the output bundles. If you receive a single array, use **Tools → Iterator** on that array. Skip the iterator if each story already has its own bundle.
5. Create a Google Sheet with headers `storyId`, `title`, `url`, `inputCount`, `uniqueLinks`. Add **Google Sheets → Add a Row** and map those fields from each story. Use RAW input for untrusted text. Keep the sources array in Apify for detailed review.
6. Verify two stories with input counts of 3 and 1. Before scheduling, replace the sample with your feed input. To avoid duplicates on repeated imports, use a lookup by storyId and insert only unseen IDs, or use a keyed data store. A plain append repeats rows.

## 2. Route CRM conflicts to a human reviewer

Reuse the first two modules with [Dataset Merge](https://apify.com/jaridor/dataset-merge-deduplicate-change-tracker) and `merge.input`. Place a filter before the Sheets step. Pass a row when status equals `duplicate_review` **or** the length of `protectedConflicts` is greater than zero. Treat missing arrays as empty. Map the first key, status, source, rowNumber and the JSON representation of proposed to a separate review tab.

Expect three duplicate rows and one protected conflict. The missing record is a review signal. Do not delete contacts on this basis.

## 3. Capture completed runs without starting them again

For longer work such as [video frame selection](https://apify.com/jaridor/video-frame-extractor-ai-vision-optimizer), use **Apify → Watch Actor Runs** as a trigger in a separate scenario. Select the Actor, filter for SUCCEEDED, then map defaultDatasetId to **Get Dataset Items**. Store the run ID with the frame metadata. Use the run's key-value store for binary downloads. This route consumes existing results and needs no additional Run an Actor step.

Make documents a 120-second synchronous wait. If a request times out, inspect Apify Runs before retrying. For large datasets, paginate by offset and limit until the final short page. Check Make operation usage before increasing the batch size.

[Make module reference](https://apps.make.com/apify) · [Back to all examples](README.md)
