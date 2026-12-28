(() => {
  const ambient = document.querySelector('.ambient-sun')
  const toggle = document.querySelector('.ambient-toggle')
  const canvas = ambient?.querySelector('canvas')
  if (!ambient || !toggle || !canvas) return

  const ink = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktopPointer = matchMedia('(any-hover: hover) and (any-pointer: fine)')
  const label = toggle.querySelector('span')
  const palette = ['#327f9e', '#7660a3', '#548877', '#7c91a3']
  const storageKey = 'hoc-duong-background-paused'
  const pointer = { x: 0, y: 0, active: false }
  let particles = []
  let width = 1
  let height = 1
  let frame = 0
  let previous = 0
  let elapsed = 0
  let paused = false

  try {
    paused = localStorage.getItem(storageKey) === 'true'
  } catch {
    // The control also works without browser storage.
  }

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
    const ratio = Math.min(devicePixelRatio || 1, 1.5)
    width = Math.max(1, bounds.width)
    height = Math.max(1, bounds.height)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ink.setTransform(ratio, 0, 0, ratio, 0, 0)
    const count = Math.max(20, Math.min(48, Math.round(width / 28)))
    particles = Array.from({ length: count }, (_, index) => particles[index] ?? makeParticle(index))
    paint(paused || reduced.matches)
  }

  function tick(time) {
    frame = requestAnimationFrame(tick)
    if (time - previous < 30) return
    if (previous) elapsed += Math.min(time - previous, 50)
    previous = time
    paint()
  }

  function sync() {
    const still = paused || reduced.matches || document.hidden
    ambient.classList.toggle('ambient-ready', !reduced.matches)
    ambient.classList.toggle('ambient-paused', still)
    toggle.hidden = reduced.matches
    toggle.classList.toggle('is-paused', paused)
    label.textContent = paused ? 'Bật nền động' : 'Tạm dừng nền động'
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
    if (!desktopPointer.matches || event.pointerType !== 'mouse' || paused || reduced.matches || document.hidden) return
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
  toggle.addEventListener('click', () => {
    paused = !paused
    try {
      localStorage.setItem(storageKey, String(paused))
    } catch {
      // The preference still applies on this page.
    }
    sync()
  })

  resize()
  sync()
})()
