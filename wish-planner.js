const planner = document.querySelector('#choices')
const wishForm = planner.querySelector('form')
const wishList = document.querySelector('#wish-list')
const wishTemplate = document.querySelector('#wish-template')
const wishCount = document.querySelector('#wish-count')
const wishStatus = document.querySelector('#wish-status')
const wishNotes = document.querySelector('#wish-notes')
const addWishButton = planner.querySelector('[data-add-wish]')
const storageKey = 'choices-v2'
const maxWishes = 15
const fieldLimits = { major: 140, majorCode: 24, school: 160, schoolCode: 16, method: 120, combination: 12, double: 8, score: 7, cutoff: 7 }
let changed = false

const levels = { safe: 'An toàn', fit: 'Vừa sức', risky: 'Mạo hiểm', hard: 'Rất khó' }
const toScore = text => /^\d{1,4}([.,]\d{1,2})?$/.test(text.trim()) ? Number(text.trim().replace(',', '.')) : null
// Mức tham khảo, tính trên thang 30. Điểm lớn hơn 30 được hiểu là TSA (100), HSA (150), V-ACT (1.200) hoặc SAT (1.600).
function wishLevel(wish) {
  const score = toScore(wish.score)
  const cutoff = toScore(wish.cutoff)
  if (score === null || !cutoff) return ''
  const scale = [30, 100, 150, 1200, 1600].find(limit => Math.max(score, cutoff) <= limit)
  if (!scale) return ''
  const gap = Math.round((score - cutoff) * 30 / scale * 100) / 100
  return gap >= 1.5 ? 'safe' : gap >= 0 ? 'fit' : gap >= -1.5 ? 'risky' : 'hard'
}

// Điểm con nhập một lần, dùng cho mọi nguyện vọng xét điểm thi tốt nghiệp.
const scorePanel = document.querySelector('#wish-scores')
const subjectInputs = [...scorePanel.querySelectorAll('[data-subject]')]
const [areaSelect, groupSelect] = scorePanel.querySelectorAll('select')
const combos = {
  A00: ['toan', 'li', 'hoa'], A01: ['toan', 'li', 'anh'], A02: ['toan', 'li', 'sinh'],
  B00: ['toan', 'hoa', 'sinh'], B08: ['toan', 'sinh', 'anh'],
  C00: ['van', 'su', 'dia'], C01: ['van', 'toan', 'li'], C02: ['van', 'toan', 'hoa'], C03: ['van', 'toan', 'su'], C04: ['van', 'toan', 'dia'],
  D01: ['toan', 'van', 'anh'], D07: ['toan', 'hoa', 'anh'], D09: ['toan', 'su', 'anh'], D10: ['toan', 'dia', 'anh'],
  D14: ['van', 'su', 'anh'], D15: ['van', 'dia', 'anh'], X06: ['toan', 'li', 'tin'], X26: ['toan', 'tin', 'anh']
}
const toHundredth = value => Math.round((value + Number.EPSILON) * 100) / 100
const formatScore = value => value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })

