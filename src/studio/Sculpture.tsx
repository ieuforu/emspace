import { onSettled } from 'solid-js'

// Orthographic projection of 144 rounded plates on a loop. Each plate turns
// through three half twists per revolution. Paint the far side first.

function draw(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const { cos, sin, PI } = Math
  const s = canvas.width / 576
  ctx.setTransform(s, 0, 0, s, canvas.width / 2, canvas.height / 2)
  const blur = ctx.createRadialGradient(0, 0, 0, 0, 0, 194)
  blur.addColorStop(0, '#18358b30')
  blur.addColorStop(1, '#18358b00')
  ctx.save()
  ctx.translate(-5, 188)
  ctx.scale(1, 0.149)
  ctx.fillStyle = blur
  ctx.fillRect(-200, -200, 400, 400)
  ctx.restore()
  const pieces = []
  const angle = -0.35,
    tilt = 0.95
  for (let i = 0; i < 144; i++) {
    const a = (i * 2 * PI) / 144 + t * 0.3
    const r = 149
    const rot = a * 1.5 + t - 0.32
    const project = (u: number, v: number) => {
      const radius = r + u * cos(rot) - v * sin(rot)
      const x = cos(a) * radius,
        y = sin(a) * radius,
        z = v * cos(rot) + u * sin(rot)
      const Y = y * cos(tilt) + z * sin(tilt)
      return {
        x: cos(angle) * x - sin(angle) * Y,
        y: sin(angle) * x + cos(angle) * Y,
        z: y * sin(tilt) - z * cos(tilt),
      }
    }
    pieces.push({ a, rot, center: project(0, 0), project })
  }
  pieces.sort((a, b) => a.center.z - b.center.z)
  for (const { a, center, rot, project } of pieces) {
    ctx.save()
    const u = project(1, 0),
      v = project(0, 1)
    const w = 87,
      h = 42
    const gx = cos(rot) * sin(a),
      gy = -sin(rot) * sin(a)

    const grad = ctx.createLinearGradient(
      center.x - gx * 37 - 5,
      center.y - gy * 18 - 62,
      center.x + gx * 37 + 5,
      center.y + gy * 18 + 62,
    )
    grad.addColorStop(0, '#d7e7ff')
    grad.addColorStop(0.24, '#4880ff')
    grad.addColorStop(0.55, '#003afa')
    grad.addColorStop(0.8, '#05095c')
    grad.addColorStop(1, '#061354')
    const line = ctx.createLinearGradient(0, center.y - 69, 0, center.y + 70)
    line.addColorStop(0, '#edfaff')
    line.addColorStop(0.4, '#b9dfff')
    line.addColorStop(1, '#123ee3')
    ctx.beginPath()
    ctx.save()
    ctx.transform(
      u.x - center.x,
      u.y - center.y,
      v.x - center.x,
      v.y - center.y,
      center.x,
      center.y,
    )
    ctx.roundRect(-w, -h, 2 * w, 2 * h, 13)
    ctx.restore()
    ctx.fillStyle = grad
    ctx.fill()
    ctx.fillStyle =
      'rgba(0,9,59,' + (0.025 + 0.12 * (1 - sin(rot) ** 2) + 0.07 * cos(a) * cos(a)) + ')'
    ctx.fill()
    ctx.lineWidth = 1.35
    ctx.strokeStyle = line
    ctx.stroke()
    ctx.restore()
  }
}

export function Sculpture() {
  let canvas!: HTMLCanvasElement
  let frame = 0
  let phase = 0.72
  let goal = phase
  let origin = 0
  let start = 0
  let dragging = false
  function render() {
    frame = 0
    if (
      dragging ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      Math.abs(phase - goal) < 0.001
    )
      phase = goal
    else {
      phase += (goal - phase) * 0.16
      frame = requestAnimationFrame(render)
    }
    draw(canvas, phase)
  }
  function turn(next: number) {
    goal = next
    if (!frame) frame = requestAnimationFrame(render)
  }
  onSettled(() => {
    const observer = new ResizeObserver(() => {
      const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2.5))
      if (width && width !== canvas.width) {
        canvas.width = width
        canvas.height = Math.round((width * 440) / 576)
      }
      turn(goal)
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  })
  return (
    <button
      class="ds-sculpture"
      type="button"
      aria-label="Rotate sculpture"
      title="Drag or click to rotate"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        dragging = true
        start = phase
        origin = e.clientX
      }}
      onPointerMove={(e) => {
        if (dragging && e.isPrimary)
          turn(start + ((e.clientX - origin) * 4) / e.currentTarget.clientWidth)
      }}
      onLostPointerCapture={() => {
        dragging = false
      }}
      onClick={(e) => {
        if (!e.detail || Math.abs(e.clientX - origin) < 5) turn(goal + 0.8)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          turn(goal + (e.key === 'ArrowLeft' ? -0.4 : 0.4))
        }
      }}
    >
      <canvas ref={canvas} width="1152" height="880" aria-hidden="true" />
    </button>
  )
}
