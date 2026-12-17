// Pelimaailman runko. Jokainen lisäosa (viholliset, esineet, efektit) ilmoittautuu tänne "järjestelmäksi",
// ja game.js kutsuu vain näitä neljää funktiota. Uusi lisäosa kytketään päälle yhdellä import-rivillä.
export const world = { systems: [], time: 0, hud: {}, won: false };

const handlers = {};
// Tapahtumat: lisäosat kertovat toisilleen, mitä tapahtui (esim. 'hit'), tuntematta toisiaan.
export function on(name, fn) { (handlers[name] ||= []).push(fn); }
export function emit(name, data = {}) { for (const fn of handlers[name] || []) fn(data); }

export function addSystem(s) { world.systems.push(s); world.systems.sort((a, b) => (a.order || 0) - (b.order || 0)); }
export function updateWorld(dt, player) { world.time += dt; for (const s of world.systems) if (s.update) s.update(dt, player); }
// Piirto maailman koordinaateissa: kutsutaan kameran siirron sisällä.
export function drawWorld(ctx, player) { for (const s of world.systems) if (s.draw) s.draw(ctx, player); }
// Lisäosien valot maailman koordinaateissa.
export function worldLights(player) { const out = []; for (const s of world.systems) if (s.lights) out.push(...s.lights(player)); return out; }
// Piirto ruudun koordinaateissa valaistuksen jälkeen: hehkuvat hiukkaset, HUD, ruudut.
export function drawOverlay(ctx, player, camX, camY) { for (const s of world.systems) if (s.overlay) s.overlay(ctx, player, camX, camY); }
