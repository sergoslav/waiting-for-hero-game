const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Игра открывается с локальными скриптами, изображениями и шрифтами', () => {
  const sources = ['index.html', 'style.css', 'neighbors.js']
    .map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
  const references = [...sources.matchAll(/(?:\b(?:src|href)\s*=\s*|url\()["']?([^"')\s]+)/g)]
    .map(match => match[1]);
  assert.ok(references.includes('people.png'));
  assert.ok(references.includes('square.png'));
  assert.equal(references.filter(file => file.endsWith('.woff2')).length, 2);
  for (const file of references) {
    assert.doesNotMatch(file, /^(?:[a-z]+:|\/|\.\.)/i);
    const stat = fs.statSync(path.join(__dirname, file));
    assert.ok(stat.isFile() && stat.size > 0, file);
  }
});