function subjectMarks() {
  const marks = {}
  for (const input of subjectInputs) {
    const text = input.value.trim()
    const value = toScore(text)
    const valid = !text || (value !== null && value <= 10)
    input.setAttribute('aria-invalid', String(!valid))
    if (text && valid) marks[input.dataset.subject] = value
  }
  return marks
}
// Tổng ba môn trên thang 30, cộng ưu tiên. Từ 22,5 điểm, mức ưu tiên giảm dần theo quy chế.
function comboScore(code, double, marks) {
  const subjects = combos[code.trim().toUpperCase()]
  if (!subjects || subjects.some(subject => marks[subject] === undefined)) return null
  let total = subjects.reduce((sum, subject) => sum + marks[subject], 0)
  if (double) {
    if (!subjects.includes(double)) return null
    total = (total + marks[double]) * 3 / 4
  }
  const priority = Number(areaSelect.value) + Number(groupSelect.value)
  return toHundredth(total + toHundredth(total >= 22.5 ? priority * (30 - total) / 7.5 : priority))
}
function fillScores(typing) {
  const marks = subjectMarks()
  for (const row of wishList.children) {
    const value = name => row.querySelector('[name="' + name + '"]')
    const input = value('score')
    // Đang gõ vào ô điểm thì không điền đè.
    if (input === typing || (input.value.trim() && input.value !== row.dataset.auto)) continue
    const method = value('method').value.trim()
    const result = !method || /tốt nghiệp|thpt/i.test(method) ? comboScore(value('combination').value, value('double').value, marks) : null
    input.value = result === null ? '' : formatScore(result)
    row.dataset.auto = input.value
  }
  const best = Object.keys(combos).map(code => [code, comboScore(code, '', marks)]).filter(([, total]) => total !== null).sort((a, b) => b[1] - a[1])
  scorePanel.querySelector('ul').replaceChildren(...best.map(([code, total]) => {
    const item = document.createElement('li')
    item.append(Object.assign(document.createElement('strong'), { textContent: code }), ' ' + formatScore(total))
    return item
  }))
  scorePanel.querySelector('output').textContent = subjectInputs.some(input => input.getAttribute('aria-invalid') === 'true') ? 'Có môn chưa đúng. Điểm từ 0 đến 10.'
    : best.length ? 'Điểm theo tổ hợp, đã cộng ưu tiên:' : 'Nhập ít nhất ba môn để xem điểm từng tổ hợp.'
}

function updateLevels(typing) {
  fillScores(typing)
  for (const row of wishList.children) {
    const level = wishLevel({ score: row.querySelector('[name="score"]').value, cutoff: row.querySelector('[name="cutoff"]').value })
    const badge = row.querySelector('[data-wish-level]')
    badge.hidden = !level
    badge.dataset.level = level
    badge.textContent = levels[level] || ''
  }
}

function reviewWishes() {
  const wishes = [...wishList.children].map((row, index) => ({ number: index + 1, ...Object.fromEntries([...row.querySelectorAll('input, select')].map(input => [input.name, input.value.trim()])) }))
    .filter(wish => wish.major || wish.school || wish.score || wish.cutoff).map(wish => ({ ...wish, level: wishLevel(wish) }))
  const names = items => items.map(item => 'NV' + item.number).join(', ')
  const notes = []
  if (!wishes.length) return ['Phiếu đang trống. Ghi ít nhất một ngành và trường trước.']
  const seen = new Map()
  for (const wish of wishes) {
    if (!wish.major && !wish.majorCode) continue
    const key = [wish.majorCode || wish.major, wish.schoolCode || wish.school].join('|').toLowerCase()
    if (seen.has(key)) notes.push(`NV${seen.get(key)} và NV${wish.number} đang trùng ngành và trường. Giữ một dòng là đủ.`)
    else seen.set(key, wish.number)
  }
  const missing = wishes.filter(wish => !wish.level)
  const rated = wishes.filter(wish => wish.level)
  if (missing.length) notes.push(`${names(missing)} chưa so được. Nhập điểm của con và điểm chuẩn năm trước, cùng một thang điểm.`)
  if (rated.length) {
    const safe = rated.filter(wish => wish.level === 'safe')
    const tough = rated.filter(wish => ['risky', 'hard'].includes(wish.level))
    if (!safe.length) notes.push('Phiếu chưa có nguyện vọng an toàn. Thêm một, hai ngành con vẫn muốn học và điểm chuẩn thấp hơn.')
    if (tough.length > rated.length / 2) notes.push(`Hơn nửa phiếu đang mạo hiểm hoặc rất khó: ${names(tough)}.`)
    const blocked = safe.length ? rated.filter(wish => wish.number > safe[0].number) : []
    if (blocked.length) notes.push(`${names(blocked)} đứng dưới NV${safe[0].number} đang an toàn. Đỗ NV${safe[0].number} là hệ thống dừng, nên ngành nào con thích hơn thì đưa lên trên.`)
    if (!notes.length) notes.push('Phiếu có đủ mức khó và mức an toàn. Bố mẹ đối chiếu lại mã ngành với đề án 2027 của trường.')
  }
  return notes
}

