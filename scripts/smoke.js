// End-to-end check of each Neon service wired into the app.
// Start the app first, then run: npm run smoke
const { createRealtimeClient } = require('@neon/realtime/client');

const base = (process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
let failures = 0;

function pass(name, detail) {
  console.log(`PASS ${name}: ${detail}`);
}

function fail(name, detail) {
  failures += 1;
  console.log(`FAIL ${name}: ${detail}`);
}

async function json(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: response.status, body };
}

async function checkPostgres() {
  const health = await json(`${base}/api/db/health`);
  if (health.status !== 200) {
    fail('postgres', `GET /api/db/health returned ${health.status}: ${JSON.stringify(health.body)}`);
    return;
  }
  pass('postgres', `SELECT now() returned ${health.body.now}`);
}

async function checkAiGateway() {
  const res = await json(`${base}/api/ai/ping`);
  if (res.status === 200) {
    pass('ai-gateway', `model ${res.body.model} replied: ${JSON.stringify(res.body.text)}`);
  } else {
    fail(
      'ai-gateway',
      `GET /api/ai/ping returned ${res.status}: ${JSON.stringify(res.body)}`,
    );
  }
}

async function checkFunctions() {
  const res = await json(`${base}/api/functions/hello`);
  if (res.status === 200 && res.body.status === 200) {
    pass('functions', `called ${res.body.url} -> "${res.body.body}"`);
  } else {
    fail('functions', `GET /api/functions/hello returned ${JSON.stringify(res)}`);
  }
}

async function checkRealtime() {
  const url = process.env.NEON_REALTIME_URL;
  if (!url) {
    fail('realtime', 'NEON_REALTIME_URL is not set');
    return;
  }
  const res = await json(`${base}/api/realtime/health-checks/sealed`);
  if (res.status !== 200) {
    fail('realtime', `GET /api/realtime/health-checks/sealed returned ${res.status}: ${JSON.stringify(res.body)}`);
    return;
  }
  const sealed = res.body;
  const client = createRealtimeClient({ url, logLevel: 'error' });
  const subscription = client.subscribe(sealed);
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timed out waiting for live status')), 15000);
      const off = subscription.onStateChange((state) => {
        if (state.status === 'live') {
          clearTimeout(timer);
          off();
          resolve();
        } else if (state.status === 'error') {
          clearTimeout(timer);
          reject(new Error(`subscription error: ${state.error.message}`));
        }
      });
    });
    const initialRows = subscription.getSnapshot().data?.length ?? 0;

    const inserted = await json(`${base}/api/db/health-checks`, { method: 'POST' });
    if (inserted.status !== 201) {
      throw new Error(`POST /api/db/health-checks returned ${inserted.status}: ${JSON.stringify(inserted.body)}`);
    }

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timed out waiting for the inserted row')), 15000);
      const off = subscription.onChange((snapshot) => {
        if (snapshot.data?.some((row) => row.id === inserted.body.id)) {
          clearTimeout(timer);
          off();
          resolve();
        }
      });
    });
    pass(
      'realtime',
      `live query started with ${initialRows} rows and pushed new row id ${inserted.body.id} (txid ${inserted.body.txid})`,
    );
  } finally {
    subscription.unsubscribe();
    client.close();
  }
}

async function main() {
  for (const check of [checkPostgres, checkAiGateway, checkRealtime, checkFunctions]) {
    try {
      await check();
    } catch (error) {
      const name = check.name.replace(/^check/, '').toLowerCase();
      fail(name, error instanceof Error ? error.message : String(error));
    }
  }
  console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
