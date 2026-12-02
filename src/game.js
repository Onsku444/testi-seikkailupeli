// Pelin pääohjelma. Selain ajaa tämän, kun index.html avataan.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Pelaajan tila: sijainti, koko, nopeus ja väri.
const player = { x: 304, y: 224, size: 32, speed: 10, color: '#00ffd5' };

// Mitkä näppäimet ovat juuri nyt pohjassa.
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.key] = true; });
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

// Päivitä pelin tila yhden ruudunpäivityksen verran.
function update() {
  if (keys['ArrowLeft']) player.x -= player.speed;
  if (keys['ArrowRight']) player.x += player.speed;
  if (keys['ArrowUp']) player.y -= player.speed;
  if (keys['ArrowDown']) player.y += player.speed;
  if (keys['s']) player.y += player.speed;
  if (keys['w']) player.y -= player.speed;
  if (keys['d']) player.x += player.speed;
  if (keys['a']) player.x -= player.speed;
}

// Piirrä kaikki ruudulle.
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.size, player.size);
}

// Pelisilmukka: päivitä, piirrä ja pyydä selainta kutsumaan uudestaan.
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
