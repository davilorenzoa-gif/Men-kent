// Na prévia de arquivo único os assets vêm embutidos em window.__ORBIT; no Netlify, de ./assets/.
declare global {
  interface Window { __ORBIT?: Record<string, string> }
}
const small = () => matchMedia('(max-width: 767px)').matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

export function asset(name: string) {
  return window.__ORBIT?.[name] ?? `./assets/${name}`
}
/** Vídeo: versão leve (640 px) no celular ou na economia de dados. */
export function video(name: string) {
  const emb = window.__ORBIT
  if (emb) return emb[`${name}-m.mp4`] ?? emb[`${name}.mp4`]
  return `./assets/${name}${small() ? '-m' : ''}.mp4`
}
