import { rng } from './shards.js';
const ONS = [11.7, 12.53, 11.7, 13.36, 11.7, 12.53, 14.2, 11.7, 13.36, 15.03, 14.2, 12.53, 15.03, 14.2, 13.36];
const P = []; const r = rng(31); for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) { const i = row * 3 + col, w = .55 + r() * .1, k = r() < .55; P.push([(col - 1) * .63 + (r() - .5) * .05, row * .45 + (r() - .5) * .03, w, k, 0, (1 - col) * .12 + (r() - .5) * .1, ONS[i] + (r() - .5) * .08]); }
P[7][6] = 11.7; console.log(JSON.stringify([P.map(p => +p[6].toFixed(3)), P.map(p => +p[0].toFixed(2))]));
