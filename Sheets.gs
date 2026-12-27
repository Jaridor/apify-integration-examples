// Paste into a spreadsheet-bound Apps Script project. Each preview uses one saved row.
const EXAMPLES = {
  "merge": {
    "actor": "jaridor~dataset-merge-deduplicate-change-tracker",
    "input": {
      "previous": [
        {
          "profile": "@studio_a",
          "Registered": true,
          "city": "Sofia"
        },
        {
          "profile": "studio_b"
        },
        {
          "profile": "studio_d"
        }
      ],
      "current": [
        {
          "profile": "https://instagram.com/studio_a/",
          "Registered": false,
          "city": "Plovdiv"
        },
        {
          "profile": "studio_c"
        },
        {
          "profile": "studio_d"
        },
        {
          "profile": "@Studio_D"
        }
      ],
      "keys": [
        "profile"
      ],
      "preserve": [
        "Contacted by",
        "1st DM",
        "2nd DM",
        "Registered",
        "do_not_contact"
      ],
      "mode": "instagram",
      "view": "review",
      "previousFormat": "auto",
      "currentFormat": "auto"
    },
    "expected": [
      {
        "status": "changed",
        "key": [
          "studio_a"
        ],
        "changed": [
          "city"
        ],
        "protectedConflicts": [
          "Registered"
        ],
        "ignoredBlanks": [],
        "before": {
          "profile": "@studio_a",
          "Registered": true,
          "city": "Sofia"
        },
        "incoming": {
          "profile": "https://instagram.com/studio_a/",
          "Registered": false,
          "city": "Plovdiv"
        },
        "proposed": {
          "profile": "@studio_a",
          "Registered": true,
          "city": "Plovdiv"
        }
      }
    ]
  },
  "news": {
    "actor": "jaridor~rss-news-deduplicator-for-n8n-ai-briefings",
    "input": {
      "items": [
        {
          "title": "Sofia opens new electric bus depot",
          "url": "https://example.org/bus?utm_source=news"
        },
        {
          "title": "Sofia opens new electric bus depot today",
          "link": "https://example.net/city"
        },
        {
          "title": "Another headline for the same article",
          "url_overridden_by_dest": "https://example.org/bus"
        },
        {
          "title": "Sofia opens 3 new electric bus depots",
          "url": "https://example.com/three"
        }
      ],
      "windowHours": 48,
      "similarity": 0.72
    },
    "expected": [
      {
        "storyId": "1f60a3e135de7f7cdc21e55e",
        "title": "Sofia opens new electric bus depot",
        "url": "https://example.org/bus",
        "publishedUnix": null,
        "inputCount": 3,
        "uniqueLinks": 2,
        "sources": [
          {
            "title": "Sofia opens new electric bus depot",
            "url": "https://example.org/bus",
            "domain": "example.org",
            "publishedUnix": null,
            "match": "first",
            "similarity": 1
          },
          {
            "title": "Sofia opens new electric bus depot today",
            "url": "https://example.net/city",
            "domain": "example.net",
            "publishedUnix": null,
            "match": "headline",
            "similarity": 0.857
          }
        ],
        "linksTruncated": false
      }
    ]
  },
  "video": {
    "actor": "jaridor~video-frame-extractor-ai-vision-optimizer",
    "input": {
      "videoUrl": "https://developer.mozilla.org/shared-assets/videos/flower.mp4",
      "mode": "smart",
      "maxFrames": 12,
      "intervalSeconds": 5,
      "minDifference": 10,
      "maxSide": 1280
    },
    "expected": [
      {
        "file": "frame-001.jpg",
        "seconds": 0,
        "frameIndex": 0,
        "sharpness": 10.509,
        "width": 960,
        "height": 540
      }
    ]
  },
  "keywords": {
    "actor": "jaridor~autocomplete-keyword-monitor",
    "input": {
      "project": "jaridor-demo",
      "seeds": "crm for\nbest crm for",
      "country": "us",
      "language": "en",
      "minMovement": 1,
      "branches": 2,
      "maxQueries": 50,
      "preview": true
    },
    "expected": [
      {
        "seed": "best crm for",
        "country": "us",
        "language": "en",
        "suggestion": "best crm for small business",
        "event": "baseline",
        "rank": 1,
        "lastSeenRank": null,
        "positionsUp": null,
        "tags": "comparison",
        "watchMatch": "",
        "priority": "normal",
        "rootSeed": "best crm for",
        "parentQuery": "",
        "method": "original",
        "depth": 0,
        "seedCount": 1
      }
    ]
  },
  "citations": {
    "actor": "jaridor~ai-citation-change-monitor",
    "input": {
      "project": "jaridor-demo",
      "demo": true,
      "preview": true
    },
    "expected": [
      {
        "priority": "high",
        "event": "baseline",
        "query": "Which CRM works for a small sales team?",
        "page": "https://rival.example/pricing",
        "ownership": "competitor",
        "domain": "rival.example",
        "domainReads": 3,
        "competitorGap": true,
        "readsCiting": 2,
        "previousReads": null,
        "action": "Compare this competitor source with your coverage",
        "brandMentions": 1,
        "ownedCitations": 0,
        "brand": "Acme",
        "engine": "sample",
        "route": "web",
        "model": "sample",
        "country": "US",
        "language_code": "en"
      }
    ]
  }
};

