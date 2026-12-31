const loginPanel = document.querySelector('#login-panel')
const loginForm = document.querySelector('#login-form')
const loginMessage = document.querySelector('#login-message')
const loginButton = loginForm.querySelector('[type="submit"]')
const buttonLabel = document.querySelector('#login-button-label')
const passwordToggle = document.querySelector('#toggle-password')
const authLoading = document.querySelector('#auth-loading')
const authRetry = document.querySelector('#auth-retry')
const email = loginForm.elements.email
const password = loginForm.elements.password
const confirmPassword = loginForm.elements.confirmPassword
const setupCode = loginForm.elements.setupCode
const fieldErrors = new Map([
  [email, document.querySelector('#email-error')],
  [password, document.querySelector('#password-error')],
  [confirmPassword, document.querySelector('#confirm-error')],
  [setupCode, document.querySelector('#setup-error')]
])
const logoutButton = document.querySelector('#logout')
const adminAccount = document.querySelector('#admin-account')
const dashboard = document.querySelector('#dashboard')
const adminTitle = document.querySelector('#admin-title')
const postForm = document.querySelector('#post-form')
const postList = document.querySelector('#post-list')
const postFilter = document.querySelector('#post-filter')
const editorTitle = document.querySelector('#editor-title')
const publishedLink = document.querySelector('#published-link')
const message = document.querySelector('#admin-message')
const editorMessage = document.querySelector('#editor-message')
const sectionButtons = [...document.querySelectorAll('[data-admin-section]')]
const postsPanel = document.querySelector('#posts-panel')
const leadsPanel = document.querySelector('#leads-panel')
const leadsList = document.querySelector('#leads-list')
const leadsMessage = document.querySelector('#leads-message')
const admissionsPanel = document.querySelector('#admissions-panel')
const admissionForm = document.querySelector('#admission-form')
const admissionList = document.querySelector('#admissions-list')
const admissionMessage = document.querySelector('#admission-message')
const admissionTitle = document.querySelector('#admission-title')
const admissionState = document.querySelector('#admission-state')
const admissionFilter = document.querySelector('#admission-filter')
const admissionDraftFilter = document.querySelector('#admission-draft-filter')
const admissionResults = document.querySelector('#admission-results')
const admissionSaveState = document.querySelector('#admission-save-state')
const admissionRetry = document.querySelector('#retry-admissions')
const sectionLabels = { posts: 'Quản lý bài viết', schools: 'Đề án tuyển sinh', schedule: 'Lịch xét tuyển', leads: 'Yêu cầu tư vấn' }
const statusLabels = { draft: 'Bản nháp', published: 'Đã xuất bản', archived: 'Đã lưu trữ' }
const saveLabels = { draft: 'Lưu bản nháp', published: 'Xuất bản bài', archived: 'Lưu trữ bài' }
const formFields = ['title', 'category', 'summary', 'body', 'sourceTitle', 'sourceUrl', 'sourceStatus', 'audience', 'nextStep', 'deadline', 'status']
let posts = []
let currentPost = null
let changed = false
let localDemo = false
let currentSection = 'posts'
let admissionItems = []
let selectedAdmission = null
let admissionChanged = false
let admissionBusy = false
let postSaving = false

function showMessage(target, text = '', isError = false) {
  target.textContent = text
  target.toggleAttribute('data-error', isError)
}

async function api(endpoint, method = 'GET', payload) {
  const options = { method, cache: 'no-store' }
  if (payload !== undefined) {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(payload)
  }
  const response = await fetch('../api/admin/' + endpoint, options)
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}

