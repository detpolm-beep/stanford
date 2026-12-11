const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'stanford2024';

const ALLOWED_KEYS = new Set([
  'sUsers',
  'sScores',
  'admStaff',
  'admN',
  'admAnn',
  'sCZ',
  'siteTeachers',
  'admApps',
  'sNewsletter',
  'teachersUpdated',
  'siteUpdated'
]);

const HTML_ROUTES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/admin': 'admin.html',
  '/admin.html': 'admin.html',
  '/quiz': 'quiz.html',
  '/quiz.html': 'quiz.html',
  '/eco': 'eco.html',
  '/eco.html': 'eco.html'
};

const STATIC_ASSETS = {
  '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
  '/eco.css': { file: 'eco.css', type: 'text/css; charset=utf-8' },
  '/main.js': { file: 'main.js', type: 'application/javascript; charset=utf-8' },
  '/eco.js': { file: 'eco.js', type: 'application/javascript; charset=utf-8' },
  '/app-sync.js': { file: 'app-sync.js', type: 'application/javascript; charset=utf-8' },
  '/logo.jpg': { file: 'logo.jpg', type: 'image/jpeg' },
  '/favicon.ico': { file: 'logo.jpg', type: 'image/jpeg' }
};

fs.mkdirSync(DATA_DIR, { recursive: true });

let db = { version: 0, data: {} };
try {
  if (fs.existsSync(DB_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') {
      db.version = Number(parsed.version) || 0;
      db.data = parsed.data && typeof parsed.data === 'object' ? parsed.data : {};
    }
  }
} catch (err) {
  console.error('Failed to load DB file, starting fresh:', err.message);
}

let writeQueue = Promise.resolve();
function persistDB() {
  const payload = JSON.stringify(db);
  writeQueue = writeQueue.then(() => {
    const tmp = DB_FILE + '.tmp';
    return fs.promises.writeFile(tmp, payload, 'utf8')
      .then(() => fs.promises.rename(tmp, DB_FILE));
  }).catch((err) => {
    console.error('DB write error:', err.message);
  });
  return writeQueue;
}

function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function safeInlineJSON(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

function serveHTML(res, filename) {
  const filePath = path.join(__dirname, filename);
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    const initScript = '<script>window.__INITIAL_STATE__=' + safeInlineJSON(db) + ';</script>';
    const injected = html.includes('</head>')
      ? html.replace(/<head([^>]*)>/i, '<head$1>\n' + initScript)
      : initScript + html;
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(injected);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    sendJSON(res, 200, { ok: true, version: db.version });
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/state') {
    sendJSON(res, 200, db);
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/state') {
    try {
      const raw = await readBody(req, 10 * 1024 * 1024);
      const body = JSON.parse(raw || '{}');
      let changed = false;

      if (body.remove && ALLOWED_KEYS.has(body.remove)) {
        if (Object.prototype.hasOwnProperty.call(db.data, body.remove)) {
          delete db.data[body.remove];
          changed = true;
        }
      } else if (body.key && ALLOWED_KEYS.has(body.key)) {
        if (body.value === null || body.value === undefined) {
          if (Object.prototype.hasOwnProperty.call(db.data, body.key)) {
            delete db.data[body.key];
            changed = true;
          }
        } else {
          const val = String(body.value);
          if (db.data[body.key] !== val) {
            db.data[body.key] = val;
            changed = true;
          }
        }
      } else if (body.updates && typeof body.updates === 'object') {
        for (const [k, v] of Object.entries(body.updates)) {
          if (!ALLOWED_KEYS.has(k)) continue;
          if (v === null || v === undefined) {
            if (Object.prototype.hasOwnProperty.call(db.data, k)) {
              delete db.data[k];
              changed = true;
            }
          } else {
            const val = String(v);
            if (db.data[k] !== val) {
              db.data[k] = val;
              changed = true;
            }
          }
        }
      } else {
        sendJSON(res, 400, { ok: false, error: 'Invalid key or payload' });
        return;
      }

      if (changed) {
        db.version += 1;
        await persistDB();
      }
      sendJSON(res, 200, { ok: true, version: db.version });
    } catch (err) {
      const code = err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJSON(res, code, { ok: false, error: err.message });
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/admin-login') {
    try {
      const raw = await readBody(req, 16 * 1024);
      const body = JSON.parse(raw || '{}');
      if (body.login === ADMIN_LOGIN && body.password === ADMIN_PASS) {
        sendJSON(res, 200, { ok: true });
      } else {
        sendJSON(res, 401, { ok: false, error: 'Invalid credentials' });
      }
    } catch (err) {
      sendJSON(res, 400, { ok: false, error: 'Bad request' });
    }
    return;
  }

  if (req.method === 'GET' && Object.prototype.hasOwnProperty.call(HTML_ROUTES, urlPath)) {
    serveHTML(res, HTML_ROUTES[urlPath]);
    return;
  }

  if (req.method === 'GET' && Object.prototype.hasOwnProperty.call(STATIC_ASSETS, urlPath)) {
    const asset = STATIC_ASSETS[urlPath];
    const assetPath = path.join(__dirname, asset.file);
    fs.readFile(assetPath, (err, content) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': asset.type,
        'Cache-Control': 'public, max-age=300'
      });
      res.end(content);
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log('Stanford School server running on http://' + HOST + ':' + PORT);
});
