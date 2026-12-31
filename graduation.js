// Tính điểm xét tốt nghiệp THPT. Công thức: Điều 48 dự thảo Quy chế 2027, giống quy chế đang áp dụng.
const gradForm = document.querySelector('[data-graduation]')
const gradResult = document.querySelector('[data-graduation-result]')
const round2 = value => Math.round((value + Number.EPSILON) * 100) / 100
const showScore = value => value.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Trả về số, null khi để trống, NaN khi sai.
function readScore(input) {
  const text = input.value.trim().replace(',', '.')
  if (!text) return null
  return /^\d{1,2}(\.\d{1,2})?$/.test(text) && Number(text) <= 10 ? Number(text) : NaN
}

// Có điểm từng môn thì trung bình năm được tính thay cho ô nhập tay.
const yearMarks = [...gradForm.querySelectorAll('[data-year-mark]')]
function fillYears() {
  let valid = true
  for (const name of ['year10', 'year11', 'year12']) {
    const inputs = yearMarks.filter(input => input.dataset.yearMark === name)
    const marks = inputs.map(readScore)
    inputs.forEach((input, index) => input.setAttribute('aria-invalid', String(Number.isNaN(marks[index]))))
    if (marks.some(Number.isNaN)) valid = false
    const known = marks.filter(value => value !== null && !Number.isNaN(value))
    const target = gradForm.elements[name]
    if (known.length) target.value = String(round2(known.reduce((sum, value) => sum + value, 0) / known.length)).replace('.', ',')
    else if (target.readOnly) target.value = ''
    target.readOnly = known.length > 0
  }
  return valid
}

function calculate() {
  const yearsValid = fillYears()
  const exempt = gradForm.elements.exempt.checked
  const last = gradForm.elements.exam4
  last.disabled = exempt
  last.closest('label').hidden = exempt
  const years = ['year10', 'year11', 'year12'].map(name => gradForm.elements[name])
  const exams = ['exam1', 'exam2', 'exam3', ...(exempt ? [] : ['exam4'])].map(name => gradForm.elements[name])
  const all = [...years, ...exams]
  const values = all.map(readScore)
  all.forEach((input, index) => input.setAttribute('aria-invalid', String(Number.isNaN(values[index]))))
  gradResult.dataset.state = ''
  if (!yearsValid || values.some(Number.isNaN)) return show('Có ô chưa đúng', 'Điểm từ 0 đến 10, ví dụ 7,25.')
  const missing = values.filter(value => value === null).length
  if (missing) return show('Còn thiếu ' + missing + ' ô điểm', 'Con có thể nhập điểm dự kiến.')

  const [y10, y11, y12] = values
  const examScores = values.slice(3)
  const study = round2((y10 + y11 * 2 + y12 * 3) / 6)
  const bonus = Number(gradForm.elements.bonus.value)
  const priority = Number(gradForm.elements.priority.value)
  const exam = examScores.reduce((sum, value) => sum + value, 0) / examScores.length
  const total = round2((exam + bonus / 4 + study) / 2 + priority)
  const failed = examScores.some(value => value <= 1)
  const detail = `Trung bình bài thi ${showScore(exam)}. Trung bình ba năm học ${showScore(study)}.`
  gradResult.dataset.state = failed || total < 5 ? 'low' : 'pass'
  show(`${showScore(total)} điểm`, failed ? `Có môn thi từ 1,0 điểm trở xuống nên con chưa đủ điều kiện tốt nghiệp. ${detail}`
    : total < 5 ? `Con còn thiếu ${showScore(round2(5 - total))} điểm để đạt mức 5,0. ${detail}`
      : `Đạt mức tốt nghiệp (từ 5,0). ${detail}`)
}
function show(title, text) {
  gradResult.querySelector('strong').textContent = title
  gradResult.querySelector('span').textContent = text
}
gradForm.addEventListener('input', calculate)
gradForm.addEventListener('submit', event => event.preventDefault())
gradForm.addEventListener('reset', () => setTimeout(calculate))
calculate()