// Gợi ý: khó hơn lên trước, chắc đỗ xuống cuối, cùng mức thì giữ thứ tự con đã chọn.
const levelOrder = { hard: 0, risky: 1, fit: 2, '': 2, safe: 3 }
const levelOfRow = row => row.querySelector('[data-wish-level]').dataset.level || ''
let previousRows = null
function suggestOrder() {
  const rows = [...wishList.children]
  const sorted = [...rows].sort((a, b) => levelOrder[levelOfRow(a)] - levelOrder[levelOfRow(b)])
  const differs = sorted.some((row, index) => row !== rows[index])
  const box = document.querySelector('#wish-suggestion')
  box.hidden = !differs
  if (!differs) return
  box.querySelector('ol').replaceChildren(...sorted.map(row => {
    const text = name => row.querySelector('[name="' + name + '"]').value.trim()
    const level = levels[levelOfRow(row)]
    return Object.assign(document.createElement('li'), { textContent: [text('major') || 'Chưa ghi ngành', text('school'), level].filter(Boolean).join(' · ') })
  }))
  box.querySelector('button').onclick = () => {
    previousRows = rows
    wishList.append(...sorted)
    changed = true
    updateOrder()
    saveWishes('')
    wishStatus.textContent = 'Đã xếp theo gợi ý. '
    const undo = Object.assign(document.createElement('button'), { type: 'button', className: 'ghost', textContent: 'Hoàn tác' })
    undo.addEventListener('click', () => {
      wishList.append(...previousRows.filter(row => row.isConnected))
      updateOrder()
      saveWishes('')
      wishStatus.textContent = 'Đã trả lại thứ tự cũ.'
    })
    wishStatus.append(undo)
    wishStatus.scrollIntoView({ block: 'center' })
  }
}
const wishReview = document.querySelector('#wish-review')
planner.querySelector('[data-review-wishes]').addEventListener('click', () => {
  wishReview.querySelector('ul').replaceChildren(...reviewWishes().map(text => Object.assign(document.createElement('li'), { textContent: text })))
  suggestOrder()
  wishReview.hidden = false
  wishReview.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})

function updateOrder() {
  const rows = [...wishList.children]
  rows.forEach((row, index) => {
    const number = index + 1
    row.querySelector('[data-wish-number]').textContent = `Nguyện vọng ${number}`
    const up = row.querySelector('[data-move="-1"]')
    const down = row.querySelector('[data-move="1"]')
    up.disabled = index === 0
    down.disabled = number === rows.length
    up.setAttribute('aria-label', `Đưa nguyện vọng ${number} lên`)
    down.setAttribute('aria-label', `Đưa nguyện vọng ${number} xuống`)
    row.querySelector('[data-remove-wish]').setAttribute('aria-label', `Xóa nguyện vọng ${number}`)
  })
  wishCount.textContent = `${rows.length}/${maxWishes} nguyện vọng`
  addWishButton.disabled = rows.length >= maxWishes
  updateLevels()
  document.querySelector('#wish-review').hidden = true
}

function addWish(values = {}, focus = false) {
  if (wishList.children.length >= maxWishes) return null
  const row = wishTemplate.content.firstElementChild.cloneNode(true)
  for (const [key, limit] of Object.entries(fieldLimits)) {
    row.querySelector('[name="' + key + '"]').value = typeof values[key] === 'string' ? values[key].slice(0, limit) : ''
  }
  row.dataset.auto = typeof values.auto === 'string' ? values.auto : ''
  wishList.append(row)
  if (focus) row.querySelector('[name="major"]').focus()
  return row
}

function readWishes(withAuto = false) {
  return [...wishList.children].map(row => ({
    ...Object.fromEntries([...row.querySelectorAll('input, select')].map(input => [input.name, input.value.trim()])),
    ...(withAuto && row.dataset.auto ? { auto: row.dataset.auto } : {})
  })).filter(item => Object.values(item).some(Boolean))
}

