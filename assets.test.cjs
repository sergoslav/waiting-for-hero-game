const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Игра открывается с локальными скриптами, изображениями и шрифтами', () => {
  const sources = ['index.html', 'style.css', 'neighbors.js']
    .map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
  const references = [...sources.matchAll(/(?:\b(?:src|href)\s*=\s*|url\()["']?([^"')\s]+)/g)]
    .map(match => match[1]);
  assert.ok(references.includes('people.webp'));
  assert.ok(references.includes('square.webp'));
  assert.equal(references.filter(file => file.endsWith('.woff2')).length, 2);
  for (const file of references) {
    assert.doesNotMatch(file, /^(?:[a-z]+:|\/|\.\.)/i);
    const stat = fs.statSync(path.join(__dirname, file));
    assert.ok(stat.isFile() && stat.size > 0, file);
  }
});

test('Графика площади и персонажей занимает не больше 1,2 МиБ', () => {
  const files = ['square.webp', 'people.webp'];
  const bytes = files.reduce((total, file) => total + fs.statSync(path.join(__dirname, file)).size, 0);
  assert.ok(bytes <= 1.2 * 1024 * 1024, `Размер графики: ${bytes} байт`);
});
