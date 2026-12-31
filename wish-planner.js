const planButton = document.querySelector('#plan')
const planner = document.querySelector('#choices')
const wishForm = planner.querySelector('form')
const wishList = document.querySelector('#wish-list')
const wishTemplate = document.querySelector('#wish-template')
const wishCount = document.querySelector('#wish-count')
const wishStatus = document.querySelector('#wish-status')
const planFeedback = document.querySelector('#plan-feedback')
const wishNotes = document.querySelector('#wish-notes')
const addWishButton = planner.querySelector('[data-add-wish]')
const storageKey = 'choices-v2'
const maxWishes = 15
const fieldLimits = { major: 140, majorCode: 24, school: 160, schoolCode: 16, method: 120, combination: 12 }
let changed = false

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
}

function addWish(values = {}, focus = false) {
  if (wishList.children.length >= maxWishes) return null
  const row = wishTemplate.content.firstElementChild.cloneNode(true)
  for (const [key, limit] of Object.entries(fieldLimits)) {
    row.querySelector('[name="' + key + '"]').value = typeof values[key] === 'string' ? values[key].slice(0, limit) : ''
  }
  wishList.append(row)
  if (focus) row.querySelector('[name="major"]').focus()
  return row
}

function readWishes() {
  return [...wishList.children].map(row => Object.fromEntries(
    [...row.querySelectorAll('input')].map(input => [input.name, input.value.trim()])
  )).filter(item => Object.values(item).some(Boolean))
}

function openPlan() {
  if (planner.open) return
  planFeedback.textContent = ''
  planner.showModal()
  const url = new URL(location.href)
  const major = url.searchParams.get('nganh')?.trim()
  const school = url.searchParams.get('truong')?.trim()
  if (major || school) {
    const values = major
      ? { major, combination: url.searchParams.get('to-hop') || '' }
      : { school, schoolCode: url.searchParams.get('ma-truong') || '' }
    const rows = [...wishList.children]
    const same = rows.find(row => Object.entries(values).every(([key, value]) =>
      row.querySelector('[name="' + key + '"]').value === value.slice(0, fieldLimits[key])))
    const complementary = rows.filter(row => {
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
        wishStatus.textContent = row.querySelector('[name="major"]').value && row.querySelector('[name="school"]').value
          ? 'Đã ghép ngành và trường vào cùng một nguyện vọng. Kiểm tra phương thức rồi lưu.'
          : major ? 'Đã điền ngành và tổ hợp. Thêm trường rồi lưu danh sách.' : 'Đã điền tên và mã trường. Thêm ngành rồi lưu danh sách.'
      }
      row.querySelector(major ? '[name="school"]' : '[name="major"]').focus()
    } else {
      wishStatus.textContent = 'Phiếu đã đủ 15 nguyện vọng. Xóa một dòng nếu muốn thêm mục này.'
    }
    url.searchParams.delete('nganh')
    url.searchParams.delete('to-hop')
    url.searchParams.delete('truong')
    url.searchParams.delete('ma-truong')
    history.replaceState(null, '', url)
  } else {
    wishList.querySelector('input')?.focus()
  }
  updateOrder()
}

try {
  const data = localStorage.getItem(storageKey)
  const saved = data ? JSON.parse(data) : null
  if (Array.isArray(saved?.items)) {
    for (const item of saved.items.slice(0, maxWishes)) if (item && typeof item === 'object') addWish(item)
  }
  const notes = typeof saved?.notes === 'string' ? saved.notes : localStorage.getItem('choices') || ''
  wishForm.elements.notes.value = notes
  wishNotes.open = Boolean(notes)
} catch {
  wishStatus.textContent = 'Chưa đọc được dữ liệu đã lưu. Bố mẹ vẫn có thể soạn và xuất CSV.'
}
if (!wishList.children.length) addWish()
updateOrder()

planButton.addEventListener('click', openPlan)
planner.querySelector('[data-close-plan]').addEventListener('click', () => planner.close())
if (location.hash === '#plan') openPlan()
window.addEventListener('hashchange', () => {
  if (location.hash === '#plan') openPlan()
})
planner.addEventListener('close', () => {
  if (changed) planFeedback.textContent = 'Danh sách có thay đổi chưa lưu.'
  planButton.focus({ preventScroll: true })
})
addWishButton.addEventListener('click', () => {
  if (addWish({}, true)) changed = true
  updateOrder()
})
wishForm.addEventListener('input', () => { changed = true })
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
})

wishForm.addEventListener('submit', event => {
  event.preventDefault()
  try {
    localStorage.setItem(storageKey, JSON.stringify({ items: readWishes(), notes: wishForm.elements.notes.value }))
    changed = false
    wishStatus.textContent = 'Đã lưu danh sách trên thiết bị này.'
  } catch {
    wishStatus.textContent = 'Chưa lưu được trên thiết bị. Bố mẹ xuất CSV để giữ danh sách.'
  }
})

function csvCell(value) {
  const text = String(value)
  const safe = /^[\s\u0000-\u001f]*[=+@-]|^[\r\n\t]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

planner.querySelector('[data-export-wishes]').addEventListener('click', () => {
  const rows = [['Thứ tự', 'Ngành', 'Mã ngành', 'Trường', 'Mã trường', 'Phương thức', 'Tổ hợp', 'Ghi chú']]
  readWishes().forEach((wish, index) => {
    rows.push([index + 1, ...Object.keys(fieldLimits).map(key => wish[key]), ''])
  })
  const notes = wishForm.elements.notes.value.trim()
  if (notes) rows.push(['', '', '', '', '', '', '', notes])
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
