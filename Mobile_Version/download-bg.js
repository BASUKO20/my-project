const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://picsum.photos/800/1200?random=library';
const destPath = path.join(__dirname, 'assets', 'library-bg.jpg');

const file = fs.createWriteStream(destPath);

https.get(url, (response) => {
  if (response.statusCode === 302 || response.statusCode === 301) {
    // Handle redirect
    const redirectUrl = response.headers.location;
    https.get(redirectUrl, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log('Downloaded library-bg.jpg');
      });
    }).on('error', (err) => {
      fs.unlink(destPath, () => {});
      console.error('Redirect download failed:', err.message);
      process.exit(1);
    });
  } else {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log('Downloaded library-bg.jpg');
    });
  }
}).on('error', (err) => {
  console.error('Download failed:', err.message);
  process.exit(1);
});