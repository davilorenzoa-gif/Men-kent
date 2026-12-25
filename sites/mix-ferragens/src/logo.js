// Logo da Mix redesenhado em vetor a partir da foto de perfil (884 px), sem o gorro de Natal. Quadro 680 x 470.
import { txt } from './logo.json';
export const MIX = [
  'M138.5 205H196.5L221.3 269L245.2 205H301V313H264.6V238.5L237.3 313H203.3L175 238.3V313H138.5Z',
  'M330.5 205H372V313H330.5Z',
  'M392 205H441.7L465.5 234.8L489.2 205H537.3L492.3 258.2L541.2 313H491.2L464.5 282L438.7 313H390L437.2 257.8Z'];
export const CX = 330, CY = 283;
export const ANEL = { rx: 291, ry: 153, w: 24 };
export const FRASE = txt;
export const svg = () => `<svg viewBox="24 114 612 338" role="img" aria-label="Mix Ferragens e Madeiras"><ellipse cx="${CX}" cy="${CY}" rx="${ANEL.rx}" ry="${ANEL.ry}" fill="none" stroke="currentColor" stroke-width="${ANEL.w}"/><path fill="currentColor" fill-rule="evenodd" d="${MIX.join('') + FRASE}"/></svg>`;