function showLogin(state) {
  dashboard.hidden = true
  logoutButton.hidden = true
  adminAccount.hidden = true
  loginPanel.hidden = false
  document.title = 'Đăng nhập | Cohoahocmai.com'
  const setup = Boolean(state.setupRequired)
  document.querySelector('#auth-title').textContent = setup ? 'Tạo tài khoản quản trị' : 'Đăng nhập'
  document.querySelector('#auth-description').textContent = setup
    ? 'Thiết lập lần đầu để vào khu vực quản lý bài viết.'
    : localDemo ? 'Dùng tài khoản thử để vào khu vực quản lý bài viết.' : 'Dùng tài khoản quản trị để vào khu vực quản lý bài viết.'
  document.querySelector('#auth-identity-label').textContent = localDemo ? 'Tên đăng nhập' : 'Email'
  email.type = localDemo ? 'text' : 'email'
  email.placeholder = localDemo ? 'Nhập tên đăng nhập' : 'ten@vidu.vn'
  document.querySelector('#setup-field').hidden = !setup
  document.querySelector('#confirm-field').hidden = !setup
  document.querySelector('#password-hint').hidden = !setup
  confirmPassword.disabled = !setup
  confirmPassword.required = setup
  setupCode.disabled = !setup
  setupCode.required = setup
  password.autocomplete = setup ? 'new-password' : 'current-password'
  setPasswordVisibility(false)
  buttonLabel.textContent = setup ? 'Tạo tài khoản' : 'Đăng nhập'
  showMessage(loginMessage)
}

function setPasswordVisibility(visible) {
  password.type = visible ? 'text' : 'password'
  passwordToggle.textContent = visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
}

function setFieldError(field, text = '') {
  fieldErrors.get(field).textContent = text
  if (text) field.setAttribute('aria-invalid', 'true')
  else field.removeAttribute('aria-invalid')
}

passwordToggle.addEventListener('click', () => setPasswordVisibility(password.type === 'password'))
for (const field of fieldErrors.keys()) {
  field.addEventListener('input', () => {
    setFieldError(field)
    if (loginMessage.hasAttribute('data-error')) showMessage(loginMessage)
  })
}

function renderList() {
  const matches = posts.filter(post => !postFilter.value || post.status === postFilter.value)
  postList.replaceChildren()
  if (!matches.length) {
    const empty = document.createElement('li')
    empty.textContent = 'Chưa có bài viết trong mục này.'
    postList.append(empty)
    return
  }
  for (const post of matches) {
    const row = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-current', String(post.id === currentPost?.id))
    const title = document.createElement('strong')
    title.textContent = post.title
    const status = document.createElement('small')
    status.textContent = statusLabels[post.status]
    button.append(title, status)
    button.addEventListener('click', () => choosePost(post))
    row.append(button)
    postList.append(row)
  }
}

function updateSaveLabel() {
  postForm.querySelector('button[type="submit"]').textContent = saveLabels[postForm.elements.status.value]
  updateSourceLabel(postForm, '#post-source-status')
}

function updateSourceLabel(form, selector) {
  document.querySelector(selector).textContent = form.elements.sourceStatus.selectedOptions[0].textContent
}

function setEditor(post = null) {
  postForm.reset()
  currentPost = post
  changed = false
  editorTitle.textContent = post ? 'Chỉnh sửa bài' : 'Soạn bài mới'
  if (post) {
    for (const field of formFields) postForm.elements[field].value = post[field]
  }
  publishedLink.hidden = post?.status !== 'published'
  if (post?.status === 'published') publishedLink.href = '../tin-tuc/#bai-' + post.id
  updateSaveLabel()
  for (const details of postForm.querySelectorAll('.editor-details')) details.open = false
}

function choosePost(post) {
  if (changed && !confirm('Bạn có thay đổi chưa lưu. Chuyển bài và bỏ các thay đổi này?')) return
  setEditor(post)
  renderList()
  showMessage(editorMessage)
  postForm.elements.title.focus()
}

async function openDashboard(email) {
  posts = await api('posts')
  loginPanel.hidden = true
  dashboard.hidden = false
  logoutButton.hidden = false
  adminAccount.textContent = email
  adminAccount.hidden = false
  setEditor()
  renderList()
  const requested = new URL(location.href).searchParams.get('muc')
  await openAdminSection(Object.hasOwn(sectionLabels, requested) ? requested : 'posts')
  showMessage(message)
}