const subjectName = key => subjectInputs.find(input => input.dataset.subject === key)?.dataset.label || ''
// Chọn ngành trong danh sách gợi ý thì điền luôn mã, trường và điểm chuẩn.
function fillKnownMajor(input) {
  const option = [...document.querySelectorAll('#known-majors option')].find(item => item.value === input.value)
  if (!option) return
  const row = input.closest('.wish-row')
  const [major, majorCode, school, schoolCode, combination, cutoff] = JSON.parse(option.dataset.fill)
  for (const [key, value] of Object.entries({ major, majorCode, school, schoolCode, combination, cutoff, method: 'Điểm thi tốt nghiệp' })) row.querySelector('[name="' + key + '"]').value = value
}

function openPlan() {
  const url = new URL(location.href)
  const major = url.searchParams.get('nganh')?.trim()
  const school = url.searchParams.get('truong')?.trim()
  if (major || school) {
    const values = major && school
      ? { major, majorCode: url.searchParams.get('ma-nganh') || '', school, schoolCode: url.searchParams.get('ma-truong') || '', method: url.searchParams.get('phuong-thuc') || '', combination: url.searchParams.get('to-hop') || '', cutoff: url.searchParams.get('diem-chuan') || '' }
      : major
      ? { major, combination: url.searchParams.get('to-hop') || '' }
      : { school, schoolCode: url.searchParams.get('ma-truong') || '' }
    const rows = [...wishList.children]
    const same = rows.find(row => Object.entries(values).every(([key, value]) =>
      row.querySelector('[name="' + key + '"]').value === value.slice(0, fieldLimits[key])))
    const complementary = major && school ? [] : rows.filter(row => {
      const inputValue = key => row.querySelector('[name="' + key + '"]').value.trim()
      return major ? inputValue('school') && !inputValue('major') && !inputValue('majorCode') && !inputValue('combination')
        : inputValue('major') && !inputValue('school') && !inputValue('schoolCode')
    })
    const blank = rows.find(row => [...row.querySelectorAll('input')].every(input => !input.value.trim()))
    const target = complementary.length === 1 ? complementary[0] : blank
    const row = same || target || addWish(values)
    if (row) {
      if (target && row === target && !same) {
        for (const [key, value] of Object.entries(values)) row.querySelector('[name="' + key + '"]').value = value.slice(0, fieldLimits[key])
      }
      if (!same) {
        changed = true
        wishStatus.textContent = major && school ? 'Đã điền ngành, trường và điểm chuẩn. Nhập điểm của con để xem mức an toàn.'
          : row.querySelector('[name="major"]').value && row.querySelector('[name="school"]').value
          ? 'Đã ghép ngành và trường vào cùng một nguyện vọng. Kiểm tra phương thức trước khi đăng ký.'
          : major ? 'Đã điền ngành và tổ hợp. Con thêm trường nhé.' : 'Đã điền tên và mã trường. Con thêm ngành nhé.'
      }
      const field = row.querySelector(major && school ? '[name="score"]' : major ? '[name="school"]' : '[name="major"]')
      // Trình duyệt cuộn tới #plan khi tải xong và làm mất con trỏ, nên chờ tải xong mới đặt.
      const place = () => setTimeout(() => {
        row.scrollIntoView({ block: 'center' })
        field.focus({ preventScroll: true })
      }, 60)
      if (document.readyState === 'complete') place()
      else addEventListener('load', place, { once: true })
    } else {
      wishStatus.textContent = 'Phiếu đã đủ 15 nguyện vọng. Xóa một dòng nếu muốn thêm mục này.'
    }
    url.searchParams.delete('nganh')
    url.searchParams.delete('to-hop')
    url.searchParams.delete('truong')
    url.searchParams.delete('ma-truong')
    for (const key of ['ma-nganh', 'phuong-thuc', 'diem-chuan']) url.searchParams.delete(key)
    history.replaceState(null, '', url)
  } else {
    const empty = subjectInputs.every(input => !input.value) && !readWishes().length
    if (empty) subjectInputs[0].focus({ preventScroll: true })
  }
  updateOrder()
}

