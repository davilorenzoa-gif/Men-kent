import * as THREE from 'three'
import type { Finish } from '../data/product'

/**
 * ORBIT ONE, modelado só com código (sem GLB). As peças seguem o que aparece nos filmes do Google Flow:
 * tampa de alumínio escovado com o logo gravado, anel de luz azul, concha, almofada de couro costurada,
 * coroa serrilhada + duas teclas + USB-C na borda, garfo, haste deslizante e arco escovado com almofada.
 * Unidades: o fone inteiro tem ~2,1 de altura. O lado direito aponta para +X.
 */

export type Parts = {
  root: THREE.Group
  /** peças com nome, usadas pelos rótulos da vista explodida */
  anchors: Record<'cap' | 'ring' | 'driver' | 'cushion' | 'dial' | 'band', THREE.Object3D>
  setExplode(v: number): void
  setFit(v: number): void
  setDial(angle: number): void
  setLed(v: number): void
  setFinish(f: Finish, k: number): void
  dispose(): void
}

const BLUE = new THREE.Color('#3d9bff')

function canvasTex(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, srgb = false) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  draw(g, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 4
  return t
}

/** Rugosidade em anéis concêntricos (alumínio torneado/escovado). */
function brushedRadial(size: number) {
  return canvasTex(size, (g, s) => {
    g.fillStyle = '#777'
    g.fillRect(0, 0, s, s)
    const c = s / 2
    for (let r = 1; r < c; r += 0.7) {
      const v = 95 + Math.random() * 70
      g.strokeStyle = `rgba(${v},${v},${v},0.55)`
      g.lineWidth = 0.6 + Math.random() * 0.8
      g.beginPath()
      g.arc(c, c, r, 0, Math.PI * 2)
      g.stroke()
    }
  })
}

/** Rugosidade em riscos longos (arco escovado). */
function brushedLinear(size: number) {
  return canvasTex(size, (g, s) => {
    g.fillStyle = '#808080'
    g.fillRect(0, 0, s, s)
    for (let i = 0; i < s * 3; i++) {
      const v = 90 + Math.random() * 80
      g.fillStyle = `rgba(${v},${v},${v},0.5)`
      g.fillRect(0, Math.random() * s, s, 0.6 + Math.random())
    }
  })
}

/** Cor da tampa: branco com o logo gravado (o material multiplica pela cor do acabamento). */
function capColor(size: number) {
  return canvasTex(
    size,
    (g, s) => {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, s, s)
      g.save()
      g.translate(s / 2, s / 2)
      g.rotate(-Math.PI / 2) // a tampa é girada para o lado: o texto volta a ficar de pé
      g.textAlign = 'center'
      g.fillStyle = 'rgba(120,126,132,0.9)'
      g.font = `300 ${s * 0.1}px "Geist Variable", Arial, sans-serif`
      ;(g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${s * 0.025}px`
      g.fillText('ORBIT', 0, s * 0.02)
      g.font = `400 ${s * 0.035}px "Geist Variable", Arial, sans-serif`
      ;(g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${s * 0.03}px`
      g.fillText('AUDIO', 0, s * 0.085)
      g.restore()
    },
    true,
  )
}

/** Normal de couro: grão miúdo. */
function leatherNormal(size: number) {
  return canvasTex(size, (g, s) => {
    const img = g.createImageData(s, s)
    const h = new Float32Array(s * s)
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 2 + Math.random() * 5
      for (let yy = -r; yy <= r; yy++)
        for (let xx = -r; xx <= r; xx++) {
          const d = Math.hypot(xx, yy) / r
          if (d > 1) continue
          const px = ((Math.floor(x + xx) % s) + s) % s, py = ((Math.floor(y + yy) % s) + s) % s
          h[py * s + px] += (1 - d) * 0.35
        }
    }
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const i = y * s + x
        const dx = h[y * s + ((x + 1) % s)] - h[i], dy = h[((y + 1) % s) * s + x] - h[i]
        img.data[i * 4] = 128 - dx * 90
        img.data[i * 4 + 1] = 128 - dy * 90
        img.data[i * 4 + 2] = 255
        img.data[i * 4 + 3] = 255
      }
    g.putImageData(img, 0, 0)
  })
}