function showAdminSection(section) {
  currentSection = section
  adminTitle.textContent = sectionLabels[section]
  document.title = sectionLabels[section] + ' | Cohoahocmai.com'
  postsPanel.hidden = section !== 'posts'
  leadsPanel.hidden = section !== 'leads'
  admissionsPanel.hidden = !['schools', 'schedule'].includes(section)
  const url = new URL(location.href)
  if (section === 'posts') url.searchParams.delete('muc')
  else url.searchParams.set('muc', section)
  history.replaceState(null, '', url)
  for (const button of sectionButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.adminSection === section))
  }
}

function leadCard(lead) {
  const row = document.createElement('li')
  row.classList.toggle('is-handled', Boolean(lead.handled))
  const text = document.createElement('div')
  const name = document.createElement('strong')
  name.textContent = lead.name
  const phone = document.createElement('a')
  phone.href = 'https://zalo.me/' + lead.phone
  phone.target = '_blank'
  phone.rel = 'noopener'
  phone.textContent = lead.phone
  const detail = document.createElement('p')
  detail.textContent = [lead.grade, lead.province, lead.need, lead.topic].filter(Boolean).join(' · ')
  const time = document.createElement('small')
  time.textContent = 'Gửi lúc ' + new Date(lead.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  text.append(name, ' ', phone, detail, time)
  const actions = document.createElement('div')
  const action = (label, run) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'ghost'
    button.textContent = label
    button.addEventListener('click', async () => {
      try {
        if (await run() !== false) await loadLeads()
      } catch (error) {
        showMessage(leadsMessage, error.message, true)
      }
    })
    actions.append(button)
  }
  action(lead.handled ? 'Đánh dấu chưa liên hệ' : 'Đã liên hệ', () => api('leads/' + lead.id, 'PUT', { handled: !lead.handled }))
  action('Xóa', () => confirm('Xóa hẳn yêu cầu của ' + lead.name + '? Không khôi phục được.') && api('leads/' + lead.id, 'DELETE'))
  row.append(text, actions)
  return row
}

async function loadLeads() {
  showMessage(leadsMessage, 'Đang tải…')
  try {
    const leads = await api('leads')
    leadsList.replaceChildren(...leads.map(leadCard))
    const waiting = leads.filter(lead => !lead.handled).length
    showMessage(leadsMessage, leads.length ? `${waiting} yêu cầu chưa liên hệ, tổng ${leads.length}.` : 'Chưa có yêu cầu nào.')
  } catch (error) {
    showMessage(leadsMessage, error.message, true)
  }
}
document.querySelector('#reload-leads').addEventListener('click', loadLeads)

function admissionSearchText(value) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd')
}

function renderAdmissionsList() {
  admissionList.replaceChildren()
  const filter = admissionSearchText(admissionFilter.value.trim())
  for (const item of admissionItems) {
    const record = item.draft || item.published
    if ((admissionDraftFilter.checked && !item.draft) ||
        !admissionSearchText(record.title + ' ' + (record.code || '')).includes(filter)) continue
    const row = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-current', String(item.id === selectedAdmission?.id))
    const label = document.createElement('strong')
    label.textContent = record.title
    const status = document.createElement('small')
    const visibility = item.draft ? (item.published ? 'Có bản nháp mới' : 'Chưa xuất bản') : 'Đã xuất bản'
    status.textContent = record.code ? record.code + ' · ' + visibility : visibility
    button.append(label, status)
    button.addEventListener('click', () => editAdmission(item, true))
    row.append(button)
    admissionList.append(row)
  }
  admissionResults.textContent = `${admissionList.children.length}/${admissionItems.length} mục`
  if (!admissionList.children.length) {
    const empty = document.createElement('li')
    empty.textContent = 'Không có mục phù hợp.'
    admissionList.append(empty)
  }
}

