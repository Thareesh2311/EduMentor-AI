const fs = require('fs');

// pdf-parse 1.1.1 exports the function directly from lib/pdf-parse.js
const pdfParseModule = require('pdf-parse/lib/pdf-parse');
const pdfParse =
  typeof pdfParseModule === 'function'
    ? pdfParseModule
    : typeof pdfParseModule?.default === 'function'
      ? pdfParseModule.default
      : null;

if (!pdfParse) {
  throw new Error('pdf-parse module did not export a callable function');
}

const MAX_CHARS = 15000;
const MAX_CACHE_ENTRIES = 100;
const cache = new Map();

async function extractPdfText(filePath) {
  const stat = await fs.promises.stat(filePath);
  const key = `${filePath}:${stat.mtimeMs}`;
  if (cache.has(key)) return cache.get(key);

  const buffer = await fs.promises.readFile(filePath);
  const data = await pdfParse(buffer);
  const text = (data.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_CHARS);

  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, text);
  return text;
}

module.exports = { extractPdfText, MAX_CHARS };