// Lacre de cera em WebGL. Matemática e shaders: Originkit "Wax Seal" (cera-base.ts),
// convertido de React pra JS puro pela GuDev: sem panel, logo vem de um canvas,
// dá pra recarimbar com outras letras (a caixa do cliente).
import * as THREE from "three"
import {
    buildSealTexture, VERTEX_SHADER, FRAGMENT_SHADER, FIXED, TEXTURE_SIZE,
    smoothstepJS, easeOutCubic, easeOutBack, easeInOutCubic, clamp, map, DEFAULTS,
} from "./cera-base"

export type Seal = {
    play: () => void
    setLogo: (logo: HTMLCanvasElement) => void
    setColor: (hex: string) => void
    pose: (p: number) => void
}

type Opts = {
    color: string
    logo: HTMLCanvasElement
    duration?: number
    lobes?: number
    autoplay?: boolean
}

function bakeOpts(lobes: number) {
    const S = { ...DEFAULTS.shape, lobes }
    return {
        size: TEXTURE_SIZE,
        relief: FIXED.relief,
        irregularity: map(S.edgeWarp, 0, 0.75, DEFAULTS.shape.edgeWarp),
        lobes: clamp(Math.round(S.lobes), 3, 12),
        shapeSeed: FIXED.shapeSeed,
        rimWidth: clamp(Math.round(S.rimWidth), 3, 50),
        edgeCrest: FIXED.rimCrest,
        edgeRoundness: FIXED.rimSoftness,
        wellDepth: map(S.wellDepth, 0, 3, DEFAULTS.shape.wellDepth),
        logoSize: 58,
        logoWeight: map(DEFAULTS.logo.weight, -1, 4, DEFAULTS.logo.weight),
        logoRelief: FIXED.logoRelief,
        logoBevel: FIXED.logoBevel,
        logoCrest: FIXED.logoCrest,
        logoRoundness: FIXED.logoSoftness,
        showRings: true,
        ringCount: 1,
        ringSize: 74,
        ringSpacing: 6,
        ringRelief: FIXED.ringRelief,
        ringWidth: FIXED.ringWidth,
        ringPeak: FIXED.ringPeak,
        ringBevel: FIXED.ringBevel,
        ringCrest: FIXED.ringCrest,
        ringRoundness: FIXED.ringSoftness,
    }
}

