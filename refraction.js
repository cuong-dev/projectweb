(() => {
  const ambient = document.querySelector('.ambient-sun')
  const canvas = ambient?.querySelector('canvas')
  if (!ambient || !canvas) return

  const ink = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktopPointer = matchMedia('(any-hover: hover) and (any-pointer: fine)')
  const compact = matchMedia('(max-width: 1024px), (pointer: coarse)')
  const palette = ['#ffc14d', '#ffb347', '#ffd27a', '#f7a531']
  const pointer = { x: 0, y: 0, active: false }
  let particles = []
  let width = 1
  let height = 1
  let frame = 0
  let previous = 0
  let elapsed = 0

  function makeParticle(index) {
    return {
      x: ((index * 0.61803399 + 0.16) % 1),
      y: ((index * 0.41421356 + 0.11) % 1),
      size: 1.15 + (index % 5) * 0.35,
      color: palette[index % palette.length],
      offsetX: 0,
      offsetY: 0
    }
  }

  function paint(settled = false) {
    if (!ink) return
    ink.clearRect(0, 0, width, height)
    particles.forEach((particle, index) => {
      const x = particle.x * width + Math.sin(elapsed * .00035 + index) * 9
      const y = particle.y * height + Math.cos(elapsed * .00028 + index * .8) * 11
      const dx = x - pointer.x
      const dy = y - pointer.y
      const distance = Math.hypot(dx, dy)
      const engaged = !settled && pointer.active && distance < 150
      const spread = engaged ? (1 - distance / 150) * 35 : 0
      const ease = settled ? 1 : .16
      particle.offsetX += ((dx / Math.max(distance, 1)) * spread - particle.offsetX) * ease
      particle.offsetY += ((dy / Math.max(distance, 1)) * spread - particle.offsetY) * ease

      const drawX = x + particle.offsetX
      const drawY = y + particle.offsetY
      if (engaged && distance < 100) {
        ink.globalAlpha = .16 * (1 - distance / 100)
        ink.strokeStyle = particle.color
        ink.beginPath()
        ink.moveTo(drawX, drawY)
        ink.lineTo(pointer.x, pointer.y)
        ink.stroke()
      }

      ink.globalAlpha = engaged ? .52 + spread / 145 : .4
      ink.fillStyle = particle.color
      ink.beginPath()
      ink.arc(drawX, drawY, particle.size + spread / 40, 0, Math.PI * 2)
      ink.fill()
    })
    ink.globalAlpha = 1
  }

  function resize() {
    if (!ink) return
    const bounds = ambient.getBoundingClientRect()
    // Thanh địa chỉ trên điện thoại ẩn hiện khi cuộn chỉ đổi chiều cao, không cần vẽ lại.
    if (compact.matches && canvas.width > 1 && bounds.width === width && Math.abs(bounds.height - height) < 140) return
    const ratio = Math.min(devicePixelRatio || 1, compact.matches ? 1 : 1.5)
    width = Math.max(1, bounds.width)
    height = Math.max(1, bounds.height)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ink.setTransform(ratio, 0, 0, ratio, 0, 0)
    const count = compact.matches ? Math.max(14, Math.min(24, Math.round(width / 34))) : Math.max(20, Math.min(48, Math.round(width / 28)))
    particles = Array.from({ length: count }, (_, index) => particles[index] ?? makeParticle(index))
    paint(reduced.matches)
  }

  function tick(time) {
    frame = requestAnimationFrame(tick)
    if (time - previous < (compact.matches ? 48 : 30)) return
    if (previous) elapsed += Math.min(time - previous, 50)
    previous = time
    paint()
  }

  function sync() {
    const still = reduced.matches || document.hidden
    ambient.classList.toggle('ambient-ready', !reduced.matches)
    ambient.classList.toggle('ambient-paused', still)
    if (still) {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      pointer.active = false
      paint(true)
    } else if (ink && !frame) {
      frame = requestAnimationFrame(tick)
    }
  }

  document.addEventListener('pointermove', event => {
    if (!desktopPointer.matches || event.pointerType !== 'mouse' || reduced.matches || document.hidden) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = true
  }, { passive: true })
  const clearPointer = () => { pointer.active = false }
  document.documentElement.addEventListener('pointerleave', clearPointer)
  window.addEventListener('blur', clearPointer)
  desktopPointer.addEventListener('change', clearPointer)
  window.addEventListener('resize', resize, { passive: true })
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)

  resize()
  sync()
})()
