const nav = document.querySelector('#nav')
const toggle = document.querySelector('#toggle')
const header = document.querySelector('header')
const groups = [...nav.querySelectorAll('details')]
const mobile = matchMedia('(max-width: 1259px)')

const dockStage = document.createElement("div")
dockStage.className = "dock-stage"
dockStage.hidden = true
nav.append(dockStage)
const summaries = groups.map(group => group.querySelector("summary"))
const panels = groups.map(group => group.querySelector(".dock-panel"))
let openDock = -1
let closeDelay
let hoveredTab = false

function updateDockHeight() {
  if (openDock < 0) return
  dockStage.style.height = panels[openDock].offsetHeight + 2 + "px"
  // Bảng con nằm ngay dưới mục được chọn, không tràn khỏi màn hình.
  const navBox = nav.getBoundingClientRect()
  const itemBox = summaries[openDock].getBoundingClientRect()
  const half = dockStage.offsetWidth / 2
  const center = Math.min(innerWidth - half - 16, Math.max(half + 16, itemBox.left + itemBox.width / 2))
  dockStage.style.left = center - navBox.left + "px"
}

const dockSizer = new ResizeObserver(updateDockHeight)
panels.forEach(panel => dockSizer.observe(panel))

function closeDesktopDock(returnFocus = false) {
  clearTimeout(closeDelay)
  if (openDock < 0) return
  const summary = summaries[openDock]
  panels[openDock].hidden = true
  groups[openDock].open = false
  summary.setAttribute("aria-expanded", "false")
  dockStage.hidden = true
  dockStage.style.removeProperty("height")
  dockStage.classList.remove("switching", "from-left", "from-right")
  openDock = -1
  hoveredTab = false
  if (returnFocus) summary.focus()
}

function showDesktopDock(index, onHover = false) {
  if (mobile.matches) return
  clearTimeout(closeDelay)
  if (openDock === index) return
  const previous = openDock
  if (previous >= 0) {
    groups[previous].open = false
    panels[previous].hidden = true
    summaries[previous].setAttribute("aria-expanded", "false")
  }
  dockStage.classList.toggle("is-wide", Boolean(panels[index].querySelector(".dock-links--columns")))
  dockStage.classList.toggle("switching", previous >= 0)
  dockStage.classList.toggle("from-left", previous >= 0 && index < previous)
  dockStage.classList.toggle("from-right", previous >= 0 && index > previous)
  groups[index].open = true
  panels[index].hidden = false
  summaries[index].setAttribute("aria-expanded", "true")
  dockStage.hidden = false
  openDock = index
  hoveredTab = onHover
  updateDockHeight()
}

function configureDock() {
  closeDesktopDock()
  nav.classList.toggle("shared-dock", !mobile.matches)
  for (const [index, panel] of panels.entries()) {
    groups[index].open = false
    summaries[index].setAttribute("aria-controls", panel.id)
    if (mobile.matches) {
      groups[index].append(panel)
      panel.hidden = false
      summaries[index].removeAttribute("aria-expanded")
    } else {
      dockStage.append(panel)
      panel.hidden = true
      summaries[index].setAttribute("aria-expanded", "false")
    }
  }
}

summaries.forEach((summary, index) => {
  summary.addEventListener("click", event => {
    if (mobile.matches) return
    event.preventDefault()
    if (openDock === index && !hoveredTab) closeDesktopDock()
    else {
      showDesktopDock(index)
      hoveredTab = false
    }
  })
  summary.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && openDock >= 0 && !dockStage.contains(document.activeElement)) {
      showDesktopDock(index, true)
    }
  })
  summary.addEventListener("keydown", event => {
    if (mobile.matches || event.key !== "ArrowDown") return
    event.preventDefault()
    showDesktopDock(index)
    panels[index].querySelector("a")?.focus()
  })
})

