import { createVale, type Live } from "./vale"

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T
const ZAP = "5511964650141"
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches

/* ── As 4 horas da noite: cada uma é uma paleta da cena ─────────── */
type Pal = Record<string, string | number>
const HORAS: { nome: string; p: Pal }[] = [
    { nome: "Crepúsculo", p: { skyTop: "#3A3F8E", skyHorizon: "#62649A", skyMid: "#4A5290", horizonGlow: "#F6E8E2", crestColor: "#F4F0FF", slopeColor: "#8C84C8", slopeDeep: "#5A5290", hillShadow: "#2A2138", glowColor: "#E8E2FF", petalColor: "#F2EEFF", petalTip: "#B8B0F0", flowerCore: "#E8502A", hotspotX: 65, background: "#000000" } },
    { nome: "Meia-noite", p: { skyTop: "#070A24", skyHorizon: "#22306A", skyMid: "#111A48", horizonGlow: "#9CC4FF", crestColor: "#E2F6FF", slopeColor: "#5A80D8", slopeDeep: "#26346E", hillShadow: "#0C0F24", glowColor: "#A8D0FF", petalColor: "#DCE8FF", petalTip: "#8AA4F4", flowerCore: "#F0A040", hotspotX: 32, background: "#010208" } },
    { nome: "Aurora", p: { skyTop: "#33185A", skyHorizon: "#D98494", skyMid: "#7A3A7E", horizonGlow: "#FFD6B8", crestColor: "#FFE8DE", slopeColor: "#D47EAA", slopeDeep: "#7A3A78", hillShadow: "#261226", glowColor: "#FFC8D8", petalColor: "#FFEAF2", petalTip: "#F2A6C8", flowerCore: "#E8402A", hotspotX: 50, background: "#040004" } },
    { nome: "Manhã", p: { skyTop: "#4F7FC0", skyHorizon: "#F6D6AE", skyMid: "#86A8D6", horizonGlow: "#FFF0CC", crestColor: "#FFF4DE", slopeColor: "#DCA46E", slopeDeep: "#9A6440", hillShadow: "#30241A", glowColor: "#FFE6BC", petalColor: "#FFFFFF", petalTip: "#EADCC4", flowerCore: "#F0A020", hotspotX: 74, background: "#070402" } },
]
/* ── Recados: pintam as flores e o brilho (por cima da hora) ─────── */
const RECADOS = [
    { id: "amor", nome: "Amor", sub: "rosa e vermelho", cor: "#ff6f8e", p: { petalColor: "#FFD3DE", petalTip: "#FF6F8E", flowerCore: "#B80F2A", crestColor: "#FFD0DA", glowColor: "#FFB0C2", slopeColor: "#E0708E" } },
    { id: "saudade", nome: "Saudade", sub: "lilás e azul", cor: "#a99cff", p: { petalColor: "#E4DEFF", petalTip: "#9C8CFF", flowerCore: "#5A3AC8", crestColor: "#E6E0FF", glowColor: "#C4B8FF", slopeColor: "#8C7CE0" } },
    { id: "parabens", nome: "Parabéns", sub: "amarelo e laranja", cor: "#ffc24a", p: { petalColor: "#FFF2C8", petalTip: "#FFC24A", flowerCore: "#E8601A", crestColor: "#FFF0C8", glowColor: "#FFDB8A", slopeColor: "#E8A850" } },
    { id: "desculpa", nome: "Desculpa", sub: "branco e verde", cor: "#bff0d8", p: { petalColor: "#FFFFFF", petalTip: "#BFF0D8", flowerCore: "#E8B030", crestColor: "#F0FFF6", glowColor: "#D6FFEA", slopeColor: "#88C8A8" } },
]

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")
function mixPal(a: Pal, b: Pal, t: number): Pal {
    const o: Pal = {}
    for (const k in a) {
        const x = a[k], y = b[k] ?? x
        if (typeof x === "number") o[k] = x + ((y as number) - x) * t
        else { const A = hex(x), B = hex(y as string); o[k] = toHex(A.map((v, i) => v + (B[i] - v) * t)) }
    }
    return o
}
const ease = (t: number) => t * t * (3 - 2 * t)

const live: Live = {
    speed: 50, scale: 100, density: innerWidth < 700 ? 42 : 60, sparkle: 50,
    background: "#000000", skyTop: "#3A3F8E", skyHorizon: "#62649A",
    advanced: innerWidth < 700 ? { midCount: 70, grassCount: 180, bokehCount: 60 } : {},
    camY: 0, camX: 0, pitch: 0, paused: false,
}

const vale = createVale($("#cena"), live)
if (!vale.ok) document.documentElement.classList.add("sem-gl")