try {
  const data = localStorage.getItem(storageKey)
  const saved = data ? JSON.parse(data) : null
  if (Array.isArray(saved?.items)) {
    for (const item of saved.items.slice(0, maxWishes)) if (item && typeof item === 'object') addWish(item)
  }
  if (saved?.marks && typeof saved.marks === 'object') {
    for (const field of [...subjectInputs, areaSelect, groupSelect]) {
      const value = saved.marks[field.name]
      if (typeof value === 'string' && value.length < 6) field.value = value
    }
  }
  const notes = typeof saved?.notes === 'string' ? saved.notes : localStorage.getItem('choices') || ''
  wishForm.elements.notes.value = notes
  wishNotes.open = Boolean(notes)
} catch {
  wishStatus.textContent = 'Chưa đọc được dữ liệu đã lưu. Bố mẹ vẫn có thể soạn và xuất CSV.'
}
if (!wishList.children.length) addWish()
updateOrder()

if (location.hash === '#plan') openPlan()
window.addEventListener('hashchange', () => {
  if (location.hash === '#plan') openPlan()
})
// Tự lưu sau khi ngừng gõ, và lưu nốt khi rời trang.
let saveTimer = 0
function saveWishes(message = 'Đã tự lưu trên thiết bị này.') {
  clearTimeout(saveTimer)
  try {
    localStorage.setItem(storageKey, JSON.stringify({ items: readWishes(true), marks: Object.fromEntries([...subjectInputs, areaSelect, groupSelect].map(field => [field.name, field.value])), notes: wishForm.elements.notes.value }))
    changed = false
    if (message) wishStatus.textContent = message
  } catch {
    wishStatus.textContent = 'Chưa lưu được trên thiết bị. Bố mẹ xuất CSV để giữ danh sách.'
  }
}
function queueSave() {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { if (changed) saveWishes() }, 900)
}
addEventListener('pagehide', () => { if (changed) saveWishes('') })
addWishButton.addEventListener('click', () => {
  if (addWish({}, true)) changed = true
  updateOrder()
  queueSave()
})
wishForm.addEventListener('input', event => {
  if (event.target.name === 'major') fillKnownMajor(event.target)
  changed = true
  wishReview.hidden = true
  updateLevels(event.target)
  queueSave()
})
wishList.addEventListener('focusout', event => { if (event.target.name === 'score') updateLevels() })
wishList.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  const row = button.closest('.wish-row')
  if (button.hasAttribute('data-remove-wish')) {
    const next = row.nextElementSibling || row.previousElementSibling
    row.remove()
    if (next) next.querySelector('[name="major"]').focus()
    else addWishButton.focus()
  } else {
    const up = button.dataset.move === '-1'
    const neighbor = up ? row.previousElementSibling : row.nextElementSibling
    if (!neighbor) return
    if (up) neighbor.before(row)
    else neighbor.after(row)
    row.querySelector('[name="major"]').focus({ preventScroll: true })
  }
  changed = true
  updateOrder()
  queueSave()
})

wishForm.addEventListener('submit', event => {
  event.preventDefault()
  saveWishes('Đã lưu danh sách trên thiết bị này.')
})

function csvCell(value) {
  const text = String(value)
  const safe = /^[\s\u0000-\u001f]*[=+@-]|^[\r\n\t]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

planner.querySelector('[data-export-wishes]').addEventListener('click', () => {
  const rows = [['Thứ tự', 'Ngành', 'Mã ngành', 'Trường', 'Mã trường', 'Phương thức', 'Tổ hợp', 'Môn nhân đôi', 'Điểm của con', 'Điểm chuẩn năm trước', 'Mức tham khảo', 'Ghi chú']]
  readWishes().forEach((wish, index) => {
    rows.push([index + 1, ...Object.keys(fieldLimits).map(key => key === 'double' ? subjectName(wish.double) : wish[key]), levels[wishLevel(wish)] || '', ''])
  })
  const notes = wishForm.elements.notes.value.trim()
  if (notes) rows.push([...Array(11).fill(''), notes])
  if (rows.length === 1) {
    wishStatus.textContent = 'Thêm nguyện vọng hoặc ghi chú trước khi xuất.'
    return
  }
  const text = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'phieu-nguyen-vong.csv'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
  wishStatus.textContent = 'Đã xuất danh sách dạng CSV.'
})
