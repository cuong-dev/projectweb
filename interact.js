// Thanh menu theo cuộn và hiệu ứng phản hồi theo chuột, chạm. Phần nhìn nằm ở cuối style.css.
(() => {
  const header = document.querySelector('.top-dock')
  const nav = document.querySelector('#nav')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width: 1259px)')

  // Cuộn xuống thì thanh menu trên điện thoại và máy tính bảng tự ẩn, cuộn lên thì hiện lại.
  let lastY = scrollY
  let queued = false
  const show = () => header.classList.remove('dock-hidden')
  function onScroll() {
    queued = false
    const y = Math.max(0, scrollY)
    header.classList.toggle('dock-raised', y > 24)
    if (Math.abs(y - lastY) < 8) return
    const busy = nav.classList.contains('show') || header.contains(document.activeElement) || document.querySelector('#site-search:popover-open')
    header.classList.toggle('dock-hidden', compact.matches && y > lastY && y > 160 && !busy)
    lastY = y
  }
  addEventListener('scroll', () => {
    if (queued) return
    queued = true
    requestAnimationFrame(onScroll)
  }, { passive: true })
  header.addEventListener('focusin', show)
  compact.addEventListener('change', show)
  onScroll()

  // Viên nền trượt theo mục đang rê chuột, rồi về lại mục của trang hiện tại.
  const glider = document.createElement('span')
  glider.className = 'dock-glider'
  glider.setAttribute('aria-hidden', 'true')
  nav.prepend(glider)
  const itemSelector = 'summary, .dock-direct'
  let hovered = null
  function glide() {
    if (compact.matches) return
    const item = hovered || nav.querySelector('details[open] > summary') || nav.querySelector('.current-section > summary, .dock-direct[aria-current]')
    glider.classList.toggle('is-on', Boolean(item))
    if (!item) return
    const from = nav.getBoundingClientRect()
    const to = item.getBoundingClientRect()
    glider.style.width = to.width + 'px'
    glider.style.height = to.height + 'px'
    glider.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px)`
  }
  nav.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return
    hovered = event.target.closest(itemSelector) || (event.target.closest('.dock-stage') ? null : hovered)
    glide()
  })
  nav.addEventListener('pointerleave', () => { hovered = null; glide() })
  nav.addEventListener('toggle', glide, true)
  new ResizeObserver(glide).observe(nav)
  document.fonts?.ready.then(() => {
    glide()
    requestAnimationFrame(() => nav.classList.add('glider-ready'))
  })

  // Gợn sáng lan từ đúng chỗ bấm trên nút.
  document.addEventListener('pointerdown', event => {
    if (still.matches || event.button) return
    const button = event.target.closest('.btn, .ghost, .page-filter button, .float-bar a')
    if (!button || button.disabled) return
    const box = button.getBoundingClientRect()
    const ripple = document.createElement('span')
    ripple.className = 'ripple'
    const size = Math.max(box.width, box.height) * 2
    Object.assign(ripple.style, { width: size + 'px', height: size + 'px', left: event.clientX - box.left - size / 2 + 'px', top: event.clientY - box.top - size / 2 + 'px' })
    button.classList.add('has-ripple')
    button.append(ripple)
    ripple.animate([{ transform: 'scale(0)', opacity: .5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 600, easing: 'ease-out' }).finished.catch(() => {}).then(() => ripple.remove())
  }, { passive: true })

  // Thẻ nghiêng nhẹ và sáng theo con trỏ. Chỉ chạy với chuột.
  const cardSelector = '.quick-link, .info-card, .hub-card, a.news-story, .school, .step-line li, .timeline-band [data-milestone]'
  let card = null
  let point = null
  let waiting = false
  function release() {
    card?.classList.remove('is-lit')
    card?.style.removeProperty('--tilt-x')
    card?.style.removeProperty('--tilt-y')
    card = null
  }
  function light() {
    waiting = false
    if (!card || !point) return
    const box = card.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (point.x - box.left) / box.width))
    const y = Math.min(1, Math.max(0, (point.y - box.top) / box.height))
    card.style.setProperty('--glow-x', x * 100 + '%')
    card.style.setProperty('--glow-y', y * 100 + '%')
    card.style.setProperty('--tilt-x', (.5 - y) * 5 + 'deg')
    card.style.setProperty('--tilt-y', (x - .5) * 5 + 'deg')
    card.classList.add('is-lit')
  }

  // Mặt trời và cánh hoa quanh ảnh lệch nhẹ theo con trỏ, chạm vào ảnh thì hoa bung ra từ cành.
  const photo = document.querySelector('.guide-photo')
  const hero = photo?.closest('.hero')
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || still.matches) return
    const next = event.target.closest?.(cardSelector) || null
    if (next !== card) release()
    card = next
    point = { x: event.clientX, y: event.clientY }
    if (card && !waiting) {
      waiting = true
      requestAnimationFrame(light)
    }
    if (hero?.contains(event.target)) {
      photo.style.setProperty('--drift-x', (event.clientX / innerWidth - .5).toFixed(3))
      photo.style.setProperty('--drift-y', (event.clientY / innerHeight - .5).toFixed(3))
    }
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)

  let flying = 0
  photo?.addEventListener('click', () => {
    if (still.matches || flying > 28) return
    const box = photo.getBoundingClientRect()
    const count = compact.matches ? 10 : 14
    for (let index = 0; index < count; index++) {
      const petal = document.createElement('i')
      petal.className = 'burst-petal'
      petal.style.left = box.width * .68 + 'px'
      petal.style.top = box.height * .56 + 'px'
      photo.append(petal)
      flying++
      // Bay ra từ cành hoa, về phía phải và phía dưới để không che khuôn mặt.
      const angle = -.5 + index / (count - 1) * 2.8
      const reach = 60 + Math.random() * 70
      const x = Math.cos(angle) * reach
      const y = Math.sin(angle) * reach
      petal.animate([
        { transform: 'translate(0, 0) scale(.3)', opacity: 1 },
        { transform: `translate(${x}px, ${y}px) rotate(${index * 50}deg) scale(1)`, opacity: 1, offset: .45 },
        { transform: `translate(${x * 1.2}px, ${y + 110}px) rotate(${index * 50 + 200}deg) scale(.8)`, opacity: 0 }
      ], { duration: 1300 + Math.random() * 400, easing: 'cubic-bezier(.2, .7, .4, 1)' }).finished.catch(() => {}).then(() => {
        petal.remove()
        flying--
      })
    }
  })
})()
