const $ = id => document.getElementById(id);   // shortcut for getElementById
const pad = $('pad');
let pet = JSON.parse(localStorage.getItem('pet'));  // null if no pet yet
let current = null, d = '';

// ---------- DRAWING ----------
function toSvgPoint(e) {
  const pt = pad.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(pad.getScreenCTM().inverse());
}

pad.addEventListener('pointerdown', e => {
  const p = toSvgPoint(e);
  d = `M${p.x} ${p.y}`;                                    // "move to" start
  current = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  current.setAttribute('fill', 'none');
  current.setAttribute('stroke', '#8a5cf6');
  current.setAttribute('stroke-width', 8);
  current.setAttribute('stroke-linecap', 'round');
  pad.appendChild(current);
});

pad.addEventListener('pointermove', e => {
  if (!current) return;
  const p = toSvgPoint(e);
  d += ` L${p.x} ${p.y}`;                                  // "line to" next point
  current.setAttribute('d', d);
});

pad.addEventListener('pointerup', () => current = null);
$('undo').onclick = () => pad.lastElementChild?.remove();

// ---------- HATCHING ----------
$('hatch').onclick = () => {
  pet = {
    svg: new XMLSerializer().serializeToString(pad),       // drawing -> text
    food: 80,
    fun: 80,
    last: Date.now()
  };
  save();
  showPet();
};

function save() {
  localStorage.setItem('pet', JSON.stringify(pet));
}

// ---------- THE PET ----------
function showPet() {
  $('drawScreen').hidden = true;
  $('petScreen').hidden = false;
  const blob = new Blob([pet.svg], { type: 'image/svg+xml' });
  $('sprite').src = URL.createObjectURL(blob);             // text -> image
  tick();
}

function tick() {
  const minutes = (Date.now() - pet.last) / 60000;         // time since last update
  pet.food = Math.max(0, pet.food - minutes * 3);
  pet.fun  = Math.max(0, pet.fun  - minutes * 2);
  pet.last = Date.now();
  save();

  $('food').value = pet.food;
  $('fun').value  = pet.fun;
  $('sprite').classList.toggle('sad', Math.min(pet.food, pet.fun) < 30);
  $('mood').textContent = pet.food < 30 ? 'So hungry…' : pet.fun < 30 ? 'Bored…' : 'Happy!';
}

$('feed').onclick = () => { pet.food = Math.min(100, pet.food + 25); tick(); };
$('play').onclick = () => { pet.fun  = Math.min(100, pet.fun  + 25); tick(); };

setInterval(tick, 5000);   // refresh every 5 seconds

// ---------- ON PAGE LOAD ----------
if (pet) showPet();        // a pet already exists, so skip the drawing screen