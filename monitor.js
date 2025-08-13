/**
 * LAB01 - Network monitoring helper
 * - Run multiple requests to measure latency stats
 * - Writes report to docs/network-report.json
 */
const fs = require('fs');
const HTTPClient = require('./client');

function stats(numbers) {
  const n = numbers.length;
  const avg = numbers.reduce((a, b) => a + b, 0) / n;
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const sorted = [...numbers].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(0.50 * (n - 1))];
  const p90 = sorted[Math.floor(0.90 * (n - 1))];
  const p95 = sorted[Math.floor(0.95 * (n - 1))];
  return { count: n, min, p50, avg: Math.round(avg), p90, p95, max };
}

async function benchmark(url, times = 5) {
  const client = new HTTPClient();
  const latencies = [];
  for (let i = 0; i < times; i++) {
    try {
      const res = await client.get(url, { headers: { 'User-Agent': 'lab01-monitor' } });
      latencies.push(res.elapsedMs);
      console.log(`[${i + 1}/${times}]`, res.statusCode, res.elapsedMs + 'ms');
    } catch (e) {
      latencies.push(Number.NaN);
      console.log(`[${i + 1}/${times}] ERROR:`, e.message);
    }
  }
  const ok = latencies.filter(x => Number.isFinite(x));
  return { url, times, latencies, summary: ok.length ? stats(ok) : null };
}

async function main() {
  console.log('== Benchmark ==');
  const targets = [
    'http://localhost:3000/api/info',  // dynamic
    'http://localhost:3000/style.css', // static
    'https://api.github.com'           // external
  ];

  const results = [];
  for (const t of targets) {
    console.log('\n>>', t);
    results.push(await benchmark(t, 7));
  }

  const report = { when: new Date().toISOString(), results };
  fs.writeFileSync('./docs/network-report.json', JSON.stringify(report, null, 2));
  console.log('\nSaved report -> docs/network-report.json');
}

if (require.main === module) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
