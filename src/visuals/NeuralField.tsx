import { useEffect, useRef } from 'react'
import { Euler, Matrix4, Vector3 } from 'three'

// Distribute points around a sphere, with a little variation in spacing.
function makeNetwork() {
  const count = 214
  const nodes = Array.from({ length: count }, (_, i) => {
    const height = (2 * i + 1) / count - 1
    const angle = i * Math.PI * (3 - Math.sqrt(5)) + 0.035 * Math.sin(i * 19)
    const r = Math.sqrt(1 - height * height)
    const point = new Vector3(Math.cos(angle) * r, height, Math.sin(angle) * r).multiplyScalar(247)
    return { point, screen: new Vector3(), light: 0 }
  })
  const links = nodes.flatMap((a, i) =>
    nodes
      .slice(i + 1)
      .filter((b) => a.point.distanceTo(b.point) < 76)
      .map((b) => ({ a, b })),
  )
  return { nodes, links }
}

export default function NeuralField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    const context = el?.getContext('2d')
    if (!el || !context) return
    const ctx = context
    const { nodes, links } = makeNetwork()
    const rotation = new Matrix4()
    const angles = new Euler()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      frame = 0,
      last = 0,
      elapsed = 0
    let targetX = 0,
      targetY = 0,
      tiltX = 0,
      tiltY = 0,
      hover = false
    let lime = '',
      mint = ''
    const dot = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Space the signals so some remain visible as others pass behind the photo.
    function orbit(offset: number, angle: number, phase: number) {
      ctx.save()
      ctx.translate(0, offset)
      ctx.rotate(angle)
      ctx.lineWidth = 1.15
      ctx.globalAlpha = 0.48
      ctx.strokeStyle = mint
      ctx.beginPath()
      ctx.ellipse(0, 0, 297, 102, 0, 0, Math.PI * 2)
      ctx.stroke()
      for (let i = 0; i < 3; i++) {
        const t = phase + (i * Math.PI * 2) / 3
        const x = Math.cos(t) * 297,
          y = Math.sin(t) * 102
        const glow = ctx.createRadialGradient(x, y, 1, x, y, 21)
        glow.addColorStop(0, lime)
        glow.addColorStop(0.24, lime + '70')
        glow.addColorStop(1, lime + '00')
        ctx.fillStyle = glow
        ctx.globalAlpha = 0.72
        dot(x, y, 21)
        ctx.fillStyle = lime
        ctx.globalAlpha = 1
        dot(x, y, i === 0 ? 4.8 : 3.9)
      }
      ctx.restore()
    }

    function render(time: number) {
      if (!visible || document.hidden) return
      const dt = Math.min((time - last) / 1000, 0.06)
      if (!motion.matches) frame = requestAnimationFrame(render)
      if (dt < 1 / 40 && last && !motion.matches) return
      last = time
      if (!motion.matches) elapsed += dt
      const smoothing = 1 - Math.exp(-dt * 5)
      tiltX += (targetX - tiltX) * smoothing
      tiltY += (targetY - tiltY) * smoothing
      angles.set(0.23 + tiltY * 0.33, elapsed * 0.085 + tiltX * 0.42, -0.14)
      rotation.makeRotationFromEuler(angles)
      ctx.clearRect(-310, -310, 620, 620)
      for (const node of nodes) {
        const p = node.screen.copy(node.point).applyMatrix4(rotation)
        const scale = 1350 / (1350 - p.z)
        p.x *= scale
        p.y *= scale
        const proximity = hover
          ? Math.max(0, 1 - Math.hypot(p.x - targetX * 310, p.y - targetY * 310) / 110)
          : 0
        node.light = Math.min(1, 0.52 + p.z / 500 + proximity * 0.6)
      }
      ctx.strokeStyle = mint
      ctx.lineWidth = 0.9
      for (const { a, b } of links) {
        ctx.globalAlpha = 0.08 + (a.light + b.light) * 0.18
        ctx.beginPath()
        ctx.moveTo(a.screen.x, a.screen.y)
        ctx.lineTo(b.screen.x, b.screen.y)
        ctx.stroke()
      }
      ctx.fillStyle = lime
      for (const { screen: p, light } of nodes) {
        ctx.globalAlpha = 0.22 + 0.77 * light
        dot(p.x, p.y, 0.65 + light * 0.85)
      }
      orbit(-44, -0.43 + tiltX * 0.08, 3.62 + elapsed * 0.13)
      orbit(66, 0.32 + tiltY * 0.08, 1.88 - elapsed * 0.12)
      ctx.globalAlpha = 1
    }
    function restart() {
      cancelAnimationFrame(frame)
      last = 0
      const style = getComputedStyle(document.documentElement)
      lime = style.getPropertyValue('--accent').trim()
      mint = document.documentElement.dataset.theme === 'light' ? '#137959' : '#47bd86'
      render(performance.now())
    }
    const size = new ResizeObserver(() => {
      if (!el.clientWidth) return
      const width = Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))
      el.width = el.height = width
      ctx.setTransform(width / 620, 0, 0, width / 620, width / 2, width / 2)
      restart()
    })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      restart()
    })
    const theme = new MutationObserver(restart)
    const parent = el.parentElement!
    function move(event: PointerEvent) {
      if (motion.matches || event.pointerType === 'touch') return
      const bounds = parent.getBoundingClientRect()
      targetX = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width * 0.62)
      targetY = (event.clientY - bounds.top - bounds.height / 2) / (bounds.height * 0.62)
      hover = true
    }
    function reset() {
      hover = false
      targetX = targetY = 0
    }
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    size.observe(el)
    visibility.observe(el)
    parent.addEventListener('pointermove', move)
    parent.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', restart)
    motion.addEventListener('change', restart)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      visibility.disconnect()
      theme.disconnect()
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', restart)
      motion.removeEventListener('change', restart)
    }
  }, [])
  return <canvas aria-hidden="true" className="neural-field" ref={canvas} />
}