nav.addEventListener("pointerenter", () => clearTimeout(closeDelay))
nav.addEventListener("pointerleave", event => {
  if (event.pointerType !== "mouse" || mobile.matches) return
  closeDelay = setTimeout(() => {
    if (!nav.contains(document.activeElement)) closeDesktopDock()
  }, 200)
})
mobile.addEventListener("change", configureDock)
configureDock()

function showCurrentSection() {
  for (const link of nav.querySelectorAll('a')) {
    if (new URL(link.href).pathname === location.pathname) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  // Panel có thể đã được chuyển sang dockStage nên tìm theo panels thay vì theo groups.
  groups.forEach((group, index) => group.classList.toggle('current-section', Boolean(panels[index].querySelector('[aria-current]'))))
}
window.addEventListener('hashchange', showCurrentSection)
showCurrentSection()

function setMenu(open, returnFocus = false) {
  nav.classList.toggle('show', open)
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu')
  if (!open) {
    closeDesktopDock()
    groups.forEach(group => { group.open = false })
    if (returnFocus) toggle.focus()
  }
}

toggle.addEventListener('click', () => setMenu(!nav.classList.contains('show')))
mobile.addEventListener('change', () => setMenu(false))
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false)
})
header.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (openDock >= 0) {
    closeDesktopDock(true)
    return
  }
  if (nav.classList.contains('show')) {
    setMenu(false, true)
    return
  }
  const openGroup = event.target.closest('details[open]')
  if (openGroup) {
    openGroup.open = false
    openGroup.querySelector('summary').focus()
  }
})

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd').trim()
}

document.querySelector('#search').addEventListener('click', () => setMenu(false))

const schoolFilter = document.querySelector('#filter')
if (schoolFilter) {
  const sections = [...document.querySelectorAll('[data-school-group]')].map(section => ({
    element: section,
    schools: [...section.querySelectorAll('.school')].map(card => ({
      element: card,
      name: normalize(card.querySelector('h3').textContent),
      code: normalize(card.querySelector('small').textContent),
      region: normalize(card.querySelector('small').textContent.split(',').at(-1)),
      methods: normalize(card.querySelector('[data-school-methods]')?.textContent || ''),
      status: card.dataset.schoolStatus
    }))
  }))
  const status = document.querySelector('#school-results')
  const region = document.querySelector('#region')
  const sourceStatus = document.querySelector('#school-status')
  const examMethod = document.querySelector('#school-method')
  const requestedRegion = new URLSearchParams(location.search).get('vung')
  if ([...region.options].some(option => option.value === requestedRegion)) region.value = requestedRegion

  function filterSchools() {
    const query = normalize(schoolFilter.value)
    const selectedRegion = normalize(region.value)
    const method = normalize(examMethod.value)
    let count = 0
    for (const group of sections) {
      let groupCount = 0
      for (const school of group.schools) {
        const matches = (!selectedRegion || school.region === selectedRegion)
          && (!sourceStatus.value || school.status === sourceStatus.value)
          && (!method || (' ' + school.methods).includes(' ' + method))
          && (school.name.includes(query) || school.code.includes(query))
        school.element.hidden = !matches
        if (matches) groupCount++
      }
      group.element.hidden = groupCount === 0
      count += groupCount
    }
    status.textContent = count ? 'Hiển thị ' + count + ' trường' : 'Không tìm thấy trường phù hợp.'
  }

  schoolFilter.addEventListener('input', filterSchools)
  region.addEventListener('change', filterSchools)
  sourceStatus.addEventListener('change', filterSchools)
  examMethod.addEventListener('input', filterSchools)
  filterSchools()
}

