const fs = require('fs');

function patch(filePath, search, replacement) {
  let content = fs.readFileSync(filePath, 'utf8');
  const isCrlf = content.includes('\r\n');
  const normSearch = isCrlf ? search.replace(/\r?\n/g, '\r\n') : search.replace(/\r\n/g, '\n');
  const normRepl = isCrlf ? replacement.replace(/\r?\n/g, '\r\n') : replacement.replace(/\r\n/g, '\n');

  if (!content.includes(normSearch)) {
    console.error(`Target not found in ${filePath}`);
    process.exit(1);
  }
  content = content.replace(normSearch, normRepl);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Successfully patched ${filePath}`);
}

module.exports = { patch };