export function buildHeadphones(opts: { mobile: boolean }): Parts {
  const seg = opts.mobile ? 48 : 96
  const root = new THREE.Group()
  const disposables: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x)

  const texRad = keep(brushedRadial(opts.mobile ? 512 : 1024))
  const texLin = keep(brushedLinear(512))
  texLin.wrapS = texLin.wrapT = THREE.RepeatWrapping
  texLin.repeat.set(1, 6)
  const texCap = keep(capColor(1024))
  const texLeather = keep(leatherNormal(opts.mobile ? 256 : 512))
  texLeather.wrapS = texLeather.wrapT = THREE.RepeatWrapping
  texLeather.repeat.set(6, 2)

  // Materiais (as cores mudam com o acabamento)
  const metal = keep(new THREE.MeshPhysicalMaterial({ color: '#6b7178', metalness: 1, roughness: 0.32, roughnessMap: texLin, clearcoat: 0.25, clearcoatRoughness: 0.3 }))
  const capMat = keep(new THREE.MeshPhysicalMaterial({ color: '#4a4f55', map: texCap, metalness: 1, roughness: 0.3, roughnessMap: texRad, clearcoat: 0.4, clearcoatRoughness: 0.2 }))
  const shell = keep(new THREE.MeshPhysicalMaterial({ color: '#1d1f22', metalness: 0.55, roughness: 0.42, clearcoat: 0.3 }))
  const leather = keep(new THREE.MeshPhysicalMaterial({ color: '#141517', roughness: 0.74, metalness: 0, normalMap: texLeather, normalScale: new THREE.Vector2(0.9, 0.9), sheen: 0.45, sheenRoughness: 0.5, sheenColor: new THREE.Color('#5a6470') }))
  const fabric = keep(new THREE.MeshStandardMaterial({ color: '#101214', roughness: 0.95, side: THREE.DoubleSide }))
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#08090a', roughness: 0.5, metalness: 0.3 }))
  const cone = keep(new THREE.MeshPhysicalMaterial({ color: '#2a2d31', roughness: 0.25, metalness: 0.2, clearcoat: 1, side: THREE.DoubleSide }))
  const copper = keep(new THREE.MeshStandardMaterial({ color: '#b87a4b', roughness: 0.35, metalness: 1 }))
  const led = keep(new THREE.MeshBasicMaterial({ color: BLUE.clone(), toneMapped: false }))
  const glow = keep(new THREE.MeshBasicMaterial({ color: BLUE.clone(), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    keep(geo)
    const m = new THREE.Mesh(geo, mat)
    return m
  }

  // ---------- Um lado (concha + garfo). sign = +1 direito, -1 esquerdo ----------
  type Side = { group: THREE.Group; pivot: THREE.Group; layers: { obj: THREE.Object3D; base: number; k: number }[]; dial: THREE.Object3D; slider: THREE.Mesh; lights: THREE.PointLight[] }
  const CY = -0.36

  function buildSide(sign: number): Side {
    const group = new THREE.Group()
    group.position.set(0.82 * sign, CY, 0)
    const pivot = new THREE.Group() // gira a concha dentro do garfo (ajuste)
    group.add(pivot)
    const cup = new THREE.Group()
    cup.rotation.y = (Math.PI / 2) * sign // eixo +Z da concha aponta para fora
    pivot.add(cup)
    const layers: Side['layers'] = []
    const layer = (obj: THREE.Object3D, z: number, k: number) => {
      obj.position.z = z
      cup.add(obj)
      layers.push({ obj, base: z, k })
      return obj
    }

    // Concha: perfil girado (raio, profundidade)
    const prof = [
      [0.44, -0.075], [0.5, -0.07], [0.525, -0.04], [0.535, 0.04], [0.53, 0.12], [0.515, 0.15], [0.49, 0.158], [0.45, 0.158],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    const shellGeo = new THREE.LatheGeometry(prof, seg)
    shellGeo.rotateX(Math.PI / 2)
    layer(mesh(shellGeo, shell), 0, 0.28)

    // Tampa escovada com o logo
    const capGeo = new THREE.CylinderGeometry(0.455, 0.46, 0.03, seg, 1)
    capGeo.rotateX(Math.PI / 2)
    keep(capGeo)
    const capM = new THREE.Mesh(capGeo, [metal, capMat, capMat])
    layer(capM, 0.172, 0.78)

    // Anel de luz + halo
    const ringGroup = new THREE.Group()
    ringGroup.add(mesh(new THREE.TorusGeometry(0.47, 0.0105, 12, seg * 2), led))
    ringGroup.add(mesh(new THREE.TorusGeometry(0.47, 0.05, 10, seg), glow))
    layer(ringGroup, 0.162, 0.56)
    const lights: THREE.PointLight[] = []
    if (!opts.mobile) {
      const pl = new THREE.PointLight(BLUE, 0.6, 1.4, 2)
      pl.position.set(0, -0.3, 0.3)
      ringGroup.add(pl)
      lights.push(pl)
    }

    // Driver: defletor, cone, ímã e bobina (aparecem na vista explodida)
    const baffle = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.012, seg).rotateX(Math.PI / 2), dark)
    layer(baffle, -0.06, -0.12)
    const drv = new THREE.Group()
    const coneZ = [0.06, 0.045, 0.025, 0.008, 0]
    const coneGeo = new THREE.LatheGeometry([0.05, 0.12, 0.22, 0.3, 0.33].map((r, i) => new THREE.Vector2(r, coneZ[i])), seg)
    coneGeo.rotateX(-Math.PI / 2)
    drv.add(mesh(coneGeo, cone))
    const surround = mesh(new THREE.TorusGeometry(0.335, 0.016, 8, seg), leather)
    drv.add(surround)
    const dome = mesh(new THREE.SphereGeometry(0.07, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2), metal)
    dome.position.z = -0.06
    drv.add(dome)
    const magnet = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, seg).rotateX(Math.PI / 2), metal)
    magnet.position.z = 0.04
    drv.add(magnet)
    const coil = mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 32), copper)
    coil.position.z = 0.01
    drv.add(coil)
    layer(drv, -0.02, 0.06)

    // Almofada: couro em toro achatado + tecido no centro
    const cush = new THREE.Group()
    const cushGeo = new THREE.TorusGeometry(0.385, 0.115, 24, seg)
    const cm = mesh(cushGeo, leather)
    cm.scale.z = 0.62
    cush.add(cm)
    const inner = mesh(new THREE.CircleGeometry(0.3, seg).rotateY(Math.PI), fabric)
    inner.position.z = 0.04
    cush.add(inner)
    // costura: anel fino logo atrás da almofada
    const stitch = mesh(new THREE.TorusGeometry(0.5, 0.004, 6, seg), metal)
    stitch.position.z = 0.02
    cush.add(stitch)
    layer(cush, -0.155, -0.62)

    // Coroa serrilhada + teclas + USB-C, na borda (lado de trás, embaixo)
    const dial = new THREE.Group()
    const knurl = new THREE.CylinderGeometry(0.058, 0.058, 0.06, 48, 1)
    const pos = knurl.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(z, x)
      const k = 1 + 0.06 * Math.sign(Math.sin(a * 24))
      if (Math.hypot(x, z) > 0.03) pos.setXYZ(i, x * k, pos.getY(i), z * k)
    }
    knurl.computeVertexNormals()
    const knurlM = mesh(knurl, metal)
    dial.add(knurlM)
    const dialCap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 32), led)
    dialCap.position.y = 0.032
    dialCap.scale.setScalar(0.25)
    dial.add(dialCap)
    const dialHolder = new THREE.Group()
    const ang = -2.25 // posição na borda
    dialHolder.position.set(Math.cos(ang) * 0.545, Math.sin(ang) * 0.545, 0.05)
    dialHolder.rotation.z = ang - Math.PI / 2
    dialHolder.add(dial)
    dial.position.y = 0.02
    cup.add(dialHolder)
    layers.push({ obj: dialHolder, base: 0.05, k: 0.28 })
    for (const [i, a] of [-1.85, -1.6].entries()) {
      const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 20), i === 0 ? metal : dark)
      const h = new THREE.Group()
      h.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0.06)
      h.rotation.z = a - Math.PI / 2
      h.add(b)
      cup.add(h)
      layers.push({ obj: h, base: 0.06, k: 0.28 })
    }
    const usb = mesh(new THREE.CapsuleGeometry(0.014, 0.05, 4, 8).rotateZ(Math.PI / 2), dark)
    const uh = new THREE.Group()
    const ua = -2.75
    uh.position.set(Math.cos(ua) * 0.536, Math.sin(ua) * 0.536, 0.08)
    uh.rotation.z = ua - Math.PI / 2
    uh.add(usb)
    cup.add(uh)
    layers.push({ obj: uh, base: 0.08, k: 0.28 })

    // Garfo: arco em volta da concha, no plano (y, z) do mundo
    const forkPts: THREE.Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const a = -0.35 + (Math.PI + 0.7) * (i / 24)
      forkPts.push(new THREE.Vector3(0, Math.sin(a) * 0.6, Math.cos(a) * 0.6))
    }
    const fork = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(forkPts), 64, 0.028, 12), metal)
    fork.scale.x = 1.6
    group.add(fork)
    for (const z of [0.6, -0.6]) {
      const hub = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 24).rotateZ(Math.PI / 2), metal)
      hub.position.set(0, -0.04, z * 0.96)
      group.add(hub)
    }
    // Haste deslizante (cresce com o ajuste)
    const slider = mesh(new THREE.BoxGeometry(0.05, 1, 0.1).translate(0, 0.5, 0), metal)
    slider.position.y = 0.6
    slider.scale.y = 0.22
    group.add(slider)
    const block = mesh(new THREE.BoxGeometry(0.08, 0.09, 0.14), shell)
    block.position.y = 0.62
    group.add(block)

    root.add(group)
    return { group, pivot, layers, dial, slider, lights }
  }

  const R = buildSide(1)
  const L = buildSide(-1)

  // ---------- Arco ----------
  const band = new THREE.Group()
  const arc: THREE.Vector3[] = []
  for (let i = 0; i <= 40; i++) {
    const t = Math.PI - Math.PI * (i / 40)
    arc.push(new THREE.Vector3(Math.cos(t) * 0.82, 0.48 + Math.sin(t) * 0.62, 0))
  }
  arc.unshift(new THREE.Vector3(-0.82, 0.3, 0))
  arc.push(new THREE.Vector3(0.82, 0.3, 0))
  const arcCurve = new THREE.CatmullRomCurve3(arc)
  const rect = (w: number, t: number, r: number) => {
    const s = new THREE.Shape()
    const x0 = -t / 2, x1 = t / 2, y0 = -w / 2, y1 = w / 2
    s.moveTo(x0 + r, y0)
    s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r)
    s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1)
    s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r)
    s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0)
    return s
  }
  const outer = mesh(new THREE.ExtrudeGeometry(rect(0.16, 0.035, 0.012), { steps: 120, bevelEnabled: false, extrudePath: arcCurve }), metal)
  band.add(outer)
  const padPts = arc.slice(4, arc.length - 4).map((p) => p.clone().multiply(new THREE.Vector3(0.93, 1, 1)).add(new THREE.Vector3(0, -0.055 * 1, 0)))
  const padCurve = new THREE.CatmullRomCurve3(padPts.map((p) => {
    // empurra a almofada para dentro do arco
    const c = new THREE.Vector3(0, 0.48, 0)
    const d = p.clone().sub(c)
    return c.add(d.setLength(Math.max(0.1, d.length() - 0.0)))
  }))
  const pad = mesh(new THREE.ExtrudeGeometry(rect(0.13, 0.06, 0.028), { steps: 100, bevelEnabled: false, extrudePath: padCurve }), leather)
  band.add(pad)
  root.add(band)

  // Centro visual do conjunto
  root.position.y = -0.04

  const sides = [R, L]
  let fit = 0, explode = 0
  const apply = () => {
    for (const s of sides) {
      const ext = fit * 0.2
      s.group.position.y = CY - ext - explode * 0.12
      s.slider.scale.y = 0.22 + ext + explode * 0.12
      s.pivot.rotation.z = Math.sin(fit * Math.PI) * 0.12 * (s === R ? 1 : -1)
      for (const l of s.layers) l.obj.position.z = l.base + l.k * explode
      s.group.position.x = (0.82 + explode * 0.22) * (s === R ? 1 : -1)
    }
    band.position.y = explode * 0.25
  }
  apply()

  // Acabamentos: valores-alvo (o Stage interpola)
  const cur = { metal: new THREE.Color('#3a3e43'), cap: new THREE.Color('#4a4f55'), shell: new THREE.Color('#1d1f22'), leather: new THREE.Color('#141517'), sheen: new THREE.Color('#5a6470') }

  return {
    root,
    anchors: { cap: R.layers[1].obj, ring: R.layers[2].obj, driver: R.layers[4].obj, cushion: R.layers[5].obj, dial: R.dial, band: outer },
    setExplode(v) { if (v !== explode) { explode = v; apply() } },
    setFit(v) { if (v !== fit) { fit = v; apply() } },
    setDial(a) { R.dial.rotation.y = a; L.dial.rotation.y = -a },
    setLed(v) {
      led.color.copy(BLUE).multiplyScalar(0.25 + v * 1.6)
      glow.opacity = 0.04 + v * 0.2
      for (const s of sides) for (const l of s.lights) l.intensity = v * 0.9
    },
    setFinish(f, k) {
      cur.metal.lerp(new THREE.Color(f.metal), k); metal.color.copy(cur.metal)
      cur.cap.lerp(new THREE.Color(f.cap), k); capMat.color.copy(cur.cap)
      cur.shell.lerp(new THREE.Color(f.shell), k); shell.color.copy(cur.shell)
      cur.leather.lerp(new THREE.Color(f.leather), k); leather.color.copy(cur.leather)
      cur.sheen.lerp(new THREE.Color(f.sheen), k); leather.sheenColor.copy(cur.sheen)
      metal.roughness += (f.roughness - metal.roughness) * k
      metal.metalness += (f.metalness - metal.metalness) * k
      capMat.metalness = metal.metalness
    },
    dispose() { disposables.forEach((d) => d.dispose()) },
  }
}
