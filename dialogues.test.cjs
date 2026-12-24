const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('./dialogues.js'), 'utf8');
const {conversations,checks,alarms,createProgram,G,giftExchange,newYearExchange} = vm.runInNewContext(
  source + '\n({conversations,checks,alarms,createProgram,G,giftExchange,newYearExchange})'
);

test('Все разговоры звучат один раз, переклички чередуются через две сцены', () => {
  const program = createProgram();
  assert.equal(program[1],giftExchange);
  assert.equal(program.filter(scene => scene === giftExchange).length,1);
  assert.equal(program[2],newYearExchange);
  assert.equal(program.filter(scene => scene === newYearExchange).length,1);
  program.splice(1,2);
  const ordinary = program.filter(scene => conversations.includes(scene));
  assert.equal(ordinary.length, conversations.length);
  assert.deepEqual(new Set(ordinary), new Set(conversations));
  assert.deepEqual(new Set(program), new Set([...conversations,...checks,...alarms]));
  program.forEach((scene,i) => {
    if (i%6 === 0) assert.ok(checks.includes(scene));
    else if (i%6 === 3) assert.ok(alarms.includes(scene));
    else assert.ok(conversations.includes(scene));
    for (const [who,text,alarm] of scene) {
      assert.ok([0,1,2,3].includes(who));
      assert.ok(text.trim());
      if (alarm) assert.equal(who,G);
    }
  });
});

test('Глеб отвечает на вопрос и сам отменяет каждую тревогу', () => {
  for (const scene of checks) {
    assert.equal(scene[0][1],'Ну чё, идёт?');
    assert.equal(scene[1][0],G);
    assert.equal(scene[1][1],'Нее, не видно.');
  }
  for (const scene of alarms) {
    assert.equal(scene[0][0],G);
    assert.equal(scene[0][2],true);
    assert.equal(scene[1][0],G);
    assert.equal(scene[1][1],'А, не. Показалось…');
  }
});