const careerTabs = document.querySelector('.career-tabs')
if (careerTabs) {
  const buttons = [...careerTabs.querySelectorAll('[data-career-choice]')]
  const groups = [...document.querySelectorAll('[data-career-group]')]
  function showCombination(code) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.careerChoice === code))
    for (const group of groups) group.hidden = group.dataset.careerGroup !== code
  }
  function syncCombination() {
    const match = groups.find(group => '#' + group.id === location.hash)
    if (match) {
      showCombination(match.dataset.careerGroup)
      match.scrollIntoView({ block: 'start' })
    }
    return Boolean(match)
  }
  for (const button of buttons) button.addEventListener('click', () => showCombination(button.dataset.careerChoice))
  careerTabs.hidden = false
  if (!syncCombination()) showCombination(buttons[0].dataset.careerChoice)
  window.addEventListener('hashchange', syncCombination)
}

document.documentElement.classList.add('js-ready')

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const sections = document.querySelectorAll('.home .band > h2')
  const revealOnScroll = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      if (!motionPreference.matches && !entry.target.matches(':focus-within')) {
        entry.target.classList.add('section-enter')
      }
      revealOnScroll.unobserve(entry.target)
    }
  }, { threshold: 0.08 })
  sections.forEach(section => {
    if (section.getBoundingClientRect().top >= innerHeight) revealOnScroll.observe(section)
  })
}

const milestones = [...document.querySelectorAll('[data-milestone]')]
if (milestones.length) {
  const now = Date.now()
  const upcoming = milestones
    .map(row => ({ row, time: Date.parse(row.dataset.milestone + '+07:00') }))
    .filter(item => item.time > now)
    .sort((a, b) => a.time - b.time)[0]?.row
  if (upcoming) {
    upcoming.classList.add('milestone-next')
    const badge = upcoming.querySelector('.milestone-badge')
    const vietnamDay = time => Math.floor((time + 7 * 3_600_000) / 86_400_000)
    const days = vietnamDay(Date.parse(upcoming.dataset.milestone + '+07:00')) - vietnamDay(now)
    badge.textContent = days > 0 ? 'Còn ' + days + ' ngày' : 'Hôm nay'
    badge.hidden = false
    const task = upcoming.querySelector('.milestone-task')
    if (task) task.hidden = false
  }
  const fallback = document.querySelector('.milestone-fallback')
  if (fallback) {
    const featured = milestones.filter(row => row.hasAttribute('data-featured') && row !== upcoming)
    const visible = (upcoming ? [upcoming, ...featured] : featured).slice(0, 3)
    for (const row of milestones) row.hidden = !visible.includes(row)
    if (upcoming) upcoming.parentElement.prepend(upcoming)
    fallback.hidden = visible.length > 0
  }
}
const newsControls = document.querySelector('[data-news-controls]')
const newsDirectory = document.querySelector('.news-directory')
const newsOverview = document.querySelector('.news-overview')
if (newsControls) {
  const options = [...newsControls.querySelectorAll('button')]
  const query = new URLSearchParams(location.search)

  function showNews(category) {
    options.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.newsFilter === category)))
    newsDirectory.querySelectorAll('[data-news-category]').forEach(story => {
      story.hidden = category !== '' && story.dataset.newsCategory !== category
    })
  }

  const requested = query.get('chuyen-muc')
  const selected = options.find(option => option.dataset.newsFilter === requested)?.dataset.newsFilter ?? ''
  showNews(selected)
  newsControls.hidden = false
  options.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.newsFilter
    showNews(category)
    const url = new URL(location.href)
    if (category) url.searchParams.set('chuyen-muc', category)
    else url.searchParams.delete('chuyen-muc')
    url.hash = ''
    history.replaceState(null, '', url)
  }))
}

const cmsEnabled = document.documentElement.hasAttribute('data-cms')
if (cmsEnabled) {
  const footer = document.querySelector('footer > .wrap:last-child')
  if (footer) {
    const adminLink = document.createElement('a')
    adminLink.href = '/admin/'
    adminLink.textContent = 'Đăng nhập'
    adminLink.className = 'footer-admin-link'
    footer.append(adminLink)
  }
}