// grão de filme (igual ao original: um ladrilho de ruído em overlay)
{
    const c = document.createElement("canvas")
    c.width = c.height = 128
    const g = c.getContext("2d")!
    const im = g.createImageData(128, 128)
    for (let i = 0; i < 128 * 128; i++) { const v = Math.random() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255 }
    g.putImageData(im, 0, 0)
    $("#grao").style.background = `url(${c.toDataURL()}) repeat`
}

/* ── Rolagem → hora da noite ──────────────────────────────────── */
const caps = Array.from(document.querySelectorAll<HTMLElement>("[data-hora]"))
let recado = -1, recAmt = 0, recAlvo = 0
let alvoH = 0, h = 0
function lerRolagem() {
    // hora contínua: 0 no topo do 1º capítulo, 3 no último
    const mid = innerHeight * 0.5
    let v = 0
    for (let i = 0; i < caps.length; i++) {
        const r = caps[i].getBoundingClientRect()
        if (r.top <= mid) v = i + Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)))
    }
    alvoH = Math.min(caps.length - 1, Math.max(0, v - 0.5))
}
addEventListener("scroll", lerRolagem, { passive: true })
addEventListener("resize", lerRolagem)
lerRolagem()

const nomeHora = $("#hora-nome"), nHora = $("#hora-n")
let ultimoNome = ""
function tick() {
    requestAnimationFrame(tick)
    h += (alvoH - h) * (reduz ? 1 : 0.06)
    recAmt += (recAlvo - recAmt) * 0.07
    const i = Math.min(HORAS.length - 2, Math.floor(h))
    let pal = mixPal(HORAS[i].p, HORAS[i + 1].p, ease(h - i))
    if (recado >= 0) pal = mixPal(pal, { ...pal, ...RECADOS[recado].p }, recAmt)
    live.skyTop = pal.skyTop as string
    live.skyHorizon = pal.skyHorizon as string
    live.background = pal.background as string
    const { skyTop, skyHorizon, background, ...adv } = pal
    live.advanced = { ...live.advanced, ...(adv as any) }
    // a câmera desce devagar pro meio do campo ao longo da noite
    live.camY = -0.32 * h
    live.pitch = -0.012 * h
    live.sparkle = 50 + 18 * Math.sin(Math.min(1, h / 1.2) * Math.PI) // meia-noite brilha mais
    const nome = HORAS[Math.round(h)].nome
    if (nome !== ultimoNome) { ultimoNome = nome; nomeHora.textContent = nome; nHora.textContent = `${Math.round(h) + 1} de 4` }
}
tick()

/* ── Recado e pedido ─────────────────────────────────────────── */
const rec1 = $("#recados"), rec2 = $("#rec2")
rec2.style.gridTemplateColumns = "repeat(2,minmax(0,1fr))"
const botoes: HTMLButtonElement[][] = [[], []]
RECADOS.forEach((r, i) => {
    const a = document.createElement("button")
    a.type = "button"; a.className = "recado"; a.setAttribute("aria-pressed", "false")
    a.innerHTML = `<i style="background:${r.cor};color:${r.cor}"></i><div><b>${r.nome}</b><span>${r.sub}</span></div>`
    const b = document.createElement("button")
    b.type = "button"; b.setAttribute("aria-pressed", "false"); b.textContent = r.nome
    a.addEventListener("click", () => escolhe(i))
    b.addEventListener("click", () => escolhe(i))
    rec1.appendChild(a); rec2.appendChild(b)
    botoes[0].push(a); botoes[1].push(b)
})
function escolhe(i: number) {
    recado = i
    recAmt = Math.min(recAmt, 0.2)
    recAlvo = 1
    botoes.forEach((l) => l.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i))))
    resumo()
}
let tam = 1
const tams = Array.from(document.querySelectorAll<HTMLButtonElement>("#tam button"))
tams.forEach((b, i) => b.addEventListener("click", () => {
    tam = i
    tams.forEach((x, j) => x.setAttribute("aria-pressed", String(j === i)))
    resumo()
}))
const cartao = $<HTMLTextAreaElement>("#cartao"), pedir = $<HTMLAnchorElement>("#pedir"), res = $("#resumo")
cartao.addEventListener("input", resumo)
function resumo() {
    const t = tams[tam].textContent
    const r = recado >= 0 ? RECADOS[recado] : null
    res.textContent = r ? `Buquê ${t}, cores de ${r.nome.toLowerCase()} (${r.sub}).` : `Buquê ${t}. Falta escolher o recado.`
    const msg = `Oi! Quero um buquê da Margarida:\nTamanho: ${t}\nRecado: ${r ? r.nome : "a combinar"}\nCartão: ${cartao.value.trim() || "sem cartão"}\n(teste do conceito Margarida)`
    pedir.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`
}
resumo()

// pausa a cena quando a aba some
document.addEventListener("visibilitychange", () => { live.paused = document.hidden })
