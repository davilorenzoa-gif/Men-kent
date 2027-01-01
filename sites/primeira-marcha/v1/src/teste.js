import { liga } from './motor.js'; import * as T from 'three';
window.T = T; window.pronto = liga({ canvas: document.querySelector('canvas'), celular: false }).then(m => { window.M = m; return true; });
