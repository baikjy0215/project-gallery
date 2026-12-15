import * as T from 'three'

function drawing(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 2
  return map
}

function badge(ctx: CanvasRenderingContext2D, flag: boolean) {
  ctx.fillStyle = ctx.strokeStyle = flag ? '#be5308' : '#107541'
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  if (flag) {
    ctx.moveTo(-20, 22)
    ctx.lineTo(-20, -21)
    ctx.stroke()
    ctx.bezierCurveTo(0, -33, 5, -9, 24, -22)
    ctx.lineTo(24, 6)
    ctx.bezierCurveTo(2, 17, 1, -6, -20, 7)
    ctx.fill()
  } else {
    ctx.moveTo(-22, 1)
    ctx.lineTo(-6, 16)
    ctx.lineTo(24, -17)
    ctx.stroke()
  }
}

function receipt(flag: boolean) {
  const map = drawing(256, 360, (c) => {
    c.fillStyle = '#fffdf5'
    c.fillRect(0, 0, 256, 360)
    c.save()
    c.translate(128, 68)
    badge(c, flag)
    c.restore()
    c.fillStyle = '#c1ad97'
    for (let i = 0; i < 7; i++) {
      c.fillRect(30, 124 + i * 25, i % 2 ? 86 : 120, 6)
      c.fillRect(188, 124 + i * 25, 39, 6)
    }
    c.fillStyle = '#705e50'
    for (let i = 0; i < 38; i++) c.fillRect(34 + i * 5, 305, (i % 3) + 1, 24)
  })
  return new T.Mesh(
    new T.PlaneGeometry(0.38, 0.51, 4, 24),
    new T.MeshStandardMaterial({ map, side: T.DoubleSide }),
  )
}

const smooth = (s: number) => {
  s = Math.max(0, Math.min(1, s))
  return s * s * (3 - 2 * s)
}

