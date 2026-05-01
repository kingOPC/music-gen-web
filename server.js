const http = require('http');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3002;
const OUTPUT_DIR = path.join(__dirname, 'output');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Status endpoint
  if (req.method === 'GET' && req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  // Generate endpoint
  if (req.method === 'POST' && req.url === '/api/generate') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { prompt, type, genre, instrument, tempo, mood, vocal, lyrics } = JSON.parse(body);

        if (!prompt) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Prompt is required' }));
          return;
        }

        // Build mmx command
        const timestamp = Date.now();
        const outputFile = path.join(OUTPUT_DIR, `music_${timestamp}.mp3`);

        let mmxCmd = `mmx music generate --prompt "${prompt.replace(/"/g, '\\"')}" --out "${outputFile}" --quiet`;

        if (type === 'instrumental') {
          mmxCmd += ` --instrumental`;
        } else {
          // Song mode - add lyrics
          if (lyrics) {
            mmxCmd += ` --lyrics "${lyrics.replace(/"/g, '\\"')}"`;
          } else {
            // Auto-generate lyrics
            mmxCmd += ` --lyrics-optimizer`;
          }
        }

        if (genre) mmxCmd += ` --genre ${genre}`;
        if (instrument) mmxCmd += ` --instruments ${instrument}`;
        if (tempo) mmxCmd += ` --tempo ${tempo}`;
        if (mood) mmxCmd += ` --mood ${mood}`;
        if (vocal && type === 'song') mmxCmd += ` --vocals ${vocal}`;

        console.log('Executing:', mmxCmd);

        exec(mmxCmd, { maxBuffer: 500 * 1024 * 1024 }, (error, stdout, stderr) => {
          if (error) {
            console.error('Error:', error.message);
            console.error('Stderr:', stderr);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: stderr || error.message }));
            return;
          }

          // Verify file was created
          if (fs.existsSync(outputFile)) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              success: true,
              audioUrl: `http://localhost:3002/audio/music_${timestamp}.mp3`
            }));
          } else {
            console.error('File not found:', outputFile);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Music file was not generated' }));
          }
        });
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // Serve index.html at root
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    const indexPath = path.join(__dirname, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(indexPath).pipe(res);
    return;
  }

  // Serve audio files
  if (req.method === 'GET' && req.url.startsWith('/audio/')) {
    const filename = req.url.slice(7);
    const filepath = path.join(OUTPUT_DIR, filename);

    if (fs.existsSync(filepath)) {
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': fs.statSync(filepath).size
      });
      fs.createReadStream(filepath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File not found' }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:3002`);
  console.log(`Open http://localhost:3002 in your browser`);
});
