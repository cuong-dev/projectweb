(() => {
  const root = new URL('./', document.currentScript.src)
  const button = document.querySelector('#search')
  const popover = document.querySelector('#site-search')
  const form = popover.querySelector('form')
  const field = form.querySelector('input')
  const clear = form.querySelector('[data-search-clear]')
  const status = document.querySelector('#search-status')
  const results = document.querySelector('#search-results')
  const panel = popover.querySelector('.search-list-panel')
  const embeddedIndex = document.querySelector('#search-index-data')
  let index = embeddedIndex ? prepareIndex(JSON.parse(embeddedIndex.textContent)) : null
  let loading = null
  let failure = false
  let refresh = document.documentElement.hasAttribute('data-cms') || !index
  let attempted = false
  const maxResults = 8

  function normalizeQuery(text) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd')
      .replace(/[^a-z0-9]+/g, ' ').trim()
  }
  function prepareIndex(entries) {
    return entries.map(entry => ({
      ...entry,
      normalTitle: normalizeQuery(entry.title),
      normalCategory: normalizeQuery(entry.category),
      normalText: normalizeQuery([entry.title, entry.category, entry.keywords].join(' '))
    }))
  }

  function searchScore(entry, phrase, words) {
    const title = entry.normalTitle
    const text = entry.normalText
    if (!words.every(word => text.includes(word))) return 0
    if (title === phrase) return 100
    if (title.startsWith(phrase)) return 85
    if (title.includes(phrase)) return 70
    if (entry.normalCategory.split(' ').includes(phrase)) return 60
    if (words.every(word => title.split(' ').some(part => part.startsWith(word)))) return 55
    return text.includes(phrase) ? 30 : 15
  }

  function render() {
    const query = normalizeQuery(field.value)
    clear.hidden = !field.value
    results.replaceChildren()
    panel.hidden = !field.value.trim()
    if (panel.hidden) {
      status.textContent = ''
      return
    }
    if (!query) {
      status.textContent = 'Nhập tên, mã trường hoặc từ khóa để tìm.'
      return
    }
    if (!index) {
      status.textContent = failure ? 'Chưa tải được kết quả. Thử nhập lại.' : 'Đang tải kết quả…'
      return
    }
    const words = query.split(' ')
    const matches = index.map(entry => ({ entry, score: searchScore(entry, query, words) }))
      .filter(match => match.score > 0).sort((a, b) => b.score - a.score)
    status.textContent = matches.length > maxResults
      ? `Hiển thị ${maxResults} trong ${matches.length} kết quả. Gõ thêm để lọc.`
      : matches.length ? `${matches.length} kết quả`
        : loading ? 'Đang kiểm tra nội dung mới…'
          : failure ? 'Không tìm thấy trong dữ liệu có sẵn.' : 'Không có kết quả phù hợp.'

    for (const { entry } of matches.slice(0, maxResults)) results.append(resultItem(entry))
  }

  function resultItem(entry) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = new URL(entry.href.replace(/^\//, ''), root)
    const text = document.createElement('span')
    text.className = 'search-result-text'
    const title = document.createElement('strong')
    title.textContent = entry.title
    const category = document.createElement('small')
    category.textContent = entry.category
    text.append(title, category)
    const arrow = document.createElement('span')
    arrow.className = 'search-result-arrow'
    arrow.setAttribute('aria-hidden', 'true')
    arrow.textContent = '↗'
    link.append(text, arrow)
    item.append(link)
    return item
  }

  function loadIndex() {
    if (!refresh || attempted || loading) return
    attempted = true
    failure = false
    loading = fetch(new URL('search-index.json', root), { signal: AbortSignal.timeout(4500) }).then(response => {
      if (!response.ok) throw new Error()
      return response.json()
    }).then(entries => {
      index = prepareIndex(entries)
      refresh = false
    }).catch(() => { failure = true }).finally(() => {
      loading = null
      if (popover.matches(':popover-open')) render()
      if (homeField?.value.trim()) renderHome()
    })
  }

  // Ô "Con đang quan tâm trường hay ngành nào?" trên trang chủ: gõ tới đâu, kết quả sổ ra tới đó.
  const homeForm = document.querySelector('[data-home-search]')
  const homeField = homeForm?.querySelector('input')
  const homePanel = homeForm?.querySelector('.home-results')
  const homeList = homePanel?.querySelector('ul')

  function closeHome() {
    homePanel.hidden = true
    homeField.setAttribute('aria-expanded', 'false')
  }
  function renderHome() {
    const query = normalizeQuery(homeField.value)
    homeList.replaceChildren()
    if (!query) return closeHome()
    const words = query.split(' ')
    const seen = new Set()
    // Trường và ngành lên trước, một ngành có ở nhiều tổ hợp chỉ hiện một lần.
    const matches = (index || []).map(entry => ({ entry, score: searchScore(entry, query, words) }))
      .filter(match => match.score > 0)
      .map(match => ({ ...match, score: match.score + (match.entry.normalTitle.includes(query) ? 200 : 0) + (/^(Trường|Ngành nghề|Điểm chuẩn) · /.test(match.entry.category) ? 100 : 0) }))
      .sort((a, b) => b.score - a.score)
      .filter(({ entry }) => {
        const key = entry.normalTitle + '|' + entry.category.split(' · ')[0]
        return !seen.has(key) && seen.add(key)
      })
    homeList.append(...matches.slice(0, 6).map(({ entry }) => resultItem(entry)))
    homePanel.querySelector('output').textContent = matches.length ? `${matches.length} kết quả`
      : !index || loading ? 'Đang tìm…' : 'Chưa có trường hoặc ngành này. Bố mẹ thử gõ ngắn hơn hoặc nhắn mình.'
    homePanel.hidden = false
    homeField.setAttribute('aria-expanded', 'true')
  }
  if (homeForm) {
    homeField.addEventListener('input', () => {
      if (normalizeQuery(homeField.value)) loadIndex()
      renderHome()
    })
    homeField.addEventListener('focus', () => { if (homeField.value.trim()) renderHome() })
    homeForm.addEventListener('submit', event => {
      event.preventDefault()
      homeList.querySelector('a')?.click()
    })
    homeForm.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        homeField.focus()
        closeHome()
        return
      }
      if (!['ArrowDown', 'ArrowUp'].includes(event.key) || event.isComposing) return
      const stops = [homeField, ...homeList.querySelectorAll('a')]
      if (stops.length < 2) return
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      stops[(stops.indexOf(document.activeElement) + step + stops.length) % stops.length].focus()
    })
    document.addEventListener('pointerdown', event => { if (!homeForm.contains(event.target)) closeHome() })
    homeForm.addEventListener('focusout', event => { if (event.relatedTarget && !homeForm.contains(event.relatedTarget)) closeHome() })
  }

  function align() {
    const bottom = button.closest('.bar').getBoundingClientRect().bottom
    popover.style.setProperty('--search-top', Math.max(12, bottom + 10) + 'px')
  }

  function close(restoreFocus = false) {
    if (!popover.matches(':popover-open')) return
    popover.hidePopover()
    if (restoreFocus) button.focus({ preventScroll: true })
  }

  button.addEventListener('click', event => {
    event.preventDefault()
    if (popover.matches(':popover-open')) return close(true)
    attempted = false
    field.value = ''
    render()
    align()
    popover.showPopover({ source: button })
    field.focus({ preventScroll: true })
  })
  popover.addEventListener('toggle', () => button.setAttribute('aria-expanded', String(popover.matches(':popover-open'))))
  window.addEventListener('resize', () => { if (popover.matches(':popover-open')) align() })
  form.querySelector('[data-search-close]').addEventListener('click', () => close(true))
  clear.addEventListener('click', () => {
    field.value = ''
    render()
    field.focus()
  })
  field.addEventListener('input', () => {
    if (normalizeQuery(field.value)) loadIndex()
    render()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    results.querySelector('a')?.click()
  })
  results.addEventListener('click', event => {
    if (event.target.closest('a')) close()
  })
  popover.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || event.isComposing) return
    const links = [...results.querySelectorAll('a')]
    if (!links.length) return
    const position = links.indexOf(document.activeElement)
    if (position < 0 && event.target !== field) return
    event.preventDefault()
    const next = event.key === 'ArrowDown' ? (position + 1) % links.length
      : position < 0 ? links.length - 1 : position - 1
    const destination = next < 0 ? field : links[next]
    destination.focus()
  })
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    if (popover.matches(':popover-open')) field.focus()
    else button.click()
  })
})()
