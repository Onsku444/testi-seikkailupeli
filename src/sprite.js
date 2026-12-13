// Kyborgi 2.0. Hahmo kootaan koodilla pienistä suorakulmioista, kuvatiedostoa ei tarvita.
// Värit voi vaihtaa tästä. Varjostukset lasketaan näistä automaattisesti.
export const HERO = {
  kypara: '#ffd23f',   // keltainen kypärä, kyborgin tunnusmerkki
  huivi: '#8a8f9c',
  silma: '#5ee6ff',    // koneen silmä ja rinnan ydin
  puku: '#e0a82e',
};
export const ANIM_FPS = 8;      // kävelyn nopeus: kuvaa sekunnissa
const SCALE = 2;                // yksi hahmon pikseli on 2 x 2 näytön pikseliä
const W = 22, H = 26;           // hahmon piirtoalue hahmon pikseleinä

// Vaalentaa (f > 1) tai tummentaa (f < 1) heksavärin.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// Lisää tumman ääriviivan: jokainen läpinäkyvä pikseli, jonka vieressä on väriä, maalataan tummaksi.
function outline(cv) {
  const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height), o = new Uint8ClampedArray(d.data);
  const a = (x, y) => (x < 0 || y < 0 || x >= cv.width || y >= cv.height) ? 0 : d.data[(y * cv.width + x) * 4 + 3];
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    if (a(x, y) === 0 && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) {
      const i = (y * cv.width + x) * 4; o[i] = 10; o[i + 1] = 11; o[i + 2] = 24; o[i + 3] = 255;
    }
  }
  g.putImageData(new ImageData(o, cv.width, cv.height), 0, 0);
  return cv;
}

// Piirtää yhden kuvan. dir = suunta, f = 0–3 kävelyn vaihe, f = 4 hengitys paikallaan.
function frame(dir, f) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const C = { y1: HERO.kypara, y2: shade(HERO.kypara, 0.82), y3: shade(HERO.kypara, 1.25), steel: '#9aa7bd', steelD: '#5f6b82', steelH: '#d5deee',
    suit: HERO.puku, suitH: shade(HERO.puku, 1.55), skin: '#f0b990', boot: '#15172b', eye: HERO.silma, red: HERO.huivi, redD: shade(HERO.huivi, 0.7), dark: '#11131f' };
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const step = f % 4, bob = (f === 4 || step === 1 || step === 3) ? 1 : 0;
  const l1 = f === 4 ? 0 : step === 1 ? -1 : step === 3 ? 1 : 0, l2 = -l1;   // jalkojen vaihe
  const hx = 6, hy = 3 + bob, bx = 7, by = 13 + bob, sc = f === 4 ? 1 : step % 2;
  if (dir === 'down' || dir === 'up') {
    if (dir === 'up') { P(9, by - 1, 4, 2, C.red); P(10, by + 1, 2, 4 + sc, C.red); P(10 + sc, by + 5, 2, 2, C.redD); }
    P(bx + 1, 19 + Math.min(0, l1), 3, 4 - Math.min(0, l1) - (l1 > 0 ? 1 : 0), C.suit); P(bx + 1, 22 - (l1 > 0 ? 1 : 0), 3, 2, C.boot);
    P(bx + 5, 19 + Math.min(0, l2), 3, 4 - Math.min(0, l2) - (l2 > 0 ? 1 : 0), C.suit); P(bx + 5, 22 - (l2 > 0 ? 1 : 0), 3, 2, C.boot);
    P(bx, by, 9, 6, C.suit); P(bx, by, 9, 1, C.suitH); P(bx, by + 5, 9, 1, C.dark);
    const ax1 = dir === 'down' ? bx - 2 : bx + 9, ax2 = dir === 'down' ? bx + 9 : bx - 2;      // ihmisen käsi ja koneen käsi
    P(ax1, by + 1 + l2, 2, 4, C.suitH); P(ax1, by + 5 + l2, 2, 1, C.skin);
    P(ax2, by + 1 + l1, 2, 4, C.steel); P(ax2, by + 2 + l1, 2, 1, C.eye); P(ax2, by + 5 + l1, 2, 1, C.steelD);
    if (dir === 'down') { P(bx + 3, by + 2, 3, 2, C.eye); P(bx + 4, by + 2, 1, 1, '#ffffff'); P(bx - 1, by - 1, 11, 2, C.red); P(bx + 8, by + 1, 2, 2 + sc, C.redD); }
    P(hx, hy, 11, 10, C.y1); P(hx + 1, hy - 1, 9, 1, C.y1); P(hx + 1, hy, 4, 1, C.y3); P(hx, hy + 9, 11, 1, C.y2); P(hx + 10, hy + 1, 1, 8, C.y2);
    if (dir === 'down') {
      P(hx + 6, hy - 1, 4, 11, C.steel); P(hx + 10, hy, 1, 9, C.steelD); P(hx + 6, hy - 1, 4, 1, C.steelH); P(hx + 6, hy + 9, 4, 1, C.steelD); P(hx + 5, hy, 1, 10, C.y2);
      P(hx + 1, hy + 4, 9, 4, C.dark);
      P(hx + 2, hy + 5, 2, 2, '#ffffff'); P(hx + 3, hy + 5, 1, 2, C.dark);                     // ihmisen silmä
      P(hx + 6, hy + 5, 3, 2, C.eye); P(hx + 7, hy + 5, 1, 1, '#ffffff');                      // koneen silmä
      P(hx + 9, hy - 4, 1, 3, C.steelD); P(hx + 9, hy - 5, 1, 1, C.red);                       // antenni
    } else {
      P(hx, hy, 5, 10, C.steel); P(hx + 1, hy - 1, 4, 1, C.steelH); P(hx, hy + 9, 5, 1, C.steelD); P(hx + 5, hy, 1, 10, C.y2);
      P(hx + 1, hy + 3, 3, 1, C.steelD); P(hx + 1, hy + 6, 3, 1, C.steelD); P(hx + 1, hy - 4, 1, 3, C.steelD); P(hx + 1, hy - 5, 1, 1, C.red);
    }
  } else {
    const Q = (x, y, w, h, c) => P(dir === 'right' ? x : W - x - w, y, w, h, c);               // vasen on oikean peilikuva
    Q(4 - sc, by - 1, 4, 2, C.red); Q(2 - sc, by + sc, 3, 2, C.red); Q(1 - sc, by + 1 + sc, 2, 2, C.redD);
    Q(9 + l1 * 2, 19, 3, 3, C.suit); Q(9 + l1 * 2, 22 - (l1 < 0 ? 1 : 0), 4, 2, C.boot);
    Q(9 + l2 * 2, 19, 3, 3, C.suitH); Q(9 + l2 * 2, 22 - (l2 < 0 ? 1 : 0), 4, 2, C.boot);
    Q(8, by, 6, 6, C.suit); Q(8, by, 6, 1, C.suitH); Q(8, by + 5, 6, 1, C.dark); Q(12, by + 2, 2, 2, C.eye); Q(7, by - 1, 8, 2, C.red);
    Q(10 + l2, by + 1, 2, 4, dir === 'right' ? C.steel : C.suitH); Q(10 + l2, by + 5, 2, 1, dir === 'right' ? C.steelD : C.skin);
    if (dir === 'right') Q(10 + l2, by + 2, 2, 1, C.eye);
    Q(6, hy, 10, 10, C.y1); Q(7, hy - 1, 8, 1, C.y1); Q(7, hy, 4, 1, C.y3); Q(6, hy + 9, 10, 1, C.y2);
    if (dir === 'right') {                                                                     // oikealta näkyy koneen puoli
      Q(11, hy - 1, 5, 11, C.steel); Q(11, hy - 1, 5, 1, C.steelH); Q(11, hy + 9, 5, 1, C.steelD); Q(10, hy, 1, 10, C.y2);
      Q(11, hy + 4, 5, 4, C.dark); Q(13, hy + 5, 3, 2, C.eye); Q(14, hy + 5, 1, 1, '#ffffff'); Q(12, hy - 4, 1, 3, C.steelD); Q(12, hy - 5, 1, 1, C.red);
    } else {                                                                                   // vasemmalta ihmisen puoli
      Q(6, hy, 3, 10, C.y2); Q(11, hy + 4, 5, 4, C.dark); Q(13, hy + 5, 2, 2, '#ffffff'); Q(14, hy + 5, 1, 2, C.dark);
    }
  }
  return outline(cv);
}

