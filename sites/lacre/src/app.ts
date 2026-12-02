import { createSeal, monogram, type Seal } from "./cera"
import { createBurn } from "./brasa"
import { stave } from "./madeira"

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches
const embed = /[?&]embed\b/.test(location.search)
const FONTE = '"Bodoni Moda", Didot, serif'
const ZAP = "5511964650141"

function temWebGL() {
    try {
        const c = document.createElement("canvas")
        return !!(c.getContext("webgl2") || c.getContext("webgl"))
    } catch { return false }
}
const gl = temWebGL()
if (!gl) document.documentElement.classList.add("sem-webgl")

/* ── 1. Lacre do topo ─────────────────────────────────────────── */
async function topo() {
    if (!gl) return
    await document.fonts.load('600 200px "Bodoni Moda"').catch(() => {})
    const s = createSeal($("#selo"), { color: "#7b1a26", logo: monogram("L", FONTE), duration: 2.4, autoplay: !reduz && !embed })
    if (!s) { document.documentElement.classList.add("sem-webgl"); return }
    if (reduz || embed) s.pose(1)
}

/* ── 2. Tosta do barril ───────────────────────────────────────── */
const NIVEIS = [
    ["Carvalho cru", "Madeira seca e tanino verde. Ninguém quer isso no vinho."],
    ["Tosta leve", "Coco, cravo e a fruta aparecendo. Bom pra branco com passagem por barril."],
    ["Tosta média", "Baunilha, caramelo, pão torrado. O ponto da maioria dos tintos que a gente vende."],
    ["Tosta forte", "Café, chocolate amargo e defumado. Pra quem gosta de vinho que encosta na carne."],
    ["Na taça", "Por isso a gente prova antes. Toca de novo pra começar do carvalho cru."],
]
function tosta() {
    const palco = $("#palco")
    const nome = $("#nivel-nome"), texto = $("#nivel-texto"), toque = $("#toque")
    const bts = Array.from(document.querySelectorAll<HTMLButtonElement>("#niveis button"))
    const marca = (i: number) => {
        nome.textContent = NIVEIS[i][0]
        texto.textContent = NIVEIS[i][1]
        bts.forEach((b, j) => b.setAttribute("aria-current", String(j === i)))
    }
    if (!gl) {
        palco.style.background = "center/cover url(IMG:taca)"
        toque.textContent = "Seu navegador não mostra a madeira queimando"
        bts.forEach((b, i) => b.addEventListener("click", () => marca(i)))
        return
    }
    // gera as madeiras quando a seção chega perto (custa ~200 ms)
    let feito = false
    new IntersectionObserver((en) => {
        if (feito || !en[0].isIntersecting) return
        feito = true
        const peq = innerWidth < 700
        const W = peq ? 640 : 1100, H = peq ? 800 : 560
        const fontes: (HTMLCanvasElement | string)[] = [0, 1, 2, 3].map((n) => stave(n, W, H))
        fontes.push("IMG:taca")
        let usou = false
        const b = createBurn(palco, fontes, (i) => {
            marca(i)
            if (i > 0 && !usou) { usou = true; toque.style.opacity = "0" }
        })
        if (!b) return
        // botões: pula direto pro nível (queima a partir do centro até chegar lá)
        bts.forEach((bt, i) => bt.addEventListener("click", () => {
            const alvo = i
            const passo = () => {
                if (b.stage() === alvo) return
                b.ignite(0.5, 0.5)
                setTimeout(passo, 380)
            }
            passo()
        }))
    }, { rootMargin: "400px" }).observe(palco)
}

/* ── 3. Feche sua caixa ───────────────────────────────────────── */
const VINHOS = [
    { nome: "Malbec", origem: "Mendoza, Argentina", pra: "pro churrasco", vidro: "#2a1418", capsula: "#5b1220" },
    { nome: "Tannat", origem: "Canelones, Uruguai", pra: "pra noite fria", vidro: "#1b1214", capsula: "#2b2b2b" },
    { nome: "Carménère", origem: "Vale Central, Chile", pra: "pra massa ao sugo", vidro: "#24161a", capsula: "#7a5a2e" },
    { nome: "Vinho verde", origem: "Minho, Portugal", pra: "pro peixe no calor", vidro: "#3f5a2a", capsula: "#d9d2b8" },
    { nome: "Espumante", origem: "Serra Gaúcha", pra: "pra brindar", vidro: "#24341f", capsula: "#c7a65b" },
    { nome: "Rosé seco", origem: "Campanha Gaúcha", pra: "pro petisco da tarde", vidro: "#c98b86", capsula: "#efe8dc" },
]
const garrafa = (v: typeof VINHOS[number]) => `<svg viewBox="0 0 40 110" aria-hidden="true"><path d="M16 2h8v26c0 6 10 10 10 22v54c0 3-2 4-4 4H10c-2 0-4-1-4-4V50c0-12 10-16 10-22z" fill="${v.vidro}"/><path d="M16 2h8v16h-8z" fill="${v.capsula}"/><rect x="9" y="58" width="22" height="26" rx="1" fill="#efe8dc"/><path d="M12 66h16M13 71h14" stroke="#7a6650" stroke-width="1.4"/><path d="M11 52c0-6 4-9 6-12" stroke="rgba(255,255,255,.18)" stroke-width="2" fill="none"/></svg>`

