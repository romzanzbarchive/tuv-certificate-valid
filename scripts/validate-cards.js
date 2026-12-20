#!/usr/bin/env node
// Validates every cards/<id>.json file and keeps cards/index.json in sync.
// Usage:
//   node scripts/validate-cards.js          -> check only, exit 1 on errors
//   node scripts/validate-cards.js --write  -> also rebuild cards/index.json
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'cards');
const shouldWrite = process.argv.includes('--write');
const STATUSES = ['valid', 'expired', 'suspended', 'revoked', 'pending'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[A-Za-z0-9-]{1,40}$/;

const errors = [];
const warnings = [];
const index = {};
const seenCard = new Set();
const seenCert = new Set();

const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json');

for (const file of files) {
  const id = file.replace(/\.json$/, '');
  let card;
  try {
    card = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: invalid JSON (${e.message})`);
    continue;
  }

  if (!ID_RE.test(id)) errors.push(`${file}: filename has invalid characters`);
  if (String(card.cardId) !== id) errors.push(`${file}: cardId "${card.cardId}" must match the filename`);
  if (!card.certificateId) errors.push(`${file}: certificateId is missing`);
  if (!card.qualification) errors.push(`${file}: qualification is missing`);

  if (seenCard.has(String(card.cardId))) errors.push(`duplicate cardId: ${card.cardId}`);
  if (seenCert.has(card.certificateId)) errors.push(`duplicate certificateId: ${card.certificateId}`);
  seenCard.add(String(card.cardId));
  seenCert.add(card.certificateId);

  if (card.issueDate && !DATE_RE.test(card.issueDate)) errors.push(`${file}: issueDate must be YYYY-MM-DD`);
  if (card.expiryDate && !DATE_RE.test(card.expiryDate)) errors.push(`${file}: expiryDate must be YYYY-MM-DD`);
  if (!card.expiryDate) warnings.push(`${file}: expiryDate is missing, so the card will show as PENDING`);
  if (card.status && !STATUSES.includes(String(card.status).toLowerCase())) {
    errors.push(`${file}: unknown status "${card.status}"`);
  }

  if (card.certificateId) index[card.certificateId] = String(card.cardId);
}

// Compare cards/index.json with the rebuilt index.
const indexPath = path.join(dir, 'index.json');
let current = {};
try {
  current = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
} catch {
  // missing or invalid index is treated as out of date
}
const sortedJson = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));

if (sortedJson(current) !== sortedJson(index)) {
  if (shouldWrite) {
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
    console.log('cards/index.json was rebuilt.');
  } else {
    errors.push('cards/index.json is out of date. Run: node scripts/validate-cards.js --write');
  }
}

warnings.forEach((w) => console.warn('WARN  ' + w));
errors.forEach((e) => console.error('ERROR ' + e));

if (errors.length) {
  console.error(`\n${errors.length} error(s) found.`);
  process.exit(1);
}
console.log(`OK: ${files.length} card file(s) validated.`);
