const fs = require('fs');
const filePath = './node_modules/next/dist/export/worker.js';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('safeMkdirAsync')) {
  const helper = `
async function safeMkdirAsync(dir) {
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      await _promises.default.mkdir(dir, { recursive: true });
      return;
    } catch (e) {
      if ((e.code === 'EPERM' || e.code === 'EBUSY') && attempt < 9) {
        await new Promise(res => setTimeout(res, 80 * (attempt + 1)));
        continue;
      }
      if (e.code === 'EEXIST') return;
      throw e;
    }
  }
}
`;
  content = helper + content;
  content = content.replace(
    'await _promises.default.mkdir((0, _path.dirname)(htmlFilepath), {',
    'await safeMkdirAsync((0, _path.dirname)(htmlFilepath)); if (false) await _promises.default.mkdir((0, _path.dirname)(htmlFilepath), {'
  );
  content = content.replace(
    'mkdir: (dir)=>_promises.default.mkdir(dir, {',
    'mkdir: (dir)=>safeMkdirAsync(dir), _old_mkdir: (dir)=>_promises.default.mkdir(dir, {'
  );
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully patched worker.js');
} else {
  console.log('worker.js already patched');
}

