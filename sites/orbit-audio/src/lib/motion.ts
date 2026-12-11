import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'expo.out', duration: 1.1 })

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const fine = () => matchMedia('(pointer: fine)').matches
export { gsap, ScrollTrigger }

/** Progresso 0..1 de uma seção alta com filho sticky. */
export function stickyProgress(el: HTMLElement, cb: (p: number) => void) {
  return ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => cb(s.progress), onRefresh: (s) => cb(s.progress) })
}