// Change this key before installing a time trigger.
const JOB = 'news';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Jaridor')
    .addItem('Preview one saved row', 'previewSample')
    .addItem('Run once on Apify (may cost money)', 'runLive')
    .addToUi();
}

function previewSample() {
  appendRows_(EXAMPLES[JOB].expected, 'Sample');
}

function runLive() {
  const ui = SpreadsheetApp.getUi();
  if (ui.alert('Start one billable run for ' + JOB + '?', ui.ButtonSet.YES_NO)
      === ui.Button.YES) scheduledRun();
}

// Install an optional time trigger for this function only after checking costs.
function scheduledRun() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const token = PropertiesService.getUserProperties().getProperty('APIFY_TOKEN');
    if (!token) throw new Error('Save APIFY_TOKEN with saveToken first.');
    const job = EXAMPLES[JOB];
    const url = 'https://api.apify.com/v2/acts/' + job.actor +
      '/run-sync-get-dataset-items?maxTotalChargeUsd=0.02';
    const response = UrlFetchApp.fetch(url, {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(job.input),
      headers: {Authorization: 'Bearer ' + token}, followRedirects: false, muteHttpExceptions: true
    });
    if (response.getResponseCode() !== 200) {
      throw new Error('HTTP ' + response.getResponseCode() + '. Check Apify Runs before retrying.');
    }
    appendRows_(JSON.parse(response.getContentText()), 'Live');
  } finally {
    lock.releaseLock();
  }
}

function saveToken() {
  const ui = SpreadsheetApp.getUi();
  const reply = ui.prompt('Private spreadsheet only. Paste your Apify token here.', ui.ButtonSet.OK_CANCEL);
  if (reply.getSelectedButton() === ui.Button.OK && reply.getResponseText().trim()) {
    PropertiesService.getUserProperties().setProperty('APIFY_TOKEN', reply.getResponseText().trim());
  }
}

function clearToken() {
  PropertiesService.getUserProperties().deleteProperty('APIFY_TOKEN');
}

function safeCell_(value) {
  const text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : value;
  return typeof text === 'string' && /^\s*[=+@-]/.test(text) ? "'" + text : text;
}

function appendRows_(rows, label) {
  if (!Array.isArray(rows)) throw new Error('Expected a dataset array.');
  if (!rows.length) return;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const name = 'Jaridor ' + label + ' ' + JOB;
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  const old = sheet.getLastRow() ? sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0] : ['_importedAt'];
  const keys = [...new Set([...old, ...rows.flatMap(row => Object.keys(row))])];
  if (keys.length > sheet.getMaxColumns()) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), keys.length - sheet.getMaxColumns());
  }
  sheet.getRange(1,1,1,keys.length).setValues([keys.map(safeCell_)]);
  const now = new Date().toISOString();
  const cells = rows.map(row => keys.map(k => k === '_importedAt' ? now : safeCell_(row[k])));
  sheet.getRange(sheet.getLastRow()+1,1,cells.length,keys.length).setValues(cells);
}
