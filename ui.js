const nav = document.querySelector('#nav')
const toggle = document.querySelector('#toggle')
const header = document.querySelector('header')
const groups = [...nav.querySelectorAll('details')]
const mobile = matchMedia('(max-width: 1040px)')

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
  const page = document.querySelector('main')
  const homeSections = { "#tin": 0, "#timeline": 0, "#cong-cu": 1, "#diem-chuan": 2, "#dang-ky": 3, "#video": 4, "#khoa-hoc": 4, "#about": 5 }
  const section = page.classList.contains('inner') ? 0 : homeSections[location.hash]
  groups.forEach((group, index) => group.classList.toggle('current-section', index === section))
  for (const link of nav.querySelectorAll('a')) {
    const url = new URL(link.href)
    if (url.pathname === location.pathname && url.hash === location.hash) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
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

const search = document.querySelector('#search-dialog')
const searchButton = document.querySelector('#search')
const searchInput = search.querySelector('input')
const searchStatus = search.querySelector('output')
const searchLinks = [...search.querySelectorAll('a')]

function filterLinks() {
  const query = normalize(searchInput.value)
  let count = 0
  for (const link of searchLinks) {
    link.hidden = !normalize(link.textContent).includes(query)
    if (!link.hidden) count++
  }
  searchStatus.textContent = query ? (count ? count + ' kết quả' : 'Không tìm thấy mục phù hợp.') : ''
}

searchButton.addEventListener('click', () => {
  setMenu(false)
  searchInput.value = ''
  filterLinks()
  search.showModal()
  searchInput.focus()
})
search.querySelector('#close').addEventListener('click', () => search.close())
searchInput.addEventListener('input', filterLinks)
search.addEventListener('click', event => {
  if (event.target.closest('a')) search.close()
})

const schoolFilter = document.querySelector('#filter')
if (schoolFilter) {
  const sections = [...document.querySelectorAll('[data-school-group]')].map(section => ({
    element: section,
    schools: [...section.querySelectorAll('.school')].map(card => ({
      element: card,
      name: normalize(card.querySelector('h3').textContent),
      code: normalize(card.querySelector('small').textContent),
      region: normalize(card.querySelector('small').textContent.split(',').at(-1))
    }))
  }))
  const status = document.querySelector('#school-results')
  const region = document.querySelector('#region')
  const requestedRegion = new URLSearchParams(location.search).get('vung')
  if ([...region.options].some(option => option.value === requestedRegion)) region.value = requestedRegion

  function filterSchools() {
    const query = normalize(schoolFilter.value)
    const selectedRegion = normalize(region.value)
    let count = 0
    for (const group of sections) {
      let groupCount = 0
      for (const school of group.schools) {
        const matches = (!selectedRegion || school.region === selectedRegion)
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
  filterSchools()
}

const courseButtons = [...document.querySelectorAll('.tabs button')]
if (courseButtons.length) {
  const courses = [...document.querySelectorAll('.courses article')]
  const groupsByLevel = [[0, 1, 2, 3], [4, 5, 1], [6, 7]]
  function showCourses(level) {
    courseButtons.forEach((button, index) => {
      button.classList.toggle('active', index === level)
      button.setAttribute('aria-pressed', String(index === level))
    })
    courses.forEach((course, index) => { course.hidden = !groupsByLevel[level].includes(index) })
  }
  courseButtons.forEach((button, index) => button.addEventListener('click', () => showCourses(index)))
  showCourses(0)
}

const plan = document.querySelector('#plan')
if (plan) {
  const panel = document.querySelector('#choices')
  const field = panel.querySelector('textarea')
  const status = panel.querySelector('output')
  const storageKey = 'choices'
  panel.querySelector('[data-close-plan]').addEventListener('click', () => panel.close())
  plan.addEventListener('click', () => {
    try {
      field.value = localStorage.getItem(storageKey) ?? field.value
      status.textContent = ''
    } catch {
      status.textContent = 'Trình duyệt đang chặn lưu trên thiết bị này.'
    }
    panel.showModal()
  })
  panel.querySelector('form').addEventListener('submit', event => {
    event.preventDefault()
    try {
      localStorage.setItem(storageKey, field.value)
      panel.close()
    } catch {
      status.textContent = 'Chưa lưu được. Bạn có thể sao chép danh sách trước khi đóng.'
    }
  })
}

document.documentElement.classList.add('js-ready')

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const sections = document.querySelectorAll('.home .band > h2, .home .feature, .home .lookup .paper')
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
