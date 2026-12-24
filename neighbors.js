'use strict';

const neighbors = [
  {name:'Кузнец Прохор', quest:'Принеси три полена. Одно в печь, два под ноги. От камня холодно.'},
  {name:'Торговка Дуня', quest:'Доставь мандарины за ворота. Получатель — снеговик с ведром.'},
  {name:'Стражник Глеб', quest:'Смени меня на посту на пять минут. Я только за чаем.'}
];
const townsfolk = [...document.querySelectorAll('.neighbor')];
const chat = document.querySelector('#chat');
let speaker = null;

function placeChat() {
  if (!speaker) return;
  const rect = speaker.getBoundingClientRect();
  const center = rect.left + rect.width/2;
  chat.style.setProperty('--center',center+'px');
  const narrow = innerWidth <= innerHeight;
  const bottom = narrow ? Math.min(rect.top + 12,innerHeight*0.43) : rect.top + 6;
  chat.style.setProperty('--top',bottom+'px');
  chat.style.setProperty('--tail',(center-chat.getBoundingClientRect().left-8)+'px');
}
window.addEventListener('resize',placeChat);

function clearChat() {
  speaker?.classList.remove('talking');
  speaker = null;
  chat.hidden = true;
}

function say(who,text) {
  clearChat();
  speaker = townsfolk[who];
  speaker.classList.add('talking');
  const label = document.createElement('strong');
  label.textContent = neighbors[who].name;
  chat.replaceChildren(label,text);
  chat.hidden = false;
  placeChat();
}

const atlas = new Image();
atlas.src = 'people.webp';
const cast = [document.querySelector('#sprite'), ...townsfolk.map(b => b.querySelector('canvas'))]
  .map(canvas => canvas.getContext('2d'));

// Source rectangles share a baseline per row. Anchor each pose between the boots.
const rows = [
  {top:2, height:305, centers:[171,462,773,1087]},
  {top:309, height:317, centers:[104,414,735,1039]},
  {top:630, height:304, centers:[160,465,779,1083]},
  {top:935, height:314, centers:[172,474,786,1099]}
];

// A canvas keeps its last frame. Only static poses can be reused.
const lastPose = [];
function drawPerson(row,pose,lean=0,breathing=false) {
  const moving = lean !== 0 || breathing;
  if (!moving && lastPose[row] === pose) return;
  lastPose[row] = moving ? null : pose;
  const c = cast[row];
  const {top,height,centers} = rows[row];
  const start = [0,306,618,932][pose];
  const width = [306,312,314,322][pose];
  c.clearRect(0,0,320,320);
  c.fillStyle = '#21184b66';
  c.beginPath();
  c.ellipse(160,308,105,11,0,0,Math.PI*2);
  c.fill();
  const anchor = row === 1 ? 122 : 160;
  c.save();
  c.translate(anchor,312);
  c.rotate(lean);
  c.drawImage(atlas,start,top,width,height,start-centers[pose],-height,width,height);
  c.restore();
}

function drawCast(t) {
  if (!atlas.naturalWidth) return;
  const elapsed = t-gestureStart;
  const shift = gesture==='feet' && elapsed<2400 ? Math.sin(elapsed*Math.PI/1200)*0.035 : 0;
  const hat = gesture==='hat' && elapsed<1600;
  const pose = action===2 ? 2 : action===1 ? 1 : hat ? 3 : 0;
  const breath = (t%4700)/1500;
  const breathing = breath<1 && action!==0;
  drawPerson(0,pose,shift,breathing);
  if (breathing) {
    const c = cast[0];
    c.fillStyle = 'rgba(255,255,255,'+0.48*Math.sin(Math.PI*breath)+')';
    for (let i=0;i<3;i++) {
      c.beginPath();
      c.arc(190+70*breath+i*9,80-36*breath-i*5,4+8*breath,0,2*Math.PI);
      c.fill();
    }
  }
  const hammer = [0,1,2,2,3,0,0,0][Math.floor(t/210)%8];
  drawPerson(1,alarm ? 2 : hammer);
  drawPerson(2,alarm ? 2 : [0,1,2,3,2,1][Math.floor(t/1450)%6]);
  drawPerson(3,alarm ? 3 : speaker===townsfolk[2] ? 2 : [0,1,2,1][Math.floor(t/2500)%4]);
}
