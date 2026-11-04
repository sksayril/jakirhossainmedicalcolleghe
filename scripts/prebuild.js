const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const full = path.join(dir, file);
      const stat = fs.statSync(full);
      if (stat && stat.isDirectory()) {
        results.push(full);
        results = results.concat(walk(full));
      }
    });
  } catch (e) {}
  return results;
}

const appDirs = walk('./src/app');
const bases = [
  './.next/server/app',
  './.next/types/app',
  './.next/static/chunks/app',
];

for (const base of bases) {
  for (const ad of appDirs) {
    const rel = path.relative('./src/app', ad);
    const target = path.join(base, rel);
    try {
      fs.mkdirSync(target, { recursive: true });
      fs.mkdirSync(path.join(base, rel + '.segments', path.basename(rel)), { recursive: true });
    } catch (e) {}
  }
}
console.log('Pre-created directory structure.');

