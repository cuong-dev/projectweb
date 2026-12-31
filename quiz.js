// Chấm bài luyện ngay trên máy, không gửi kết quả đi đâu.
const quiz = document.querySelector('[data-quiz]')
const quizResult = quiz.querySelector('[data-quiz-result]')
const questions = [...quiz.querySelectorAll('[data-answer]')]
quiz.addEventListener('submit', event => {
  event.preventDefault()
  let right = 0
  let empty = 0
  for (const question of questions) {
    const picked = question.querySelector('input:checked')
    const correct = picked?.value === question.dataset.answer
    if (correct) right++
    if (!picked) empty++
    question.dataset.state = correct ? 'right' : picked ? 'wrong' : 'empty'
    question.querySelector('[data-explain]').hidden = false
    question.querySelectorAll('label').forEach(label => label.classList.toggle('is-answer', label.querySelector('input').value === question.dataset.answer))
  }
  quizResult.querySelector('strong').textContent = `${right}/${questions.length} câu đúng`
  quizResult.querySelector('span').textContent = right === questions.length ? 'Con nắm chắc phần này rồi.'
    : `${empty ? `Còn ${empty} câu chưa chọn. ` : ''}Con đọc lời giải ở các câu chưa đúng, rồi làm lại sau vài ngày.`
  quizResult.hidden = false
  quizResult.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})
quiz.addEventListener('reset', () => {
  quizResult.hidden = true
  for (const question of questions) {
    delete question.dataset.state
    question.querySelector('[data-explain]').hidden = true
    question.querySelectorAll('label').forEach(label => label.classList.remove('is-answer'))
  }
  quiz.scrollIntoView()
})