function caixa() {
    const lista = $("#vinhos"), slots = Array.from(document.querySelectorAll<HTMLElement>(".slot"))
    const tampa = $("#tampa"), status = $("#status"), lacrar = $<HTMLButtonElement>("#lacrar")
    const pedir = $<HTMLAnchorElement>("#pedir"), ini = $<HTMLInputElement>("#iniciais")
    const cores = Array.from(document.querySelectorAll<HTMLButtonElement>(".cores button"))
    const NOMES_COR: Record<string, string> = { "#7b1a26": "bordô", "#1d4a3a": "verde garrafa", "#b8924f": "dourada" }
    let cor = "#7b1a26"
    const escolha: number[] = []
    let selo: Seal | null = null
    let fechada = false

    VINHOS.forEach((v, i) => {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "vinho"
        b.setAttribute("aria-pressed", "false")
        b.innerHTML = `${garrafa(v)}<div><b>${v.nome}</b><span>${v.origem}</span></div><i>${v.pra}</i>`
        b.addEventListener("click", () => {
            const k = escolha.indexOf(i)
            if (k >= 0) escolha.splice(k, 1)
            else if (escolha.length < 3) escolha.push(i)
            else { status.textContent = "A caixa leva 3. Tira uma pra trocar."; return }
            if (fechada) abrir()
            desenha()
        })
        lista.appendChild(b)
    })

    function abrir() { fechada = false; tampa.classList.remove("fechada") }
    function desenha() {
        lista.querySelectorAll(".vinho").forEach((b, i) => b.setAttribute("aria-pressed", String(escolha.includes(i))))
        slots.forEach((s, k) => {
            const v = escolha[k]
            const tinha = s.dataset.v
            if (v === undefined) { s.classList.remove("cheio"); s.dataset.v = ""; return }
            if (tinha !== String(v)) {
                s.querySelector("svg")?.remove()
                s.insertAdjacentHTML("beforeend", garrafa(VINHOS[v]))
                s.classList.remove("cheio")
                s.dataset.v = String(v)
                requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("cheio")))
            }
        })
        const falta = 3 - escolha.length
        lacrar.disabled = falta > 0
        status.textContent = fechada ? "Caixa lacrada. É só pedir."
            : falta > 0 ? `Falta${falta > 1 ? "m" : ""} ${falta} garrafa${falta > 1 ? "s" : ""}.` : "Caixa cheia. Agora lacra."
        link()
    }
    function link() {
        const linhas = escolha.map((i, k) => `${k + 1}) ${VINHOS[i].nome}, ${VINHOS[i].origem}`)
        const txt = `Oi! Quero uma caixa lacrada:\n${linhas.join("\n")}\nIniciais no lacre: ${(ini.value || "sem iniciais").toUpperCase()}\nCera ${NOMES_COR[cor]}\n(teste do conceito Lacre)`
        pedir.href = escolha.length === 3 ? `https://wa.me/${ZAP}?text=${encodeURIComponent(txt)}` : "#caixa"
    }
    pedir.addEventListener("click", (e) => {
        if (escolha.length < 3) { e.preventDefault(); status.textContent = "Escolhe as 3 garrafas antes de pedir."; lista.querySelector("button")?.focus() }
    })
    async function carimba() {
        fechada = true
        tampa.classList.add("fechada")
        if (!gl) { status.textContent = "Caixa lacrada. É só pedir."; return }
        await document.fonts.load('600 200px "Bodoni Moda"').catch(() => {})
        const logo = monogram((ini.value || "L").toUpperCase(), FONTE)
        if (!selo) selo = createSeal($("#selo-caixa"), { color: cor, logo, duration: 2, autoplay: false, lobes: 9 })
        else { selo.setLogo(logo); selo.setColor(cor) }
        setTimeout(() => { if (reduz) selo?.pose(1); else selo?.play() }, reduz ? 0 : 450)
        desenha()
    }
    lacrar.addEventListener("click", carimba)
    let espera = 0
    ini.addEventListener("input", () => {
        ini.value = ini.value.replace(/[^a-zA-ZÀ-ÿ&]/g, "").slice(0, 3)
        link()
        if (fechada) { clearTimeout(espera); espera = window.setTimeout(carimba, 500) }
    })
    cores.forEach((c) => c.addEventListener("click", () => {
        cor = c.dataset.cor!
        cores.forEach((x) => x.setAttribute("aria-pressed", String(x === c)))
        if (fechada && selo) selo.setColor(cor)
        link()
    }))
    desenha()
}

topo()
tosta()
caixa()
