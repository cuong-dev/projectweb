// Form đăng ký tư vấn và các ô chọn nhỏ trên trang.
(() => {
  const root = new URL('./', document.currentScript.src)
  const params = new URLSearchParams(location.search)

  for (const form of document.querySelectorAll('[data-lead-form]')) {
    const status = form.querySelector('.lead-status')
    const button = form.querySelector('[type="submit"]')
    const need = params.get('nhu-cau')
    if ([...form.elements.need.options].some(option => option.value === need)) form.elements.need.value = need
    if (params.get('noi-dung')) form.elements.topic.value = params.get('noi-dung').slice(0, 120)

    function report(text, state, offerZalo = false) {
      status.dataset.state = state
      status.textContent = text
      if (!offerZalo) return
      const link = document.createElement('a')
      link.href = form.dataset.zalo
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = 'Nhắn Zalo cho mình'
      status.append(' ', link)
    }

    form.elements.phone.addEventListener('input', event => event.target.setCustomValidity(''))
    form.addEventListener('submit', async event => {
      event.preventDefault()
      const fields = Object.fromEntries(new FormData(form))
      fields.consent = form.elements.consent.checked
      if (!/^(0|84)\d{9}$/.test(fields.phone.replace(/\D/g, ''))) {
        form.elements.phone.setCustomValidity('Bố mẹ kiểm tra lại số điện thoại, gồm 10 chữ số.')
        form.elements.phone.reportValidity()
        return
      }
      button.disabled = true
      report('Đang gửi…', 'busy')
      try {
        const response = await fetch(new URL('api/public/leads', root), {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields), signal: AbortSignal.timeout(12_000)
        })
        const result = await response.json().catch(() => null)
        if (!result) throw new Error()
        if (!response.ok) {
          report(result.error, 'error', true)
          return
        }
        form.reset()
        report('Đã nhận thông tin. Mình sẽ liên hệ trong 1 ngày. Bố mẹ không cần gửi giấy tờ của con.', 'done')
        document.querySelectorAll('[data-unlock]').forEach(link => { link.hidden = false })
        document.querySelectorAll('[data-locked]').forEach(link => { link.hidden = true })
      } catch {
        report('Chưa gửi được yêu cầu, thông tin chưa được lưu.', 'error', true)
      } finally {
        button.disabled = false
      }
    })
  }

  const homeSearch = document.querySelector('[data-home-search]')
  homeSearch?.addEventListener('submit', event => {
    event.preventDefault()
    const text = homeSearch.querySelector('input').value.trim()
    document.querySelector('#search').click()
    const field = document.querySelector('#site-search input')
    field.value = text
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })

  const province = document.querySelector('[data-province-lookup]')
  province?.addEventListener('change', () => {
    const output = document.querySelector('[data-province-result]')
    const url = province.selectedOptions[0].dataset.url
    output.textContent = !province.value ? 'Bảng điểm theo trường đang được đối chiếu với từng Sở GD&ĐT.'
      : `Mình chưa có bảng điểm đã đối chiếu của ${province.value}. ` + (url ? 'Bố mẹ xem tại ' : `Bố mẹ xem trên web Sở GD&ĐT ${province.value}.`)
    if (!url) return
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener'
    link.textContent = `cổng Sở GD&ĐT ${province.value}`
    output.append(link, '.')
  })

  const packageFilter = document.querySelector('[data-package-filter]')
  if (packageFilter) {
    const [grade, group] = packageFilter.querySelectorAll('select')
    const sections = [...document.querySelectorAll('[data-package-group]')]
    const filter = () => {
      let count = 0
      for (const section of sections) {
        let shown = 0
        for (const item of section.querySelectorAll('[data-grades]')) {
          item.hidden = Boolean(grade.value && !item.dataset.grades.split(' ').includes(grade.value))
          if (!item.hidden) shown++
        }
        section.hidden = !shown || Boolean(group.value && group.value !== section.dataset.packageGroup)
        if (!section.hidden) count += shown
      }
      packageFilter.querySelector('output').textContent = count ? `${count} gói phù hợp` : 'Chưa có gói đúng lựa chọn này. Bố mẹ nhắn mình để hỏi thêm.'
    }
    packageFilter.addEventListener('change', filter)
    packageFilter.hidden = false
    filter()
  }

  const topics = document.querySelector('[data-topic-filter]')
  if (topics) {
    topics.hidden = false
    topics.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button) return
      topics.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)))
      document.querySelectorAll('[data-topic-group]').forEach(section => { section.hidden = Boolean(button.dataset.topic && section.id !== button.dataset.topic) })
    })
  }
})()
