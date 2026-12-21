export const STYLE = 'asema';

// Valaistuksen säädöt. pimeys: 0 = ei pimeyttä, 1 = täysin musta. Säteet ovat pikseleitä.
export const LIGHT = { pimeys: 0.97, pelaaja: 90, soihtu: 80, hehku: 70 };

// Luolan asetukset. siemen: mikä tahansa kokonaisluku. tiheys: 0.35–0.55. kierrokset: 1–8. vesi: 0–0.2.
export const CAVE = { siemen: 42, tiheys: 0.45, kierrokset: 4, vesi: 0.15 };

// Pomo. hyokkaykset: 'ryntays', 'keha', 'apurit'. arvo: true = hyökkäys arvotaan listasta, false = listan järjestyksessä.
// nimiAika: montako sekuntia nimi näkyy, kun pomo herää.
export const BOSS = { nimi: 'CB-240', hp: 15, nopeus: 160, tauko: 4, hyokkaykset: ['ryntays', 'keha', 'apurit'], arvo: true, nimiAika: 2.5 };
