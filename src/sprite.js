// Sankarin sprite-arkki ja kävelyanimaatio (luukku 9, onsku444:n speksin mukaan).
// Arkki: assets/sankari.png, 2 saraketta x 4 riviä, yksi kuva 32 x 32 px.

const FRAME_SIZE = 32;   // yhden kuvan koko arkissa (px)
const FRAMES = 2;        // kuvia per suunta
const FPS = 6;           // animaation nopeus: kuvaa sekunnissa
const DRAW_SIZE = 32;    // piirtokoko pelissä (sama kuin pelaajan koko)

// Mikä arkin rivi on mikä suunta.
const ROWS = { right: 0, left: 1, up: 2, down: 3 };

// Kuvan lataus. Polku ilman /-alkua, jotta se toimii myös julkisessa osoitteessa.
const image = new Image();
let loaded = false;
image.onload = () => { loaded = true; };
image.src = 'assets/sankari.png';

const anim = {
  dir: 'down',   // suunta viimeisestä liikkeestä
  frame: 0,      // sarake 0 tai 1
  timer: 0,      // sekunteja kulunut nykyisestä kuvasta
  lastX: null,
  lastY: null,
};

// Päivitä animaatio sen mukaan, liikkuiko pelaaja tällä kierroksella.
export function updateSprite(dt, player) {
  if (anim.lastX === null) { anim.lastX = player.x; anim.lastY = player.y; }
  const mx = player.x - anim.lastX;
  const my = player.y - anim.lastY;
  anim.lastX = player.x;
  anim.lastY = player.y;

  if (mx === 0 && my === 0) {
    // Paikallaan: suunnan ensimmäinen kuva.
    anim.frame = 0;
    anim.timer = 0;
    return;
  }

  // Suunta isomman liikkeen mukaan (vinottain vaakasuunta voittaa tasapelin).
  if (Math.abs(mx) >= Math.abs(my)) {
    anim.dir = mx > 0 ? 'right' : 'left';
  } else {
    anim.dir = my > 0 ? 'down' : 'up';
  }

  // Vaihda kuvaa FPS kertaa sekunnissa, dt:n avulla.
  anim.timer += dt;
  if (anim.timer >= 1 / FPS) {
    anim.timer -= 1 / FPS;
    anim.frame = (anim.frame + 1) % FRAMES;
  }
}

// Piirrä sankari pelaajan kohtaan.
export function drawSprite(ctx, player) {
  if (!loaded) return; // kuva ei ole vielä latautunut
  const sx = anim.frame * FRAME_SIZE;
  const sy = ROWS[anim.dir] * FRAME_SIZE;
  ctx.drawImage(image, sx, sy, FRAME_SIZE, FRAME_SIZE,
                player.x, player.y, DRAW_SIZE, DRAW_SIZE);
}
