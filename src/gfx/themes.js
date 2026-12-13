// Pelin tyylit: värit ja tunnelma. Yksi tyyli valitaan tiedostossa src/style.js.
// Värit ovat heksakoodeja ('#rrggbb'). Valojen värit ovat muodossa [punainen, vihreä, sininen], 0–255.

export const THEMES = {
  luola: { nimi: 'Luola', laji: 'cave',
    floor: '#3a3448', specks: ['#322d3f', '#443d54', '#2c2837'], seam: '#2b2736', decoCol: '#242030',
    wallTop: '#625b76', wallHi: '#8179a0', wallFace: '#4a4460', wallLo: '#3a3550', mortar: '#262231', accent: '#5a536e',
    water: '#11394a', waterHi: '#3b93a6', shore: '#0a222d',
    ambient: [5, 6, 20], torch: [255, 150, 60], glow: [120, 255, 190], crystal: [90, 230, 255], mote: [255, 220, 170] },
  metsa: { nimi: 'Metsä', laji: 'forest',
    floor: '#2d5637', specks: ['#284c36', '#356540', '#234434'], seam: null, decoCol: '#58a050',
    wallTop: '#5f6f5c', wallHi: '#84967c', wallFace: '#47564a', wallLo: '#38453c', mortar: '#252e29', accent: '#5aa64f',
    water: '#1c4a3c', waterHi: '#6cc08a', shore: '#12302a',
    ambient: [8, 12, 34], torch: [255, 196, 100], glow: [190, 255, 120], crystal: [255, 240, 130], mote: [200, 255, 120] },
  asema: { nimi: 'Asema', laji: 'station',
    floor: '#283040', specks: ['#232a39', '#2f384b'], seam: '#1a202d', decoCol: '#48536a',
    wallTop: '#4d5870', wallHi: '#7483a0', wallFace: '#39445a', wallLo: '#2b3446', mortar: '#1a202c', accent: '#35e0ff',
    water: '#000000', waterHi: '#1f1d1d', shore: '#000000',
    ambient: [3, 6, 18], torch: [110, 215, 255], glow: [255, 90, 200], crystal: [255, 120, 220], mote: [140, 220, 255] },
};

// Sama (x, y, s) antaa aina saman luvun väliltä 0–1. Näyttää satunnaiselta, mutta ei ole:
// siksi jokainen ruutu näyttää samalta joka kerta, kun peli käynnistyy.
export function hash(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
