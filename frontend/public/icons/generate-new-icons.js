const sharp = require('sharp');
const https = require('https');
const fs = require('fs');
const path = require('path');

const logoUrl = 'https://customer-assets.emergentagent.com/job_caribzone-stream/artifacts/1x0w18wu_ChatGPT%20Image%20Jan%204%2C%202026%2C%2004_13_36%20PM.png';

// Download the logo first
const downloadLogo = () => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(path.join(__dirname, 'logo-source.png'));
    https.get(logoUrl, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', reject);
  });
};

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
  console.log('Downloading logo...');
  await downloadLogo();
  
  const logoPath = path.join(__dirname, 'logo-source.png');
  
  for (const size of sizes) {
    // Regular icon with padding
    await sharp(logoPath)
      .resize(size, size, { fit: 'contain', background: '#020617' })
      .png()
      .toFile(path.join(__dirname, `icon-${size}.png`));
    console.log(`Generated icon-${size}.png`);
  }
  
  // Maskable icon (512x512 with safe zone padding)
  await sharp(logoPath)
    .resize(400, 400, { fit: 'contain', background: '#020617' })
    .extend({
      top: 56,
      bottom: 56,
      left: 56,
      right: 56,
      background: '#020617'
    })
    .png()
    .toFile(path.join(__dirname, 'maskable-512.png'));
  console.log('Generated maskable-512.png');
  
  console.log('Done!');
}

generateIcons().catch(console.error);
