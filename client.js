/**
 * LAB01 - Pure Node.js HTTP(S) Client (no axios/fetch libraries)
 * - Supports GET and POST
 * - Works with HTTP and HTTPS
 * - Includes required test cases
 */
// Import module cần thiết
const http = require('http');
const https = require('https');
const { URL } = require('url');
const fs = require('fs');

// client” — có thể gửi request GET/POST đến bất kỳ server nào.
class HTTPClient {
  async request(method, urlString, { headers = {}, body = null, timeout = 15000 } = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(urlString);
      const lib = url.protocol === 'https:' ? https : http;
      const options = {
        method,
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        headers: { ...headers },
      };

      let payload = body;
      if (payload && typeof payload === 'object' && !(payload instanceof Buffer)) {
        payload = JSON.stringify(payload);
        options.headers['Content-Type'] = 'application/json';
      }
      if (payload) {
        options.headers['Content-Length'] = Buffer.byteLength(payload);
      }

      const start = Date.now();
      const req = lib.request(options, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const elapsedMs = Date.now() - start;
          const raw = Buffer.concat(chunks).toString('utf8');
          let parsed = null;
          try { parsed = JSON.parse(raw); } catch {}
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed ?? raw,
            elapsedMs
          });
        });
      });

      req.setTimeout(timeout, () => {
        req.destroy(new Error('Request timeout'));
      });

      req.on('error', (err) => reject(err));

      if (payload) req.write(payload);
      req.end();
    });
  }

  get(url, opts = {}) { return this.request('GET', url, opts); }
  post(url, opts = {}) { return this.request('POST', url, opts); }
}

// ---- Required tests ----
async function runTests() {
  const client = new HTTPClient();
  const results = [];

  console.log('\n[1] GET local server /api/info');
  try {
    const r1 = await client.get('http://localhost:3000/api/info');
    console.log('Status:', r1.statusCode, '| Time:', r1.elapsedMs + 'ms');
    console.log('Body:', r1.body);
    results.push({ name: 'GET local /api/info', ok: true, ...r1 });
  } catch (e) {
    console.error('Failed:', e.message);
    results.push({ name: 'GET local /api/info', ok: false, error: e.message });
  }

  console.log('\n[2] GET external (GitHub API: nodejs/node)');
  try {
    const r2 = await client.get('https://api.github.com/repos/nodejs/node', {
      headers: {
        'User-Agent': 'lab01-http-client',
        'Accept': 'application/vnd.github+json'
      }
    });
    console.log('Status:', r2.statusCode, '| Time:', r2.elapsedMs + 'ms');
    console.log('Repo name:', r2.body.name, '| Stars:', r2.body.stargazers_count);
    results.push({ name: 'GET GitHub API', ok: true, ...r2 });
  } catch (e) {
    console.error('Failed:', e.message);
    results.push({ name: 'GET GitHub API', ok: false, error: e.message });
  }

  console.log('\n[3] POST to JSONPlaceholder');
  try {
    const r3 = await client.post('https://jsonplaceholder.typicode.com/posts', {
      headers: { 'User-Agent': 'lab01-http-client' },
      body: { title: 'lab01', body: 'hello from nhom18', userId: 1 }
    });
    console.log('Status:', r3.statusCode, '| Time:', r3.elapsedMs + 'ms');
    console.log('Created ID:', r3.body && r3.body.id);
    results.push({ name: 'POST JSONPlaceholder', ok: true, ...r3 });
  } catch (e) {
    console.error('Failed:', e.message);
    results.push({ name: 'POST JSONPlaceholder', ok: false, error: e.message });
  }

  // Save a short log
  try {
    fs.writeFileSync('./docs/client-test-log.json', JSON.stringify({ when: new Date().toISOString(), results }, null, 2));
    console.log('\nSaved log -> docs/client-test-log.json');
  } catch {}
}

if (require.main === module) {
  runTests().catch(err => {
    console.error('Unexpected error:', err);
    process.exit(1);
  });
}

module.exports = HTTPClient;
