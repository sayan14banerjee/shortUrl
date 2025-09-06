require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const urlParser = require('url');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// In-memory storage for URLs
const urlDatabase = {};
let urlCount = 1;

app.post('/api/shorturl', function(req, res) {
  const originalUrl = req.body.url;
  // Validate URL format
  try {
    const parsedUrl = urlParser.parse(originalUrl);
    if (!/^https?:\/\//.test(originalUrl)) {
      return res.json({ error: 'invalid url' });
    }
    // DNS lookup to check if domain exists
    dns.lookup(parsedUrl.hostname, (err) => {
      if (err) {
        return res.json({ error: 'invalid url' });
      } else {
        // Store and respond
        const shortUrl = urlCount++;
        urlDatabase[shortUrl] = originalUrl;
        res.json({ original_url: originalUrl, short_url: shortUrl });
      }
    });
  } catch (e) {
    res.json({ error: 'invalid url' });
  }
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const shortUrl = req.params.short_url;
  const originalUrl = urlDatabase[shortUrl];
  if (originalUrl) {
    res.redirect(originalUrl);
  } else {
    res.json({ error: 'invalid url' });
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