function editAdmission(item, focus = false) {
  if (admissionBusy || (admissionChanged && !confirm('Bỏ thay đổi chưa lưu ở mục đang sửa?'))) return
  selectedAdmission = item
  admissionChanged = false
  admissionForm.reset()
  admissionForm.hidden = false
  const fields = admissionForm.elements
  const record = item?.draft || item?.published
  admissionTitle.textContent = record?.title || (currentSection === 'schools' ? 'Thêm trường' : 'Thêm mốc xét tuyển')
  admissionState.textContent = item?.published && item.draft ? 'Đang sửa bản nháp. Trang công khai vẫn dùng bản đã xuất bản.'
    : item?.published ? 'Mục này đang hiển thị trên trang công khai.' : 'Mục này chưa xuất bản.'
  for (const group of admissionForm.querySelectorAll('[data-admission-fields]')) {
    group.hidden = group.dataset.admissionFields !== currentSection
    for (const input of group.querySelectorAll('input, select')) input.disabled = group.hidden
  }
  for (const key of ['title', 'description', 'code', 'date', 'methods', 'quota', 'milestoneAt']) fields[key].value = record?.[key] || ''
  fields.region.value = record?.region || 'Miền Bắc'
  fields.order.value = record?.order || Math.min(999, Math.max(0, ...admissionItems.map(item => (item.draft || item.published).order)) + 1)
  fields.homepage.checked = Boolean(record?.homepage)
  fields.sourceStatus.value = record?.source.status || 'unverified'
  fields.sourceTitle.value = record?.source.title || ''
  fields.sourceUrl.value = record?.source.url || ''
  fields.sourceDate.value = record?.source.date || ''
  for (const details of admissionForm.querySelectorAll('.editor-details')) details.open = false
  updateSourceLabel(admissionForm, '#admission-source-status')
  updateAdmissionSaveState()
  renderAdmissionsList()
  showMessage(admissionMessage)
  if (focus) fields.title.focus()
}

