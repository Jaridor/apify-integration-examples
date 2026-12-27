import { readFile } from 'node:fs/promises';

const samples = JSON.parse(await readFile(new URL('./samples.json', import.meta.url), 'utf8'));
const [name, mode, ...extra] = process.argv.slice(2);
if (!Object.hasOwn(samples, name) || extra.length ||
    ![undefined, '--live', '--input'].includes(mode)) {
  console.error('Usage: node run.mjs <' + Object.keys(samples).join('|') + '> [--input | --live]');
  process.exit(1);
}
const item = samples[name];
let result = mode === '--input' ? item.input : item.expected;
if (mode === '--live') {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    console.error('Set APIFY_TOKEN in your environment to use --live.');
    process.exit(1);
  }
  const url = 'https://api.apify.com/v2/acts/' + item.actor +
    '/run-sync-get-dataset-items?maxTotalChargeUsd=0.02';
  let response;
  try {
    response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(315000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(item.input)
    });
    if (!response.ok) throw new Error();
    result = await response.json();
    if (!Array.isArray(result)) throw new Error();
  } catch {
    console.error(response ? 'HTTP ' + response.status : 'Request failed',
      'Check Apify Runs before retrying.');
    process.exit(1);
  }
}
console.log(JSON.stringify(result, null, 2));
