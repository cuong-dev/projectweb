// Chuyển động khi cuộn tới từng khu vực. Kiểu chuyển động nằm ở cuối style.css.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  const areas = [
    ['.quick-link', 'pop'],
    ['.guide-photo', 'bloom'],
    ['.home-search', 'rise'],
    ['.home .info-card, .tool-card, .need-card', 'rise'],
    ['.wish-feature', 'grow'],
    ['.about-band > *', 'rise'],
    ['.lead', 'rise'],
    ['.story-copy > *', 'from-right'],
    ['.inner .info-card, .hub-card', 'pop'],
    ['.step-line li', 'step'],
    ['.callout', 'grow'],
    ['.timeline-band .dates', 'rise'],
    ['.timeline-band [data-milestone]:not([hidden])', 'step'],
    ['.compact-flight', 'fly'],
    ['.news-story', 'tilt'],
    ['.combination-table tbody tr', 'row'],
    ['.admission-faq details', 'rise'],
    ['.school-toolbar', 'rise'],
    ['.school', 'pop'],
    ['.schedule-list > li', 'from-left']
  ]

  const observer = new IntersectionObserver(entries => {
    let order = 0
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      target.style.setProperty('--order', Math.min(order++, 8))
      target.classList.replace('motion-wait', 'motion-in')
    }
  })

  // Chuyển động lặp chỉ chạy khi khu vực đang ở trên màn hình, để máy đỡ nóng và cuộn mượt.
  const loops = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) target.classList.toggle('is-away', !isIntersecting)
  }, { rootMargin: '80px' })
  document.querySelectorAll('.hero-study-photo, .guide-photo').forEach(element => loops.observe(element))

  for (const [selector, name] of areas) {
    for (const element of document.querySelectorAll(selector)) {
      element.dataset.motion = name
      element.classList.add('motion-wait')
      observer.observe(element)
    }
  }
})()
