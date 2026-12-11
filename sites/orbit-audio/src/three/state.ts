// Estado compartilhado entre as seções (React) e o palco 3D. Mutável de propósito: lido a cada quadro.
import { FINISHES, type Finish } from '../data/product'

export const scene = {
  finish: FINISHES[0] as Finish,
  /** 0..1, ajuste do arco (seção Beyond Comfort) */
  fit: 0,
  /** ângulo da coroa (seção Pure Performance) */
  dial: 0,
  /** giro extra vindo do arraste */
  dragY: 0,
  dragVel: 0,
  dragging: false,
  /** brilho do anel: 0..1 */
  led: 1,
  /** pulso curto no anel (troca de acabamento, toque) */
  pulse: 0,
  /** 1 → 0 na abertura: o fone se monta */
  intro: 1,
  ready: false,
  webgl: true,
}

/** Rótulos presos a peças do 3D: o palco escreve left/top a cada quadro. */
export type LabelPart = 'cap' | 'ring' | 'driver' | 'cushion' | 'dial' | 'band'
export const labels = new Map<HTMLElement, LabelPart>()
