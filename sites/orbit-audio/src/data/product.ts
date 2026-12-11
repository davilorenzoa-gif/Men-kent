// ORBIT AUDIO é uma marca fictícia (conceito GuDev). Nada aqui é especificação medida.

export type Finish = {
  id: string
  name: string
  note: string
  swatch: string
  metal: string
  cap: string
  shell: string
  leather: string
  sheen: string
  roughness: number
  metalness: number
}

export const FINISHES: Finish[] = [
  { id: 'graphite', name: 'Graphite', note: 'Brushed aluminium, black leather.', swatch: '#4a4f55', metal: '#6b7178', cap: '#7d838a', shell: '#2a2d31', leather: '#141517', sheen: '#5a6470', roughness: 0.34, metalness: 1 },
  { id: 'ice', name: 'Ice', note: 'Pale anodised aluminium, stone leather.', swatch: '#d7dce0', metal: '#c9ced3', cap: '#dfe3e6', shell: '#b9bec3', leather: '#6f6c68', sheen: '#d9d4cc', roughness: 0.3, metalness: 0.85 },
  { id: 'cobalt', name: 'Cobalt', note: 'Deep blue anodising, midnight leather.', swatch: '#24375c', metal: '#34508a', cap: '#3e5c9a', shell: '#121a2b', leather: '#0e1422', sheen: '#3d5a8a', roughness: 0.32, metalness: 0.95 },
]

/** Coloque o caminho de um .glb aqui (ex.: './assets/orbit-one.glb') para trocar o modelo feito em código. */
export const PRODUCT_GLB: string | null = null