let frames = null;
function build() {
  frames = {};
  for (const d of ['down', 'up', 'left', 'right']) frames[d] = [0, 1, 2, 3, 4].map(f => frame(d, f));
}

const anim = { dir: 'down', t: 0, idle: 0, moving: false, lastX: null, lastY: null };

// Päivitä animaatio sen mukaan, liikkuiko pelaaja tällä kierroksella.
export function updateSprite(dt, player) {
  if (anim.lastX === null) { anim.lastX = player.x; anim.lastY = player.y; }
  const mx = player.x - anim.lastX, my = player.y - anim.lastY;
  anim.lastX = player.x; anim.lastY = player.y;
  anim.moving = mx !== 0 || my !== 0;
  anim.idle += dt;
  if (!anim.moving) { anim.t = 0; return; }
  if (Math.abs(mx) >= Math.abs(my)) anim.dir = mx > 0 ? 'right' : 'left'; else anim.dir = my > 0 ? 'down' : 'up';
  anim.t += dt * ANIM_FPS;
}

export function spriteDir() { return anim.dir; }

// Piirrä sankari. Kuva on törmäyslaatikkoa isompi: jalat ovat laatikon alareunassa ja pää nousee sen yläpuolelle.
export function drawSprite(ctx, player) {
  if (!frames) build();
  const f = anim.moving ? Math.floor(anim.t) % 4 : (Math.floor(anim.idle * 1.5) % 2 ? 4 : 0);
  const cx = player.x + player.size / 2, bottom = player.y + player.size;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(cx, bottom, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(frames[anim.dir][f], Math.round(cx - W * SCALE / 2), Math.round(bottom - H * SCALE + 2), W * SCALE, H * SCALE);
}