if (cmsEnabled && (newsDirectory || newsOverview)) {
  const categories = { 'lop-10': 'Vào lớp 10', 'dai-hoc': 'Đại học' }
  const statuses = { official: 'Chính thức', draft: 'Dự kiến', unpublished: 'Chưa công bố', unverified: 'Chưa xác minh' }
  function element(tag, content, className = '') {
    const node = document.createElement(tag)
    node.textContent = content
    node.className = className
    return node
  }

  function postCard(post, overview) {
    const card = element(overview ? 'a' : 'article', '', 'news-story')
    if (overview) card.href = './tin-tuc/#bai-' + post.id
    else card.id = 'bai-' + post.id
    card.dataset.newsCategory = post.category
    const meta = element('div', '', 'news-meta')
    meta.append(element('span', categories[post.category]))
    const time = element('time', new Date(post.publishedAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }))
    time.dateTime = post.publishedAt
    meta.append(time)
    const publication = element('div', '', 'publication-meta')
    const status = element('span', statuses[post.sourceStatus], 'publication-status')
    status.dataset.status = post.sourceStatus
    const source = element('span', 'Nguồn: ')
    const sourceTitle = post.sourceTitle || 'Chưa có văn bản nguồn'
    const url = URL.parse(post.sourceUrl)
    if (!overview && url?.protocol === 'https:') {
      const link = element('a', sourceTitle)
      link.href = url.href
      source.append(link)
    } else {
      source.append(sourceTitle)
    }
    publication.append(status, source)
    card.append(meta, element('h3', post.title), element('p', post.summary), publication)
    if (overview) {
      card.append(element('span', 'Đọc điểm tin', 'story-link'))
    } else {
      const content = element('details', '', 'published-post-content')
      content.append(element('summary', 'Đọc toàn bộ bài viết'), element('p', post.body))
      const guidance = element('dl', '', 'news-guidance')
      for (const [label, value] of [
        ['Ai bị ảnh hưởng?', post.audience],
        ['Bố mẹ cần làm gì?', post.nextStep],
        ['Hạn cần thực hiện', post.deadline?.split('-').reverse().join('/')]
      ]) {
        if (!value) continue
        const item = element('div', '')
        item.append(element('dt', label), element('dd', value))
        guidance.append(item)
      }
      if (guidance.children.length) card.append(guidance)
      card.append(content)
    }
    return card
  }

  fetch('./' + (newsDirectory ? '../' : '') + 'api/public/posts').then(response => {
    if (!response.ok) throw new Error()
    return response.json()
  }).then(posts => {
    if (newsDirectory) {
      const category = newsControls.querySelector('[aria-pressed="true"]')?.dataset.newsFilter
      const cards = posts.map(post => {
        const card = postCard(post, false)
        card.hidden = Boolean(category && category !== post.category)
        return card
      })
      newsDirectory.prepend(...cards)
      const target = cards.find(card => location.hash === '#' + card.id && !card.hidden)
      if (target) {
        target.querySelector('details').open = true
        target.scrollIntoView()
      }
    } else {
      newsOverview.prepend(...posts.slice(0, 3).map(post => postCard(post, true)))
      while (newsOverview.children.length > 3) newsOverview.lastElementChild.remove()
    }
  }).catch(() => {
    if (newsDirectory) newsDirectory.before(element('p', 'Chưa tải được bài viết mới. Bố mẹ xem các điểm tin có sẵn bên dưới.', 'notice'))
  })
}

document.querySelector('[data-print]')?.addEventListener('click', () => window.print())

// Gói ôn trên trang chủ: chọn cấp học của con.
const levelTabs = document.querySelector('[data-level-tabs]')
if (levelTabs) {
  const showLevel = level => {
    levelTabs.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.level === level)))
    document.querySelectorAll('[data-level-group]').forEach(group => { group.hidden = group.dataset.levelGroup !== level })
  }
  levelTabs.addEventListener('click', event => { if (event.target.dataset.level) showLevel(event.target.dataset.level) })
  levelTabs.hidden = false
  showLevel('thpt')
}
