// Lọc bảng điểm chuẩn theo tên ngành, trường và phương thức.
const scorePanel = document.querySelector('[data-score-filter]')
const scoreQuery = scorePanel.querySelector('input')
const [scoreSchool, scoreMethod, scoreSort] = scorePanel.querySelectorAll('select')
const scoreBody = document.querySelector('[data-score-table] tbody')
const scoreRows = [...scoreBody.rows]
const plainText = text => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim()
const formatMark = value => value === null ? '–' : value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
scoreRows.forEach(row => {
  row.scores = JSON.parse(row.dataset.scores)
  row.search = plainText(row.dataset.text)
})

function updateScores() {
  const words = plainText(scoreQuery.value).split(' ').filter(Boolean)
  const method = scoreMethod.value
  document.querySelectorAll('[data-pick-school]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pickSchool === scoreSchool.value)))
  let shown = 0
  for (const row of scoreRows) {
    const marks = row.scores[method]
    row.hidden = !marks.length || Boolean(scoreSchool.value && row.dataset.school !== scoreSchool.value) || !words.every(word => row.search.includes(word))
    if (!marks.length) continue
    if (!row.hidden) shown++
    row.querySelectorAll('[data-year]').forEach((cell, index) => { cell.textContent = formatMark(marks[index]) })
    const change = marks[1] === null || marks[2] === null ? null : Math.round((marks[2] - marks[1]) * 100) / 100
    const trend = row.querySelector('[data-trend]')
    trend.dataset.trend = !change ? 'flat' : change > 0 ? 'up' : 'down'
    trend.textContent = change === null ? 'Mới' : change === 0 ? 'Bằng' : (change > 0 ? '▲ ' : '▼ ') + formatMark(Math.abs(change))
    const link = row.querySelector('a')
    const url = new URL(link.href)
    url.searchParams.set('diem-chuan', formatMark(marks[2]))
    url.searchParams.set('phuong-thuc', method === 'tsa' ? 'TSA' : 'Điểm thi tốt nghiệp')
    link.href = url
  }
  const order = scoreSort.value === 'thap' ? 1 : -1
  scoreBody.append(...[...scoreRows].sort((a, b) => order * ((a.scores[method][2] ?? 0) - (b.scores[method][2] ?? 0))))
  scorePanel.querySelector('output').textContent = shown ? `${shown} ngành, điểm năm 2026 so với 2025` : 'Chưa có ngành này trong bảng. Bố mẹ thử từ ngắn hơn hoặc nhắn mình.'
}
const scoreParams = new URLSearchParams(location.search)
scoreQuery.value = scoreParams.get('q') || ''
if ([...scoreSchool.options].some(option => option.value === scoreParams.get('truong'))) scoreSchool.value = scoreParams.get('truong')
scorePanel.hidden = false
const schoolCards = document.querySelector('.school-cards')
schoolCards.hidden = false
schoolCards.addEventListener('click', event => {
  const button = event.target.closest('[data-pick-school]')
  if (!button) return
  scoreSchool.value = scoreSchool.value === button.dataset.pickSchool ? '' : button.dataset.pickSchool
  updateScores()
})
scorePanel.addEventListener('input', updateScores)
updateScores()
