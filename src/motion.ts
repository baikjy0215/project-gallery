import * as T from 'three'
import { cove } from './cove'
import { papers } from './papers'

type Model = ReturnType<typeof papers> | Awaited<ReturnType<typeof cove>>

function release(scene: T.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof T.Mesh)) return
    object.geometry.dispose()
    object.material.map?.dispose()
    object.material.uniforms?.sky?.value.dispose()
    object.material.dispose()
  })
}

// Share one card-sized GPU surface. Each card retains the last painted frame
// while its own scene is asleep, even if another card is still animating.
export function animate(fallback: () => void) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12)
  camera.position.z = 4
  const cards = Array.from(
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]'),
    (canvas) => ({
      canvas,
      ctx: canvas.getContext('2d')!,
      stage: canvas.parentElement!,
      // Scene coordinates with z controlling the strength of the response.
      target: new T.Vector3(),
      pointer: new T.Vector3(),
      visible: false,
      last: 0,
      time: Number(canvas.dataset.time || 0),
      width: 0,
      height: 0,
      model: undefined as Model | undefined,
      pending: false,
      painted: false,
      active: false,
    }),
  )
  let stopped = false,
    timer = 0,
    quality = Math.min(window.devicePixelRatio, 1.5),
    slow = 0
  const request = () => {
    if (!stopped && !timer && !document.hidden) timer = requestAnimationFrame(frame)
  }
  function visibility() {
    for (const card of cards) card.last = 0
    if (document.hidden) {
      cancelAnimationFrame(timer)
      timer = 0
    } else request()
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const card = cards.find((c) => c.canvas === entry.target)!
      card.visible = entry.isIntersecting
      card.last = 0
      if (!card.visible) card.target.set(0, 0, 0)
      if (!card.visible || card.pending || card.model) continue
      card.pending = true
      const load = card.canvas.dataset.scene === 'cove' ? cove() : Promise.resolve(papers())
      load
        .then((model) => {
          if (stopped) release(model.scene)
          else {
            card.model = model
            request()
          }
        })
        .catch(fallback)
    }
    request()
  })
  const resize = new ResizeObserver((entries) => {
    for (const e of entries) {
      const card = cards.find((c) => c.canvas === e.target)!
      card.width = e.contentRect.width
      card.height = e.contentRect.height
      card.painted = false
    }
    request()
  })
  const changes = new MutationObserver(request)
  const listeners = new AbortController()
  const options = { signal: listeners.signal, passive: true }
  for (const card of cards) {
    const { stage, target } = card
    function move(e: PointerEvent) {
      if (!e.isPrimary) return
      const rect = stage.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      if (x < 0 || x > 1 || y < 0 || y > 1) return leave()
      target.set(2 * x - 1, 1 - 2 * y, 1)
      request()
    }
    function leave() {
      target.set(0, 0, 0)
      request()
    }
    stage.addEventListener('pointermove', move, options)
    stage.addEventListener('pointerdown', move, options)
    stage.addEventListener(
      'pointerup',
      (e) => {
        if (e.pointerType !== 'mouse') leave()
      },
      options,
    )
    stage.addEventListener('pointerleave', leave, options)
    stage.addEventListener('pointercancel', leave, options)
    window.addEventListener('blur', leave, options)
    observer.observe(card.canvas)
    resize.observe(card.canvas)
    changes.observe(card.stage, { attributes: true, attributeFilter: ['data-active'] })
  }
  function frame(now: number) {
    timer = 0
    let busy = false
    for (const card of cards) {
      const { canvas, ctx, stage, width, height, model } = card
      if (!card.visible || !model || !width || !height) continue
      const active = stage.dataset.active === 'true'
      const { pointer, target } = card
      const settled = pointer.equals(target)
      if (active && card.active && card.painted && canvas.dataset.scene === 'papers' && settled) {
        card.last = 0
        continue
      }
      busy = true
      const elapsed = now - card.last
      const fps = stage.matches(':hover,:focus-within') && width > 480 ? 60 : 30
      if (card.last && elapsed < 1000 / fps - 1) continue
      if (card.last && elapsed > 65 && elapsed < 200 && ++slow > 14) {
        quality = Math.max(0.75, quality * 0.8)
        slow = 0
      }
      if (!settled) {
        const dt = card.last ? Math.min(elapsed, 80) : 16
        pointer.lerp(target, 1 - Math.exp(-dt / (target.z ? 95 : 165)))
        if (pointer.distanceToSquared(target) < 0.00001) pointer.copy(target)
      }
      // Keep the sorting timeline still while the visitor inspects a flagged item.
      if (card.last && !(active && canvas.dataset.scene === 'papers')) {
        card.time += Math.min(elapsed, 80) / 1000
      }
      card.last = now
      card.active = active
      const scale = Math.min(quality, 820 / width)
      const w = Math.round(width * scale),
        h = Math.round(height * scale)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      if (renderer.domElement.width !== w || renderer.domElement.height !== h)
        renderer.setSize(w, h, false)
      const step = model.update(card.time, width / height, active, pointer, target) || ''
      if (stage.dataset.step !== step) stage.dataset.step = step
      renderer.render(model.scene, camera)
      if (canvas.dataset.scene === 'papers') {
        const g = ctx.createLinearGradient(0, 0, w * 0.65, h)
        g.addColorStop(0, '#ffe893')
        g.addColorStop(0.44, '#ffbe20')
        g.addColorStop(0.47, '#ffce40')
        g.addColorStop(0.76, '#ffdb5b')
        g.addColorStop(1, '#ffb929')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
      ctx.drawImage(renderer.domElement, 0, 0)
      card.painted = true
    }
    if (busy) request()
  }
  document.addEventListener('visibilitychange', visibility)
  renderer.domElement.addEventListener('webglcontextlost', fallback)
  return () => {
    stopped = true
    cancelAnimationFrame(timer)
    document.removeEventListener('visibilitychange', visibility)
    renderer.domElement.removeEventListener('webglcontextlost', fallback)
    observer.disconnect()
    resize.disconnect()
    changes.disconnect()
    listeners.abort()
    for (const card of cards) {
      card.canvas.dataset.time = String(card.time)
      if (card.model) release(card.model.scene)
    }
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
