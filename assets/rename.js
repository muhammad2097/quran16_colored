// rename_pages.js
const fs = require('fs');
const path = require('path');

const dir = './Quran15'; // change to your folder path
const prefix = 'page_';
const padLength = 4; // number of digits, e.g. 0000, 0001, etc.

const files = fs
  .readdirSync(dir)
  .filter(f => f.startsWith(prefix))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

files.forEach((file, index) => {
  const ext = path.extname(file);
  const newName = `${prefix}${String(index).padStart(padLength, '0')}${ext}`;
  const oldPath = path.join(dir, file);
  const newPath = path.join(dir, newName);
  if (oldPath !== newPath) {
    fs.renameSync(oldPath, newPath);
    console.log(`Renamed: ${file} → ${newName}`);
  }
});

console.log(`✅ Renamed ${files.length} files sequentially.`);
