(() => {
  const flight = document.querySelector('.study-flight')
  const board = flight?.querySelector('.flight-board')
  const canvas = board?.querySelector('canvas')
  const ink = canvas?.getContext('2d')

  if (ink) {
    const controls = flight.querySelector('.flight-controls')
    const stages = [...controls.querySelectorAll('button')]
    const stops = [...flight.querySelectorAll('.flight-stop')]
    const replay = flight.querySelector('.flight-replay')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const landmarks = [.24, .54, .86]
    let width = 1
    let height = 1
    let position = 0
    let selected = 0
    let animation
    let frame = 0
    let last = 0
    let visible = false
    let hasFlown = false

    board.hidden = false
    controls.hidden = false

    function route(t) {
      return [
        width * (.09 + .82 * t),
        height * (.57 - .19 * Math.sin(t * Math.PI * 2) + .09 * Math.sin(t * Math.PI * 4))
      ]
    }

    function trace(end, color, weight, dash = []) {
      ink.beginPath()
      ink.moveTo(...route(0))
      for (let t = .0125; t < end; t += .0125) ink.lineTo(...route(t))
      ink.lineTo(...route(end))
      ink.strokeStyle = color
      ink.lineWidth = weight
      ink.setLineDash(dash)
      ink.stroke()
      ink.setLineDash([])
    }

    function glyph(index, x, y, active) {
      const sign = index === 1 ? 1 : -1
      const scale = Math.min(1, width / 440)
      const iconY = y + sign * 38 * scale
      ink.save()
      ink.strokeStyle = active ? '#ffd58a' : '#f1b996'
      ink.lineWidth = 1.5
      ink.beginPath()
      ink.moveTo(x, y)
      ink.lineTo(x, iconY - sign * 12 * scale)
      ink.stroke()
      ink.translate(x, iconY)
      ink.scale(scale, scale)
      ink.lineJoin = 'round'
      ink.beginPath()
      if (index === 0) {
        ink.moveTo(0, -7)
        ink.quadraticCurveTo(-6, -12, -14, -9)
        ink.lineTo(-14, 7)
        ink.quadraticCurveTo(-5, 4, 0, 9)
        ink.quadraticCurveTo(5, 4, 14, 7)
        ink.lineTo(14, -9)
        ink.quadraticCurveTo(6, -12, 0, -7)
        ink.lineTo(0, 9)
      } else if (index === 1) {
        ink.arc(0, 0, 10, 0, Math.PI * 2)
        ink.moveTo(-4, 5)
        ink.lineTo(-1, -1)
        ink.lineTo(5, -5)
        ink.lineTo(2, 2)
        ink.closePath()
      } else {
        ink.moveTo(-15, -1)
        ink.lineTo(0, -8)
        ink.lineTo(15, -1)
        ink.lineTo(0, 6)
        ink.closePath()
        ink.moveTo(-8, 3)
        ink.lineTo(-8, 9)
        ink.quadraticCurveTo(0, 14, 8, 9)
        ink.lineTo(8, 3)
        ink.moveTo(15, -1)
        ink.lineTo(15, 8)
      }
      ink.stroke()
      ink.restore()

      ink.beginPath()
      ink.arc(x, y, active ? 4.5 : 3, 0, Math.PI * 2)
      ink.fillStyle = active ? '#fff0c0' : '#c38a71'
      ink.fill()
    }

    function plane(t) {
      const [x, y] = route(t)
      const [x0, y0] = route(Math.max(0, t - .015))
      const [x1, y1] = route(Math.min(1, t + .015))
      const scale = Math.min(1.12, Math.max(.75, width / 510))
      ink.save()
      ink.translate(x, y)
      ink.rotate(Math.atan2(y1 - y0, x1 - x0))
      ink.scale(scale, scale)
      ink.shadowColor = '#ffc57b'
      ink.shadowBlur = 18
      ink.fillStyle = '#fff2cf'
      ink.beginPath()
      ink.moveTo(19, 0)
      ink.lineTo(-17, -10)
      ink.lineTo(-8, 0)
      ink.lineTo(-17, 10)
      ink.closePath()
      ink.fill()
      ink.shadowBlur = 0
      ink.fillStyle = '#ffae65'
      ink.beginPath()
      ink.moveTo(19, 0)
      ink.lineTo(-8, 0)
      ink.lineTo(-12, 7)
      ink.closePath()
      ink.fill()
      ink.restore()
    }

    function draw() {
      ink.clearRect(0, 0, width, height)
      ink.fillStyle = '#ffd58a'
      for (let i = 0; i < 15; i++) {
        const x = width * (.06 + ((i * 67) % 89) / 100)
        const y = height * (.08 + ((i * 43) % 81) / 100)
        ink.globalAlpha = i % 4 === 0 ? .5 : .22
        ink.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1)
      }
      ink.globalAlpha = 1
      trace(1, '#925b4c', 1.2, [3, 6])
      trace(position, '#f4a166', 2.25)
      landmarks.forEach((t, index) => glyph(index, ...route(t), selected === index || Math.abs(t - position) < .055))
      plane(position)
    }

    function resize() {
      const bounds = board.getBoundingClientRect()
      width = Math.max(1, bounds.width)
      height = Math.max(1, bounds.height)
      const ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ink.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
    }

    function schedule() {
      if (!frame && animation && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    function tick(now) {
      frame = 0
      if (!animation || !visible || document.hidden) return
      if (last) animation.elapsed += Math.min(50, now - last)
      last = now
      const t = Math.min(1, animation.elapsed / animation.duration)
      const eased = t * t * (3 - 2 * t)
      position = animation.from + (animation.to - animation.from) * eased
      draw()
      if (t === 1) animation = undefined
      schedule()
    }

    function fly(to, duration) {
      last = 0
      if (reduced.matches || to === position) {
        animation = undefined
        position = to
        draw()
        return
      }
      animation = { from: position, to, duration, elapsed: 0 }
      schedule()
    }

    function select(index) {
      selected = index
      stages.forEach((button, stage) => button.setAttribute('aria-pressed', String(stage === index)))
      stops.forEach((stop, stage) => { stop.hidden = stage !== index })
      fly(landmarks[index], 1000)
    }

    stages.forEach((button, index) => button.addEventListener('click', () => {
      hasFlown = true
      select(index)
    }))

    replay.addEventListener('click', () => {
      position = 0
      draw()
      fly(1, 3900)
    })

    function syncVisibility() {
      last = 0
      if (!visible || document.hidden) {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
      } else schedule()
    }

    function syncMotion() {
      replay.hidden = reduced.matches
      if (reduced.matches) fly(landmarks[selected], 0)
    }

    new ResizeObserver(resize).observe(board)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !hasFlown) {
        hasFlown = true
        fly(reduced.matches ? landmarks[selected] : 1, 3900)
      }
      syncVisibility()
    }, { threshold: .18 }).observe(board)
    document.addEventListener('visibilitychange', syncVisibility)
    reduced.addEventListener('change', syncMotion)
    stages[0].setAttribute('aria-pressed', 'true')
    stops.slice(1).forEach(stop => { stop.hidden = true })
    syncMotion()
    resize()
  }
})()
