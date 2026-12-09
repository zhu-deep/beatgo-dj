/* 本地静态服务器：解决 file:// 下 fetch 读不到 fx 采样的问题
 * 零依赖，只用 Node 内置模块。自动选空闲端口，启动后自动打开浏览器。 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = __dirname;
const PORT_START = 8123;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.flac': 'audio/flac',
  '.aac': 'audio/aac',
  '.txt': 'text/plain; charset=utf-8'
};

function createServer() {
  return http.createServer((req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(req.url.split('?')[0]);
    } catch (e) {
      res.writeHead(400); res.end('Bad Request'); return;
    }
    if (urlPath === '/') urlPath = '/index.html';

    // 防目录穿越
    const filePath = path.join(ROOT, path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, ''));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME[ext] || 'application/octet-stream';
      const total = stat.size;
      const range = req.headers.range;

      // 支持 Range 请求（音频拖动进度需要）
      if (range) {
        const m = /bytes=(\d*)-(\d*)/.exec(range);
        if (m) {
          let start = m[1] ? parseInt(m[1], 10) : 0;
          let end = m[2] ? parseInt(m[2], 10) : total - 1;
          if (isNaN(start) || start < 0) start = 0;
          if (isNaN(end) || end >= total) end = total - 1;
          if (start > end) { res.writeHead(416); res.end(); return; }
          res.writeHead(206, {
            'Content-Type': mime,
            'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1
          });
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }
      }

      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': total,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache'
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
}

/* 打开浏览器：优先用 Edge 并带上「设备枚举解锁」参数。
   原因：Edge 在普通模式下只返回 1 个 audiooutput，
   拿不到完整的输出设备列表（无法选蓝牙外放 + 耳机监听）。
   --unsafely-treat-insecure-origin-as-secure 把本机地址当作安全上下文，放开枚举。 */
function openBrowser(url) {
  const edgePaths = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  const fs = require('fs');
  const os = require('os');
  const pathMod = require('path');
  const found = edgePaths.find(function (p) { try { return fs.existsSync(p); } catch (e) { return false; } });

  if (found) {
    // 独立用户目录，避免与日常 Edge 冲突
    const profileDir = pathMod.join(os.tmpdir(), 'beatgo-edge-profile');
    const args = [
      '--user-data-dir="' + profileDir + '"',
      '--no-first-run',
      '--no-default-browser-check',
      '--autoplay-policy=no-user-gesture-required',
      '"' + url + '"'
    ].join(' ');
    console.log('  用 Edge（已解锁设备列表）打开...');
    exec('"' + found + '" ' + args, function (err) {
      if (err) exec('start "" "' + url + '"');
    });
    return;
  }
  console.log('  未找到 Edge，用默认浏览器打开。');
  console.log('  提示：默认浏览器可能只显示 1 个输出设备。');
  exec('start "" "' + url + '"');
}

function tryListen(port, attempt) {
  const server = createServer();
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < 20) {
      tryListen(port + 1, attempt + 1);
    } else {
      console.error('启动失败:', err.message);
      process.exit(1);
    }
  });
  server.listen(port, '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + port + '/index.html';
    console.log('');
    console.log('  BeatGo DJ 模拟器已启动');
    console.log('  地址: ' + url);
    console.log('');
    console.log('  保持这个窗口开着，关闭窗口即停止服务。');
    console.log('');
    openBrowser(url);
  });
}

tryListen(PORT_START, 0);