const ease = (t: number) => {
    // cubic-bezier(.4,0,.2,1) aproximado: suficiente pro tempo da revelação
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function createSeal(mount: HTMLElement, o: Opts): Seal | null {
    let renderer: THREE.WebGLRenderer
    try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" })
    } catch {
        return null
    }
    const lobes = o.lobes ?? 8
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const cv = renderer.domElement
    cv.style.cssText = "display:block;width:100%;height:100%"
    mount.appendChild(cv)

    const scene = new THREE.Scene()
    const viewSize = 1.18
    const camera = new THREE.OrthographicCamera(-viewSize, viewSize, viewSize, -viewSize, 0.1, 40)
    camera.position.set(0, 8, 0)
    camera.rotation.order = "YXZ"
    camera.rotation.set(-Math.PI / 2, 0, 0)

    const toTexture = (logo: HTMLCanvasElement) => {
        const data = buildSealTexture({ ...bakeOpts(lobes), logoImg: logo as any })
        const half = new Uint16Array(data.length)
        for (let i = 0; i < data.length; i++) half[i] = THREE.DataUtils.toHalfFloat(data[i])
        const t = new THREE.DataTexture(half, TEXTURE_SIZE, TEXTURE_SIZE, THREE.RGBAFormat, THREE.HalfFloatType)
        t.flipY = false
        t.minFilter = t.magFilter = THREE.LinearFilter
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
        t.needsUpdate = true
        return t
    }

    const material = new THREE.ShaderMaterial({
        uniforms: {
            uMap: { value: toTexture(o.logo) },
            uColor: { value: new THREE.Color(o.color).convertLinearToSRGB() },
            uDisp: { value: 0.34 * FIXED.relief },
            uTexel: { value: 1 / TEXTURE_SIZE },
            uLight: { value: new THREE.Vector3(-0.48, 0.58, 0.62) },
            uSpread: { value: 1 }, uLobe: { value: 1 }, uStamp: { value: 1 },
            uRadius: { value: 0.7 }, uFade: { value: 1 },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: true,
    })
    const segs = window.innerWidth < 700 ? 150 : 220
    const geo = new THREE.PlaneGeometry(2.2, 2.2, segs, segs)
    const mesh = new THREE.Mesh(geo, material)
    mesh.rotation.x = -Math.PI / 2
    const group = new THREE.Group()
    group.add(mesh)
    scene.add(group)

    let raf = 0
    let visible = false
    const request = () => {
        if (!raf && visible) raf = requestAnimationFrame(tick)
    }

    const resize = () => {
        const w = Math.max(1, mount.clientWidth), h = Math.max(1, mount.clientHeight)
        renderer.setSize(w, h, false)
        const a = w / h
        if (a >= 1) { camera.left = -viewSize * a; camera.right = viewSize * a; camera.top = viewSize; camera.bottom = -viewSize }
        else { camera.left = -viewSize; camera.right = viewSize; camera.top = viewSize / a; camera.bottom = -viewSize / a }
        camera.updateProjectionMatrix()
        request()
    }
    new ResizeObserver(resize).observe(mount)

    // Duas batidas: a gota cai e assenta, depois o sinete aperta. (tempo do original)
    const applyPose = (p: number) => {
        const pe = ease(p)
        const u = material.uniforms
        const pour = smoothstepJS(0, 0.48, pe)
        const pourEase = easeOutCubic(pour)
        const jiggle = Math.sin(pour * Math.PI * 3) * (1 - pour) * (1 - pour) * 0.035
        const blob = 0.12 + 0.34 * pourEase + jiggle
        const press = smoothstepJS(0.52, 0.72, pe)
        const pressEase = easeOutCubic(press)
        u.uFade.value = smoothstepJS(0, 0.05, pe)
        u.uRadius.value = blob + (0.72 - blob) * pressEase
        u.uSpread.value = 0.12 * pour + 0.88 * easeInOutCubic(press)
        u.uStamp.value = easeOutBack(press)
        const lt = clamp((pe - 0.52) / 0.48, 0, 1)
        u.uLobe.value = 1 - Math.pow(1 - lt, 1.45)
        group.scale.setScalar(1 + Math.sin(press * Math.PI) * 0.045)
    }

    let playing = false, t0 = 0, progress = 0
    const dur = (o.duration ?? 2.2) * 1000
    const cursor = { x: NaN, y: NaN }
    const light = { x: 0, y: 0 }
    const rest = (FIXED.lightAngle * Math.PI) / 180

    const onMove = (e: PointerEvent) => { cursor.x = e.clientX; cursor.y = e.clientY; request() }
    window.addEventListener("pointermove", onMove, { passive: true })
    // no celular a luz passeia sozinha com a inclinação da rolagem
    let auto = 0

    function tick(now: number) {
        raf = 0
        if (!visible) return
        let tx = Math.cos(rest), ty = Math.sin(rest)
        if (!isNaN(cursor.x)) {
            const r = mount.getBoundingClientRect()
            const dx = cursor.x - (r.left + r.width / 2), dy = cursor.y - (r.top + r.height / 2)
            const l = Math.hypot(dx, dy)
            if (l > 1) { tx = dx / l; ty = dy / l }
        } else {
            auto += 0.004
            const a = rest + Math.sin(auto) * 0.9
            tx = Math.cos(a); ty = Math.sin(a)
        }
        const delta = Math.hypot(tx - light.x, ty - light.y)
        if (light.x === 0 && light.y === 0) { light.x = tx; light.y = ty }
        else { light.x += (tx - light.x) * 0.12; light.y += (ty - light.y) * 0.12 }
        const rad = Math.atan2(light.y, light.x)
        const el = (FIXED.lightHeight * Math.PI) / 180
        material.uniforms.uLight.value.set(Math.cos(rad) * Math.cos(el), Math.sin(rad) * Math.cos(el), Math.sin(el))
        if (playing) {
            progress = clamp((now - t0) / dur, 0, 1)
            applyPose(progress)
            if (progress >= 1) playing = false
        }
        renderer.render(scene, camera)
        if (playing || delta > 0.001 || isNaN(cursor.x)) request()
    }

    new IntersectionObserver((en) => {
        const v = en[0].isIntersecting
        if (v && !visible) { visible = true; if (o.autoplay !== false && progress === 0 && !playing) api.play(); request() }
        visible = v
    }, { threshold: 0.01 }).observe(mount)

    const api: Seal = {
        play() { playing = true; progress = 0; t0 = performance.now(); applyPose(0); request() },
        setLogo(logo) {
            const old = material.uniforms.uMap.value
            material.uniforms.uMap.value = toTexture(logo)
            old.dispose()
            request()
        },
        setColor(hex) { material.uniforms.uColor.value.set(hex).convertLinearToSRGB(); request() },
        pose(p) { playing = false; progress = p; applyPose(p); request() },
    }
    applyPose(0)
    resize()
    return api
}

// Monograma: letras brancas em fundo transparente (o lacre lê o contorno pelo alfa)
export function monogram(text: string, font: string): HTMLCanvasElement {
    const c = document.createElement("canvas")
    c.width = c.height = 512
    const g = c.getContext("2d")!
    g.fillStyle = "#fff"
    g.textAlign = "center"
    g.textBaseline = "middle"
    const t = text.trim() || "L"
    const size = t.length > 2 ? 210 : t.length === 2 ? 290 : 380
    g.font = `600 ${size}px ${font}`
    g.fillText(t, 256, 270)
    return c
}
