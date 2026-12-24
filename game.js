'use strict';

const palette = {
  x:'#241937', r:'#d43243', R:'#ff6551', m:'#842340', w:'#fff4da', s:'#afaed5',
  h:'#68334a', b:'#ad5840', p:'#ffbe82', P:'#ffe1a3', y:'#ffcb42',
  g:'#176274', G:'#24aaa0', d:'#283365', l:'#6487ca'
};

function paint(ctx, rows, x, y) {
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      if (row[j] === '.') continue;
      ctx.fillStyle = palette[row[j]];
      ctx.fillRect(x+j, y+i, 1, 1);
    }
  });
}

const gift = ['..yy..yy..','..yryyry..','...yyyy...','RRRRyyRRRR','rrrryyrrrr','.mmmyymmm.','.rRRyyrrr.','.rRRyyrrr.','.rrryyrrr.','.mmmyymmm.'];
const icons = [
  ['.wwwwwwwww.','wwwwwwwwwww','wwwwwwwwwww','wwxwwxwwxww','wwwwwwwwwww','wwwwwwwwwww','.wwwwwwwww.','..www......','..ww.......','..w........'],
  ['.y...y....','...y...RR.','......RRR.','..R..RRRR.','..RRrRRRr.','..rRRRRrr.','...rrrrm..','....mmm...','...wwws...','....ss....'],
  gift
];
const lines = [
  ['Здравствуй, герой! Только ты можешь… Так, дальше что?',
   'Наконец-то ты здесь! Я ждал тебя всего… Нет, это лишнее.',
   'Спаси наш праздник! Награда щедрая. Ну, по местным меркам.',
   'О избранный! Нет, вдруг он сам персонажа не выбирал.',
   'Путник, у меня для тебя… Эй, я ещё не договорил!',
   'Нажми Е, чтобы… Господи, как же это вслух произносится?'],
  ['Эй! Сюда! У меня для тебя задание!', 'А, это ветка.', 'Главное — не махать обеими. А то подумает, что я тону.',
   'Да-да, тебе! За сугробом! Хотя это тоже сугроб.',
   'Глеб говорит, издалека я похож на шлагбаум.',
   'Махать надо левой. Правую берегу для рукопожатия.'],
  ['В награду — пара тёплых носков. Сам вязал.', 'Может, пока надеть? Нет. Вдруг он босиком.', 'Левый на месте. Правый тоже.',
   'Плюс два к теплу. По единичке на ногу.',
   'Привязаны к персонажу. Резинкой.',
   'Если выберет опыт, носки оставлю себе.']
];
const buttons = [...document.querySelectorAll('nav button')];
const output = document.querySelector('output');
const mark = document.querySelector('#mark');
const counters = [0,0,0];
const thoughts = [
  'А когда он выйдет из игры, я тоже смогу пойти домой?',
  'Вот бы кто-нибудь дал мне задание. Сходить за хлебом, например.',
  'Мама думает, я тут мэр. Из-за значка.',
  'У кузнеца хотя бы печка.',
  'Надо было связать две пары.',
  'Кот, наверное, у двери сидит. Мы с ним оба сегодня на посту.',
  'А если он пропустит диалог? Я же весь декабрь учил.',
  'Иногда я машу просто так. Вдруг меня из окна видно.'
];
let thoughtIndex = 0;
let action = -1;
let until = 0;
let nextThought = performance.now() + 16500;
let nextGesture = performance.now() + 4500;
let gesture = null;
let gestureStart = 0;
let adjustHat = true;

function speak(text, end, thinking) {
  until = end;
  output.textContent = text;
  output.classList.toggle('thought', thinking);
  output.hidden = false;
  mark.hidden = true;
}

let nextChat = performance.now() + 5500;
let program = createProgram();
let alarm = false;
let conversation = 0;
let line = 0;

function silence() {
  alarm = false;
  chat.classList.remove('alarm');
  clearChat();
  if (action !== -1) buttons[action].classList.remove('active');
  action = -1;
  until = 0;
  output.hidden = true;
  mark.hidden = false;
}

function interrupt(duration) {
  silence();
  gesture = null;
  line = 0;
  until = performance.now() + duration;
  nextGesture = until + 4500;
  nextThought = until + 16500;
  nextChat = until + 5500;
}

function act(i) {
  interrupt(4300);
  action = i;
  speak(lines[i][counters[i]++ % lines[i].length], until, false);
  buttons[i].classList.add('active');
}

townsfolk.forEach((button,i) => {
  button.onclick = () => {
    interrupt(6200);
    say(i,neighbors[i].quest);
  };
});

function update(t) {
  if (until && t >= until) silence();
  if (action !== -1) return;
  if (t >= nextGesture) {
    gestureStart = t;
    gesture = adjustHat ? 'hat' : 'feet';
    adjustHat = !adjustHat;
    nextGesture = t + 8500 + Math.random()*4500;
  }
  if (until) return;
  if (t >= nextChat) {
    const exchange = program[conversation];
    const [who,text,shout=false] = exchange[line++];
    alarm = shout;
    chat.classList.toggle('alarm',alarm);
    until = t + (alarm ? 4300 : Math.max(2400,1250 + text.length*57));
    if (who === F) speak(text,until,false);
    else say(who,text);
    nextChat = until;
    if (line === exchange.length) {
      line = 0;
      conversation++;
      if (conversation === program.length) {
        program = createProgram();
        conversation = 0;
      }
      nextChat += 5200 + Math.random()*2800;
    }
  } else if (t >= nextThought) {
    speak(thoughts[thoughtIndex], t + 6200, true);
    thoughtIndex = (thoughtIndex + 1) % thoughts.length;
    nextThought = t + 30000 + Math.random()*15000;
  }
}

buttons.forEach((button,i) => {
  const icon = button.querySelector('canvas');
  icon.width = icon.height = 12;
  paint(icon.getContext('2d'),icons[i],1,1);
  button.onclick = () => act(i);
});
window.addEventListener('keydown', e => {
  if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && /^[123]$/.test(e.key)) act(Number(e.key)-1);
});

const snow = document.querySelector('#snow');
const sky = snow.getContext('2d');
function resize() {
  snow.width = innerWidth;
  snow.height = innerHeight;
}
resize();
window.addEventListener('resize',resize);
const flakes = Array.from({length:220},()=>[Math.random(),Math.random(),1+Math.floor(Math.random()*3)]);
// Keep the animation clock in real time, even on high-refresh displays.
let lastFrame = -1;
function frame(t) {
  requestAnimationFrame(frame);
  const tick = Math.round(t * 30 / 1000);
  if (tick === lastFrame) return;
  lastFrame = tick;
  update(t);
  drawCast(t);
  sky.clearRect(0,0,snow.width,snow.height);
  sky.fillStyle = '#fffaffbb';
  for (const [x,y,size] of flakes) {
    sky.fillRect(Math.floor(x*snow.width+14*Math.sin(t/1800+y*40)),Math.floor((y*snow.height+t*size/65)%snow.height),size,size);
  }
}
requestAnimationFrame(frame);