async function openAdminSection(next) {
  if (admissionBusy || postSaving) return
  if (admissionChanged && !confirm('Bỏ thay đổi chưa lưu ở mục đang sửa?')) return
  admissionChanged = false
  showAdminSection(next)
  if (next === 'leads') return loadLeads()
  if (next === 'posts') return
  admissionBusy = true
  admissionItems = []
  admissionFilter.value = ''
  admissionFilter.placeholder = next === 'schools' ? 'Tìm tên hoặc mã trường' : 'Tìm mốc xét tuyển'
  admissionDraftFilter.checked = false
  admissionList.replaceChildren()
  admissionResults.textContent = ''
  admissionState.textContent = ''
  admissionForm.hidden = true
  admissionRetry.hidden = true
  document.querySelector('#admissions-list-title').textContent = next === 'schools' ? 'Danh sách trường' : 'Các mốc xét tuyển'
  document.querySelector('#add-admission').textContent = next === 'schools' ? 'Thêm trường' : 'Thêm mốc'
  document.querySelector('#admission-public-link').href = next === 'schools' ? '../de-an/' : '../lich-xet-tuyen/'
  showMessage(admissionMessage, 'Đang tải…')
  try {
    admissionItems = await api('admissions/' + next)
    admissionBusy = false
    editAdmission(admissionItems[0] || null)
  } catch (error) {
    showMessage(admissionMessage, error.message, true)
    admissionRetry.hidden = false
  } finally {
    admissionBusy = false
  }
}
for (const button of sectionButtons) {
  button.addEventListener('click', () => {
    if (button.dataset.adminSection !== currentSection) openAdminSection(button.dataset.adminSection)
  })
}
admissionRetry.addEventListener('click', () => openAdminSection(currentSection))
document.querySelector('#add-admission').addEventListener('click', () => editAdmission(null, true))
admissionFilter.addEventListener('input', renderAdmissionsList)
admissionDraftFilter.addEventListener('change', renderAdmissionsList)
function updateAdmissionSaveState() {
  admissionSaveState.toggleAttribute('data-changed', admissionChanged)
  admissionSaveState.textContent = admissionChanged ? 'Có thay đổi chưa lưu' : selectedAdmission?.draft ? 'Đã lưu nháp' : ''
}
admissionForm.addEventListener('input', () => {
  admissionChanged = true
  updateAdmissionSaveState()
  updateSourceLabel(admissionForm, '#admission-source-status')
})
for (const form of [postForm, admissionForm]) {
  form.addEventListener('invalid', event => {
    const details = event.target.closest('.editor-details')
    if (details) details.open = true
  }, true)
}
admissionForm.addEventListener('keydown', event => {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return
  event.preventDefault()
  if (admissionChanged && !admissionBusy) admissionForm.requestSubmit(admissionForm.querySelector('[value="draft"]'))
})
const admissionPreview = document.querySelector('#admission-preview')
document.querySelector('#preview-admission').addEventListener('click', () => {
  const fields = admissionForm.elements
  const contents = {
    title: fields.title.value.trim() || 'Chưa có tên',
    details: currentSection === 'schools'
      ? [fields.code.value.trim().toUpperCase(), fields.region.value].filter(Boolean).join(' · ')
      : fields.date.value.trim(),
    description: fields.description.value.trim(),
    source: fields.sourceStatus.selectedOptions[0].textContent + ' · ' + (fields.sourceTitle.value.trim() || 'Chưa có văn bản nguồn')
  }
  for (const [key, text] of Object.entries(contents)) {
    const element = admissionPreview.querySelector('[data-preview="' + key + '"]')
    element.textContent = text
    element.hidden = !text
  }
  admissionPreview.showModal()
})
admissionForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (admissionBusy) return
  const action = event.submitter?.value || 'draft'
  const input = Object.fromEntries(new FormData(admissionForm))
  if (action === 'publish' && input.sourceStatus !== 'unverified' && (!input.sourceTitle.trim() || !input.sourceUrl.trim())) {
    document.querySelector('#admission-source').open = true
    showMessage(admissionMessage, 'Thêm tên và liên kết văn bản nguồn trước khi xuất bản.', true)
    admissionForm.elements[input.sourceTitle.trim() ? 'sourceUrl' : 'sourceTitle'].focus()
    return
  }
  input.action = action
  input.homepage = admissionForm.elements.homepage.checked
  if (selectedAdmission) input.revision = selectedAdmission.revision
  const endpoint = 'admissions/' + currentSection + (selectedAdmission ? '/' + selectedAdmission.id : '')
  admissionBusy = true
  admissionForm.inert = true
  admissionSaveState.textContent = action === 'publish' ? 'Đang xuất bản…' : 'Đang lưu nháp…'
  showMessage(admissionMessage, 'Đang lưu…')
  try {
    const result = await api(endpoint, selectedAdmission ? 'PUT' : 'POST', input)
    admissionItems = result.items
    admissionChanged = false
    admissionBusy = false
    editAdmission(admissionItems.find(item => item.id === result.id))
    showMessage(admissionMessage, action === 'publish' ? 'Đã cập nhật trang công khai.' : 'Đã lưu bản nháp.')
  } catch (error) {
    showMessage(admissionMessage, error.message, true)
  } finally {
    admissionForm.inert = false
    admissionBusy = false
    updateAdmissionSaveState()
    event.submitter?.focus()
  }
})

loginForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (loginButton.disabled) return
  showMessage(loginMessage)
  for (const field of fieldErrors.keys()) setFieldError(field)
  const setup = !setupCode.disabled
  email.value = email.value.trim()
  if (!email.validity.valid) setFieldError(email, localDemo ? 'Nhập tên đăng nhập.' : 'Nhập địa chỉ email hợp lệ.')
  if (!password.value) setFieldError(password, 'Nhập mật khẩu.')
  else if (setup && password.value.length < 12) setFieldError(password, 'Mật khẩu cần ít nhất 12 ký tự.')
  if (setup && confirmPassword.value !== password.value) setFieldError(confirmPassword, 'Hai mật khẩu chưa trùng nhau.')
  if (setup && !setupCode.value.trim()) setFieldError(setupCode, 'Nhập mã thiết lập từ terminal.')
  const invalid = loginForm.querySelector('[aria-invalid="true"]')
  if (invalid) {
    invalid.focus()
    return
  }
  const payload = { email: email.value, password: password.value }
  if (setup) payload.setupCode = setupCode.value.trim()
  loginButton.disabled = true
  loginForm.setAttribute('aria-busy', 'true')
  buttonLabel.textContent = setup ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…'
  try {
    const result = await api('login', 'POST', payload)
    loginForm.reset()
    setPasswordVisibility(false)
    await openDashboard(result.email)
    adminTitle.focus()
  } catch (error) {
    const text = error.status ? error.message : 'Chưa kết nối được máy chủ. Hãy thử lại.'
    showMessage(loginMessage, text, true)
    if (error.status === 401 && setup) {
      setFieldError(setupCode, 'Kiểm tra mã hoặc tạo mã mới trong terminal.')
      setupCode.focus()
    } else if (error.status === 401) {
      password.focus()
    }
  } finally {
    loginButton.disabled = false
    loginForm.removeAttribute('aria-busy')
    buttonLabel.textContent = setup ? 'Tạo tài khoản' : 'Đăng nhập'
  }
})

logoutButton.addEventListener('click', async () => {
  if (admissionBusy || ((changed || admissionChanged) && !confirm('Bạn có thay đổi chưa lưu. Đăng xuất và bỏ các thay đổi này?'))) return
  logoutButton.disabled = true
  try {
    await api('logout', 'POST', {})
    posts = []
    leadsList.replaceChildren()
    admissionChanged = false
    setEditor()
    renderList()
    showLogin({})
    showMessage(message)
    showMessage(loginMessage, 'Đã đăng xuất.')
    email.focus()
  } catch (error) {
    showMessage(message, error.message, true)
  } finally {
    logoutButton.disabled = false
  }
})

document.querySelector('#new-post').addEventListener('click', () => choosePost(null))
postFilter.addEventListener('change', renderList)
postForm.addEventListener('input', () => {
  changed = true
  updateSaveLabel()
})
postForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (postSaving) return
  const button = postForm.querySelector('button[type="submit"]')
  const fields = Object.fromEntries(new FormData(postForm))
  if (currentPost) fields.updatedAt = currentPost.updatedAt
  const editorControls = [...postForm.querySelectorAll('input, textarea, select, button')]
  const navigationControls = [logoutButton, postFilter, document.querySelector('#new-post'), ...postList.querySelectorAll('button')]
  const controls = [...editorControls, ...navigationControls]
  postSaving = true
  controls.forEach(control => { control.disabled = true })
  showMessage(editorMessage, 'Đang lưu…')
  try {
    const saved = await api(currentPost ? 'posts/' + currentPost.id : 'posts', currentPost ? 'PUT' : 'POST', fields)
    posts = [saved, ...posts.filter(post => post.id !== saved.id)]
    if (postFilter.value && postFilter.value !== saved.status) postFilter.value = ''
    setEditor(saved)
    renderList()
    showMessage(editorMessage, saved.status === 'published' ? 'Bài đã xuất bản trong Điểm tin.' : 'Đã lưu bài.')
  } catch (error) {
    if (error.status === 400 && fields.status === 'published') postForm.elements.sourceUrl.closest('details').open = true
    const instruction = error.status === 401 ? ' Mở khu quản trị ở tab mới để đăng nhập lại rồi quay lại bản đang soạn.' : ''
    showMessage(editorMessage, error.message + instruction, true)
  } finally {
    postSaving = false
    controls.forEach(control => { control.disabled = false })
    button.focus()
  }
})

async function loadSession() {
  authLoading.hidden = false
  authRetry.hidden = true
  showMessage(message)
  try {
    const state = await api('session')
    localDemo = state.localDemo === true
    if (state.email) await openDashboard(state.email)
    else showLogin(state)
  } catch {
    showMessage(message, 'Chưa tải được trạng thái đăng nhập. Hãy thử lại.', true)
    authRetry.hidden = false
  } finally {
    authLoading.hidden = true
  }
}

authRetry.addEventListener('click', loadSession)
loadSession()
