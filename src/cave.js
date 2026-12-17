// Luolageneraattori. Sama siemenluku tuottaa aina täsmälleen saman luolan.
// Menetelmä: 1) täytä ruudukko satunnaisesti seinillä, 2) silota naapurisäännöllä,
// 3) pidä vain suurin yhtenäinen alue, 4) lisää pomon sali oven taakse, 5) sijoita esineet etäisyyksien mukaan.

// Satunnaislukukone: sama siemen antaa aina saman lukujonon (luvut väliltä 0–1).
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Leviäminen ruutu kerrallaan: palauttaa etäisyydet (askelina) lähtöruudusta, -1 = ei pääse.
function flood(g, c0, r0, blocks) {
  const H = g.length, W = g[0].length, d = g.map(row => row.map(() => -1)), q = [[c0, r0]];
  d[r0][c0] = 0;
  for (let i = 0; i < q.length; i++) {
    const [c, r] = q[i];
    for (const [dc, dr] of N4) { const nc = c + dc, nr = r + dr;
      if (nr < 0 || nr >= H || nc < 0 || nc >= W || d[nr][nc] >= 0 || blocks(g[nr][nc])) continue;
      d[nr][nc] = d[r][c] + 1; q.push([nc, nr]); }
  }
  return d;
}

function build(seed, W, H, fill, rounds, water) {
  const R = rng(seed), g = [], CW = W - 13, mid = Math.floor(H / 2);
  for (let r = 0; r < H; r++) { g.push([]); for (let c = 0; c < W; c++) g[r].push((r < 1 || r > H - 2 || c < 1 || c >= CW) ? 1 : (R() < fill ? 1 : 0)); }
  // Silotus: ruudusta tulee seinä, jos sen 8 naapurista yli 4 on seinää, ja lattia, jos alle 4.
  for (let k = 0; k < rounds; k++) {
    const old = g.map(row => row.slice());
    for (let r = 1; r < H - 1; r++) for (let c = 1; c < CW; c++) {
      let n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && old[r + dr][c + dc] === 1) n++;
      if (n > 4) g[r][c] = 1; else if (n < 4) g[r][c] = 0;
    }
  }
  // Suurin yhtenäinen lattia-alue jää, muut täytetään.
  const seen = g.map(row => row.map(() => 0)); let best = null, id = 0;
  for (let r = 1; r < H - 1; r++) for (let c = 1; c < CW; c++) {
    if (g[r][c] !== 0 || seen[r][c]) continue;
    id++; const cells = [[c, r]]; seen[r][c] = id;
    for (let i = 0; i < cells.length; i++) for (const [dc, dr] of N4) { const nc = cells[i][0] + dc, nr = cells[i][1] + dr;
      if (g[nr][nc] === 0 && !seen[nr][nc]) { seen[nr][nc] = id; cells.push([nc, nr]); } }
    if (!best || cells.length > best.cells.length) best = { id, cells };
  }
  if (!best || best.cells.length < 220) return null;
  for (let r = 1; r < H - 1; r++) for (let c = 1; c < CW; c++) if (g[r][c] === 0 && seen[r][c] !== best.id) g[r][c] = 1;
  // Pomon sali oikeassa reunassa, ovi (4) sen vasemmassa seinässä, käytävä ovelta luolaan.
  const arena = { c0: W - 11, r0: mid - 3, c1: W - 3, r1: mid + 3 };
  for (let r = arena.r0; r <= arena.r1; r++) for (let c = arena.c0; c <= arena.c1; c++) g[r][c] = 0;
  const door = { col: arena.c0 - 1, row: mid }; g[door.row][door.col] = 4;
  let cc = door.col - 1, hit = false;
  while (cc >= 2) { if (g[mid][cc] === 0 && seen[mid][cc] === best.id) { hit = true; break; } g[mid][cc] = 0; cc--; }
  if (!hit) return null;
  const front = { col: door.col - 1, row: mid };
  // Suuaukko (3) luolan vasemmassa laidassa, pelaaja aloittaa sen vierestä.
  let gate = best.cells[0];
  for (const p of best.cells) if (p[0] < gate[0] || (p[0] === gate[0] && Math.abs(p[1] - mid) < Math.abs(gate[1] - mid))) gate = p;
  let start = null; for (const [dc, dr] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) if (g[gate[1] + dr][gate[0] + dc] === 0) { start = { col: gate[0] + dc, row: gate[1] + dr }; break; }
  if (!start) return null;
  g[gate[1]][gate[0]] = 3;
  const blocks = t => t === 1 || t === 4;
  const dS = flood(g, start.col, start.row, blocks), dD = flood(g, front.col, front.row, blocks);
  if (dS[front.row][front.col] < 20) return null;                      // ovi liian lähellä alkua: tylsä luola
  const floor = best.cells.filter(([c, r]) => g[r][c] === 0 && dS[r][c] >= 0);
  // Vesilammikot: satunnaiskävely muutaman ruudun kokoisina läiskinä.
  const pools = Math.round(water * floor.length / 10);
  for (let i = 0; i < pools; i++) { let [c, r] = floor[Math.floor(R() * floor.length)];
    for (let k = 0; k < 14; k++) { if (g[r][c] === 0 && dS[r][c] > 4 && !(c === front.col && r === front.row) && c < CW) g[r][c] = 2;
      const [dc, dr] = N4[Math.floor(R() * 4)]; if (g[r + dr][c + dc] !== 1 && g[r + dr][c + dc] !== 4 && g[r + dr][c + dc] !== 3) { c += dc; r += dr; } } }
  const dry = floor.filter(([c, r]) => g[r][c] === 0 && !(c === start.col && r === start.row));
  // Avain paikkaan, joka on kaukana sekä alusta että ovesta.
  let key = dry[0], kb = -1; for (const p of dry) { const v = Math.min(dS[p[1]][p[0]], dD[p[1]][p[0]]); if (v > kb) { kb = v; key = p; } }
  // Valitsee listasta n paikkaa, jotka ovat vähintään gap ruudun päässä toisistaan.
  const pick = (list, n, gap, ok = () => true) => { const out = [], pool = list.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    for (const p of pool) { if (out.length >= n) break; if (ok(p) && out.every(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) >= gap)) out.push(p); }
    return out; };
  const far = m => p => dS[p[1]][p[0]] >= m && !(p[0] === key[0] && p[1] === key[1]);
  const crystals = pick(dry, 12, 5, far(4)), spawns = pick(dry, 6, 6, far(10)), glows = pick(dry, 9, 6, far(2));
  const faces = []; for (let r = 1; r < H - 1; r++) for (let c = 1; c < CW; c++) if (g[r][c] === 1 && (g[r + 1][c] === 0 || g[r + 1][c] === 2)) faces.push([c, r]);
  const torches = pick(faces, 10, 6);
  torches.push([door.col, door.row - 1], [arena.c0 + 2, arena.r0 - 1], [arena.c1 - 2, arena.r0 - 1]);
  return { map: g, start, gate: { col: gate[0], row: gate[1] }, door, front, key: { col: key[0], row: key[1] }, crystals, spawns, torches, glows, arena,
    boss: { col: Math.floor((arena.c0 + arena.c1) / 2) + 1, row: mid } };
}

// opts: { cols, rows, tiheys (0.35–0.55), kierrokset (1–8), vesi (0–0.2) }
export function generateCave(seed, opts = {}) {
  const W = Math.max(40, opts.cols ?? 40), H = Math.max(24, opts.rows ?? 30);
  const fill = clamp(Number(opts.tiheys ?? 0.45) || 0.45, 0.35, 0.55), rounds = clamp(Math.round(Number(opts.kierrokset ?? 4)) || 4, 1, 8), water = clamp(Number(opts.vesi ?? 0.06) || 0, 0, 0.2);
  const base = Math.imul((Math.round(Number(seed)) || 0) + 1, 7919);
  // Jos arvottu luola on kelvoton (liian pieni tai ovi liian lähellä), kokeillaan seuraavaa. Tämäkin on aina sama samalla siemenellä.
  for (let i = 0; i < 60; i++) { const d = build(base + i * 104729, W, H, fill, rounds, water) || build(base + i * 104729 + 17, W, H, 0.44, 4, water); if (d) return d; }
  throw new Error('Luolaa ei saatu tehtyä näillä asetuksilla');
}