export function papers() {
  const scene = new T.Scene()
  const light = new T.DirectionalLight(0xfff5e9, 2.15)
  light.position.set(-3, 6, 5)
  scene.add(light, new T.HemisphereLight(0xfff9ee, 0xffb671, 1.8))
  const folder = new T.Group()
  folder.rotation.z = 0.073
  folder.position.y = -0.122
  const desk = new T.Group()
  scene.add(desk)
  desk.add(folder)
  // Soft contact shadows are painted once. No shadow pass is needed per frame.
  const shade = drawing(512, 384, (c) => {
    c.shadowBlur = 26
    c.shadowColor = '#502101bd'
    c.fillStyle = '#572608'
    c.beginPath()
    c.roundRect(46, 46, 420, 292, 18)
    c.fill()
  })
  function shadow(group: T.Group, w: number, h: number, z: number) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w * 1.21, h * 1.31),
      new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
    )
    plane.position.set(0.018, -0.034, z)
    group.add(plane)
  }
  function sheet(
    w: number,
    h: number,
    tint: string,
    z: number,
    x: number,
    y: number,
    tab?: [number, number, number],
  ) {
    const group = new T.Group()
    const l = -w / 2,
      r = w / 2,
      b = -h / 2,
      a = h / 2,
      k = 0.047
    const s = new T.Shape()
    s.moveTo(l + k, b)
    s.lineTo(r - k, b)
    s.quadraticCurveTo(r, b, r, b + k)
    s.lineTo(r, a - k)
    s.quadraticCurveTo(r, a, r - k, a)
    if (tab) {
      const [start, end, ht] = tab
      s.lineTo(end + 0.06, a)
      s.bezierCurveTo(end - 0.02, a, end + 0.05, a + ht, end - 0.06, a + ht)
      s.lineTo(start + 0.06, a + ht)
      s.bezierCurveTo(start - 0.05, a + ht, start + 0.02, a, start - 0.06, a)
    }
    s.lineTo(l + k, a)
    s.quadraticCurveTo(l, a, l, a - k)
    s.lineTo(l, b + k)
    s.quadraticCurveTo(l, b, l + k, b)
    const mesh = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.008,
        bevelSize: 0.007,
        bevelThickness: 0.009,
        bevelSegments: 3,
        curveSegments: 10,
      }),
      new T.MeshStandardMaterial({ color: tint, roughness: 0.72 }),
    )
    group.add(mesh)
    group.position.set(x, y, z)
    shadow(group, w, h, -0.011)
    folder.add(group)
    return group
  }
  sheet(1.67, 1.32, '#eb9205', 0, 0, -0.01)
  sheet(1.53, 1.23, '#ffefd4', 0.04, 0.014, 0.035).rotation.z = -0.1
  sheet(1.59, 1.22, '#fffcf0', 0.08, 0.02, 0.018).rotation.z = -0.034
  const tabs = [false, true].map((flag, i) => {
    const mid = flag ? 0.32 : -0.42
    const tab = sheet(1.58, 1.14, flag ? '#ffae54' : '#92e5ad', 0.155 + i * 0.045, 0, 0.006, [
      mid - 0.205,
      mid + 0.205,
      0.203,
    ])
    const icon = new T.Mesh(
      new T.PlaneGeometry(0.2, 0.2),
      new T.MeshBasicMaterial({
        transparent: true,
        map: drawing(100, 100, (c) => {
          c.translate(50, 50)
          badge(c, flag)
        }),
      }),
    )
    icon.position.set(mid, 0.68, 0.022)
    tab.add(icon)
    return tab
  })
  sheet(1.61, 1.105, '#fff5d9', 0.23, 0, -0.032)
  sheet(1.64, 1.061, '#fffaf0', 0.275, 0.014, -0.067).rotation.z = -0.025
  const front = sheet(1.73, 1.075, '#ffb812', 0.43, -0.015, -0.167, [-0.81, -0.21, 0.086])
  front.rotation.x = -0.16
  const slips = [receipt(false), receipt(true)]
  desk.add(...slips)
  // Each receipt bends along a ruled surface as it moves behind the divider.
  return {
    scene,
    update(t: number, _aspect: number, active: boolean, pointer: T.Vector3) {
      const { x, y, z } = pointer
      // Transform the stack and the falling slips together so their landing points align.
      desk.rotation.set(-y * 0.122, x * 0.145, -0.043 * x)
      desk.position.set(0.009 * x, 0.012 * y, 0)
      light.position.set(-3 + 4 * x, 6 + 3 * y, 5)
      const time = (t + 0.8) % 5.6
      slips.forEach((slip, i) => {
        const elapsed = time - i * 2.8
        const progress = elapsed / 2.6
        slip.visible = !active && progress >= 0 && progress < 1
        const land = smooth((progress - 0.6) / 0.4)
        tabs[i].position.y =
          0.006 +
          0.055 * z * smooth((y + 0.2) * 1.4) * smooth(0.5 + (i ? x : -x) * 1.9) +
          (active && i === 1 ? 0.038 : 0) +
          0.041 * Math.exp(-(((progress - 0.77) * 10) ** 2))
        if (!slip.visible) return
        const dest = i ? 0.28 : -0.47
        slip.position.set(
          (i ? -0.39 : 0.59) +
            (dest - (i ? -0.39 : 0.59)) * smooth(progress * 1.38) +
            x * 0.24 * (1 - land),
          1.24 - 0.51 * smooth(progress * 3.3) - 0.68 * land + y * 0.055 * (1 - land),
          0.114,
        )
        slip.rotation.z =
          (i ? -0.28 : 0.25) * Math.sin(progress * Math.PI) - 0.08 - x * 0.19 * (1 - land)
        const attr = slip.geometry.attributes
        for (let j = 0; j < attr.position.count; j++) {
          const v = attr.uv.getY(j)
          const curl = Math.sin(v * 3.8 + progress * 6) * (1 - land)
          attr.position.setY(j, (v - 0.5) * (0.39 + 0.12 * land) + 0.028 * curl)
          attr.position.setZ(
            j,
            0.049 * curl +
              0.049 * (1 - land) * v -
              0.024 * smooth((0.65 - slip.position.y - (v - 0.5) * 0.4) * 9),
          )
        }
        attr.position.needsUpdate = true
        slip.geometry.computeVertexNormals()
      })
      front.rotation.x = -0.12 - 0.065 * Math.sin(Math.PI * smooth((time % 2.8) / 2.48))
      return active || time % 2.8 < 0.65 || time % 2.8 > 2.55 ? '' : time < 2.8 ? 'match' : 'flag'
    },
  }
}
