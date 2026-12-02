// Aduelas de carvalho desenhadas em código, em 4 pontos de tosta.
// Mesma madeira nas 4 (mesma semente), só a queima muda: assim o "antes e depois" é honesto.

function hash(x: number, y: number) {
    let h = (x * 374761393 + y * 668265263) | 0
    h = ((h ^ (h >>> 13)) * 1274126177) | 0
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
function noise(x: number, y: number) {
    const xi = Math.floor(x), yi = Math.floor(y)
    const xf = x - xi, yf = y - yi
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
function fbm(x: number, y: number, o = 4) {
    let s = 0, a = 0.5
    for (let i = 0; i < o; i++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5 }
    return s
}
// distância à borda da célula de Voronoi (pras rachaduras de "couro de jacaré")
function cracks(x: number, y: number) {
    const xi = Math.floor(x), yi = Math.floor(y)
    let d1 = 9, d2 = 9
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const px = xi + i + hash(xi + i, yi + j) * 0.9, py = yi + j + hash(yi + j + 17, xi + i + 31) * 0.9
        const d = Math.hypot(px - x, py - y)
        if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d
    }
    return d2 - d1
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const ss = (e0: number, e1: number, x: number) => { const t = sat((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t) }

// cor base da madeira (escura nos veios) e cor da tosta, por nível 0..3
const RAMP = [
    { lo: [150, 112, 74], hi: [214, 176, 126] },   // cru
    { lo: [112, 70, 36], hi: [190, 132, 72] },     // leve
    { lo: [62, 34, 16], hi: [140, 82, 38] },       // média
    { lo: [14, 9, 7], hi: [52, 30, 18] },          // forte
]

export function stave(level: number, W: number, H: number): HTMLCanvasElement {
    const c = document.createElement("canvas")
    c.width = W; c.height = H
    const g = c.getContext("2d")!
    const img = g.createImageData(W, H)
    const p = img.data
    const planks = 4
    const ph = H / planks
    const col = RAMP[level]
    const s = 1000 / W
    for (let y = 0; y < H; y++) {
        const k = Math.floor(y / ph)
        const ly = (y - k * ph) / ph
        for (let x = 0; x < W; x++) {
            const X = x * s, Y = y * s
            // veios correndo na horizontal, ondulados
            const warp = fbm(X * 0.004 + k * 7, Y * 0.02 + k * 3) * 5
            const ring = (Y * 0.09 + k * 13 + warp * 3.2) % 1
            const grain = Math.pow(Math.abs(Math.sin(ring * Math.PI)), 0.35)
            const fine = fbm(X * 0.05, Y * 0.6 + k * 50, 3)
            // raios medulares do carvalho (manchinhas claras compridas)
            const fleck = ss(0.72, 0.8, fbm(X * 0.012 + 40, Y * 0.12 + k * 9, 3)) * (level < 2 ? 0.35 : 0.12)
            let t = sat(grain * 0.75 + fine * 0.35 - 0.12) + fleck
            let r = mix(col.lo[0], col.hi[0], t), gg = mix(col.lo[1], col.hi[1], t), b = mix(col.lo[2], col.hi[2], t)
            // manchas de queima irregulares
            if (level > 0) {
                const burn = fbm(X * 0.006 + 90, Y * 0.006 + 20, 4)
                const dark = ss(0.35, 0.75, burn) * (0.12 + level * 0.12)
                r *= 1 - dark; gg *= 1 - dark * 1.1; b *= 1 - dark * 1.2
            }
            if (level === 2) {
                // bolhas de açúcar caramelizado: brilho quente onde a madeira empolou
                const blister = ss(0.62, 0.7, fbm(X * 0.03 + 3, Y * 0.03 + 8, 3))
                r += blister * 38; gg += blister * 18
            }
            if (level === 3) {
                const cr = cracks(X * 0.028 + k * 3.1, Y * 0.05)
                const line = 1 - ss(0.0, 0.09, cr)
                // brilho seco do carvão
                const sheen = ss(0.5, 0.9, fbm(X * 0.02, Y * 0.02 + 70, 3)) * 26
                r += sheen; gg += sheen * 0.85; b += sheen * 0.8
                // brasa ainda viva no fundo de algumas rachaduras
                const live = ss(0.58, 0.7, fbm(X * 0.008 + 300, Y * 0.008, 3)) * line
                r = mix(r * (1 - line * 0.7), 255, live * 0.85)
                gg = mix(gg * (1 - line * 0.7), 92, live * 0.8)
                b = mix(b * (1 - line * 0.7), 18, live * 0.8)
            }
            // junta entre as aduelas + leve curvatura (sombra nas bordas)
            const edge = Math.min(ly, 1 - ly)
            const shade = 0.55 + 0.45 * ss(0.0, 0.16, edge)
            const joint = edge < 0.012 ? 0.25 : 1
            const i = (y * W + x) * 4
            p[i] = r * shade * joint; p[i + 1] = gg * shade * joint; p[i + 2] = b * shade * joint; p[i + 3] = 255
        }
    }
    g.putImageData(img, 0, 0)
    return c
}
