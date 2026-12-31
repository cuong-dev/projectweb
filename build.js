const fs = require('node:fs')
const path = require('node:path')
const { publicationMeta, admissionDefaults, contentBlock, admissionSearchEntries } = require('./admissions')
const { site, packages, roadmap, news, mathQuiz, videoTopics, exams, consultPlans, admissionPlans, biography, communityGroups, provinces, downloads } = require('./content')
const scoreSchools = require('./scores')

const a = (href, text, cls = '', extra = '') => `<a href="${href}"${cls ? ` class="${cls}"` : ''}${extra}>${text}</a>`
const out = (href, text, cls = '') => a(href, text, cls, ' target="_blank" rel="noopener"')
const file = (name, text, cls = 'ghost') => a('/tep/' + name, text, cls, ' download')
const grid = (body, cls = '') => `<div class="grid ${cls}">${body}</div>`
const ask = (need, text, cls = 'btn', topic = '') => a(`/lien-he/?nhu-cau=${encodeURIComponent(need)}${topic ? '&amp;noi-dung=' + encodeURIComponent(topic) : ''}#dang-ky`, text, cls)
const zalo = (text, cls = 'ghost') => out(site.zalo, text, cls)
const block = (title, body, id = '', cls = '') => `<section class="inner-block ${cls}"${id ? ` id="${id}"` : ''}>${title ? `<h2>${title}</h2>` : ''}${body}</section>`
const card = (title, body, foot = '', cls = '') => `<article class="card info-card ${cls}"><h3>${title}</h3>${body}${foot ? `<div class="card-foot">${foot}</div>` : ''}</article>`
const faqList = items => `<div class="admission-faq">${items.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>`
const steps = items => `<ol class="step-line">${items.map(item => `<li>${item}</li>`).join('')}</ol>`
const callout = (title, text, actions) => `<section class="callout"><div><h2>${title}</h2><p>${text}</p></div><div class="actions">${actions}</div></section>`
const feeText = price => price ? `<p class="fee"><strong>Phí</strong> ${price}</p>` : '<p class="fee">Bố mẹ nhắn mình để nhận mức phí hiện tại.</p>'

const menu = [
  ['Trang chủ', '/'],
  ['Thông tin', [
    ['Đại học', [['/tuyen-sinh', 'Tuyển sinh đại học'], ['/de-an', 'Đề án tuyển sinh 2027'], ['/lich-xet-tuyen', 'Lịch xét tuyển'], ['/ky-thi-rieng', 'Kỳ thi riêng, chứng chỉ']]],
    ['Tin và lớp 10', [['/tin-tuc', 'Điểm tin giáo dục'], ['/vao-10', 'Tuyển sinh vào lớp 10'], ['/truong-chuyen', 'Thi vào trường chuyên']]]
  ]],
  ['Công cụ', [['', [['/nguyen-vong', 'Sắp xếp nguyện vọng'], ['/tinh-diem-tot-nghiep', 'Tính điểm tốt nghiệp'], ['/vao-10/thi-thu', 'Thi thử Toán vào 10'], ['/huong-nghiep', 'Bản đồ ngành nghề'], ['/vao-10/tra-cuu', 'Điểm chuẩn vào lớp 10']]]]],
  ['Điểm chuẩn', '/diem-chuan'],
  ['Tư vấn', [['', [['/tu-van', 'Hướng nghiệp 1-1'], ['/tu-van/tuyen-sinh', 'Tuyển sinh đại học'], ['/goi-on-tap', 'Gói ôn tập']]]]],
  ['Học bổng', '/hoc-bong'],
  ['Tài liệu', [['', [['/tai-lieu', 'Kho tài liệu'], ['/video', 'Video tư vấn']]]]],
  ['Giới thiệu', [['', [['/gioi-thieu', 'Câu chuyện của cô Hoà'], ['/cong-dong', 'Cộng đồng phụ huynh'], ['/hop-tac', 'Hợp tác giáo dục'], ['/lien-he', 'Liên hệ']]]]]
]
const iconPaths = {
  book: '<path d="M12 7c-2.5-2.3-5.5-3-9-2v13c3.5-1 6.5-.3 9 2 2.5-2.3 5.5-3 9-2V5c-3.5-1-6.5-.3-9 2v13"/>',
  chevron: '<path d="m6.5 9.25 5.5 5.5 5.5-5.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
  notes: '<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 10h16m-11 4h2m2 0h2m-6 3h2"/>',
  phone: '<path d="M7 4H4.5C4 12.5 11.5 20 20 19.5V17l-4-2-2 2c-2.7-1.2-5-3.5-6-6l2-2z"/>',
  chat: '<path d="M4 5h16v11H11l-4.5 3.5V16H4zM8 9.5h8M8 12.5h5"/>',
  scores: '<path d="M5 4v15h15M9 15v-4m4 4V7m4 8v-6"/>'
}
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`
const logo = a('/', `<i aria-hidden="true">${icon('book')}</i><span>${site.name}</span>`, 'logo')
let dockIndex = 0
const dock = menu.map(([title, target]) => {
  if (typeof target === 'string') return a(target, title, 'dock-direct')
  const index = dockIndex++
  const groups = target.map(([heading, links]) => `<div class="dock-link-group">${heading ? `<small>${heading}</small>` : ''}${links.map(([href, text]) => a(href, text)).join('')}</div>`)
  const content = groups.length > 1
    ? `<div class="dock-links dock-links--columns">${groups.map(group => `<div>${group}</div>`).join('')}</div>`
    : `<div class="dock-links dock-links--list">${target[0][1].map(([href, text]) => a(href, text)).join('')}</div>`
  return `<details name="menu"><summary id="dock-tab-${index}"><span>${title}</span><span class="dock-chevron">${icon('chevron')}</span></summary>
    <div class="dock-panel" id="dock-panel-${index}" aria-labelledby="dock-tab-${index}">${content}</div></details>`
}).join('')
const header = `<header class="top-dock"><div class="wrap bar">${logo}<nav id="nav" aria-label="Điều hướng chính">${dock}</nav><div class="dock-actions"><button id="search" type="button" popovertarget="site-search" aria-label="Tìm kiếm" aria-expanded="false" aria-controls="site-search">${icon('search')}</button>${a('/lien-he/#dang-ky', 'Đăng ký tư vấn', 'btn dock-cta')}<button id="toggle" type="button" aria-label="Mở menu" aria-controls="nav" aria-expanded="false"><span aria-hidden="true"></span></button></div></div></header>
<section id="site-search" popover="auto" aria-label="Tìm trên website">
  <form class="search-field" role="search">
    ${icon("search")}
    <input type="search" aria-label="Tìm trên website" placeholder="Tìm ngành, trường, bài viết…" autocomplete="off" maxlength="100">
    <button type="button" data-search-clear aria-label="Xóa nội dung tìm kiếm" hidden>×</button>
    <button type="button" data-search-close aria-label="Đóng tìm kiếm">Esc</button>
  </form>
  <div class="search-list-panel" hidden>
    <p id="search-status" role="status"></p>
    <ul id="search-results" class="search-results" aria-label="Kết quả tìm kiếm"></ul>
  </div>
</section>`
const footer = `<footer class="site-footer">
  <div class="wrap grid">
    <div>${logo}<p>${site.tagline}</p><p>Zalo: ${zalo(site.phoneText, '')}<br>Email: ${a('mailto:' + site.email, site.email)}</p></div>
    ${[
      ['Tuyển sinh', [['/tuyen-sinh', 'Tuyển sinh đại học'], ['/de-an', 'Đề án 2027'], ['/lich-xet-tuyen', 'Lịch xét tuyển'], ['/vao-10', 'Vào lớp 10']]],
      ['Công cụ', [['/nguyen-vong/#plan', 'Sắp xếp nguyện vọng'], ['/diem-chuan', 'Điểm chuẩn đại học'], ['/tinh-diem-tot-nghiep', 'Tính điểm tốt nghiệp'], ['/vao-10/thi-thu', 'Thi thử Toán vào 10'], ['/huong-nghiep', 'Bản đồ ngành nghề']]],
      ['Đồng hành', [['/cong-dong/#lo-trinh', 'Lộ trình theo năm sinh'], ['/tu-van', 'Tư vấn 1-1'], ['/goi-on-tap', 'Gói ôn tập'], ['/cong-dong', 'Nhóm phụ huynh'], ['/tai-lieu', 'Tài liệu']]],
      ['Về chúng tôi', [['/gioi-thieu', 'Giới thiệu'], ['/hop-tac', 'Hợp tác'], ['/lien-he', 'Liên hệ'], ['/bao-mat', 'Chính sách bảo mật']]]
    ].map(([heading, links]) => `<div><b>${heading}</b>${links.map(([href, text]) => a(href, text)).join('')}</div>`).join('')}
  </div>
  <hr><div class="wrap footer-bottom">© 2026 ${site.name}</div>
</footer>
<div class="float-bar" role="navigation" aria-label="Liên hệ nhanh">${a('tel:' + site.phone, icon('phone') + 'Gọi')}${zalo(icon('chat') + 'Zalo', '')}${a('/lien-he/#dang-ky', icon('notes') + 'Đăng ký', 'float-main')}</div>`

const leadForm = (topic = '', heading = 'h2') => `<section class="lead" id="dang-ky">
  <div class="lead-copy"><${heading}>Bố mẹ đang băn khoăn điều gì?</${heading}>
    <p>Mình sẽ liên hệ trong 1 ngày. Bố mẹ không cần gửi giấy tờ của con.</p>
    <p>Muốn hỏi nhanh hơn, bố mẹ ${zalo('nhắn Zalo ' + site.phoneText, '')}.</p></div>
  <form class="lead-form" data-lead-form data-zalo="${site.zalo}">
    <label>Họ tên phụ huynh<input name="name" autocomplete="name" maxlength="80" required></label>
    <label>SĐT/Zalo<input name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" required></label>
    <label>Con học lớp mấy<select name="grade" required><option value="">Chọn lớp</option>${Array.from({ length: 12 }, (_, index) => `<option>Lớp ${index + 1}</option>`).join('')}<option>Khác</option></select></label>
    <label>Tỉnh/thành<select name="province" required><option value="">Chọn tỉnh/thành</option>${provinces.map(name => `<option>${name}</option>`).join('')}</select></label>
    <label class="lead-wide">Nhu cầu<select name="need" required><option value="">Chọn nhu cầu</option><option>Chọn ngành</option><option>Chọn gói ôn</option><option>Nguyện vọng</option><option>Khác</option></select></label>
    <input type="hidden" name="topic" value="${topic}">
    <label class="lead-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="lead-consent lead-wide"><input type="checkbox" name="consent" required><span>Mình đồng ý để ${site.name} dùng thông tin này để liên hệ tư vấn, theo ${a('/bao-mat', 'chính sách bảo mật')}.</span></label>
    <button class="btn lead-wide" type="submit">Gửi yêu cầu</button>
    <output class="lead-status lead-wide" role="status"></output>
  </form>
</section>`

const intro = (trail, title, description, actions = '') => `<section class="page-intro">
  <div class="breadcrumbs">${a('/', 'Trang chủ')} ${trail.map(([href, text]) => `<span aria-hidden="true">/</span> ${a(href, text)} `).join('')}<span aria-hidden="true">/</span> <span aria-current="page">${title}</span></div>
  <h1>${title}</h1><p>${description}</p>${actions ? `<div class="actions">${actions}</div>` : ''}
</section>`

const cover = ([big, caption], tone) => `<div class="cover" data-tone="${tone}"><strong>${big}</strong><span>${caption}</span></div>`
const packageTones = { 'Ôn thi đại học': 'orange', 'Học tốt trên lớp': 'green', 'Tiếng Anh': 'blue', 'Tiếng Trung': 'rose', 'Lập trình': 'plum' }
const packageCard = item => `<article class="card info-card package-card">${cover(item.cover, packageTones[item.group] || 'teal')}
  <div class="package-body"><small>${item.audience}</small><h3>${item.name}</h3><p>${item.solution}</p>
  <ul class="chips">${item.steps.slice(0, 3).map(step => `<li>${step}</li>`).join('')}</ul>
  <div class="card-foot">${a('/goi-on-tap/' + item.slug, 'Xem chi tiết', 'btn')}${ask('Chọn gói ôn', 'Hỏi thêm', 'ghost', item.name)}</div></div></article>`
const newsTones = { 'Đại học': 'teal', 'Công an': 'blue', 'Quân đội': 'green', 'Thi tốt nghiệp': 'orange', 'Vào lớp 10': 'plum', 'Lớp 1, lớp 6': 'rose' }
const newsCard = (item, index, overview) => {
  const content = `${cover(item.cover, newsTones[item.label] || 'teal')}<div class="news-body"><div class="news-meta"><span>${item.label}</span>${item.source.date ? `<time datetime="${item.source.date}">${item.source.date.split('-').reverse().join('/')}</time>` : ''}</div><h3>${item.title}</h3><p>${item.summary}</p></div>`
  return `<a class="news-story"${overview ? '' : ` id="tin-${index + 1}"`} data-news-category="${item.category}" href="/tin-tuc/${item.slug}">${content}</a>`
}
const videoCard = ([question, points, href, action, video]) => card(question,
  `${video ? `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${video}" title="${question}" loading="lazy" allowfullscreen></iframe></div>` : ''}<ul>${points.map(point => `<li>${point}</li>`).join('')}</ul>`, a(href, action, 'row'), 'video-card')

const petals = Array.from({ length: 7 }, () => '<i></i>').join('')
const heroArt = fs.readFileSync(path.join(__dirname, 'admissions-study-desk.svg'), 'utf8').replace(/^\uFEFF/, '')
  .replace('<svg ', '<svg role="img" aria-label="Sổ tay, bút chì và máy bay giấy trên bàn học" preserveAspectRatio="xMidYMid slice" ')

const mark = value => value === null || value === undefined ? '–' : value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
const trendOf = ([, before, after]) => before === null ? ['flat', 'Mới'] : after === before ? ['flat', 'Bằng'] : after > before ? ['up', '▲ ' + mark(Math.round((after - before) * 100) / 100)] : ['down', '▼ ' + mark(Math.round((before - after) * 100) / 100)]
const wishLink = (school, row) => '/nguyen-vong/?' + Object.entries({ nganh: row.major, 'ma-nganh': row.code, truong: school.name, 'ma-truong': school.code, 'to-hop': row.combination.split(',')[0], 'phuong-thuc': 'Điểm thi tốt nghiệp', 'diem-chuan': mark(row.thpt[2]) }).map(([key, value]) => key + '=' + encodeURIComponent(value)).join('&amp;') + '#plan'
const scoreRow = (school, row) => `<tr data-school="${school.code}" data-text="${row.major} ${row.code} ${school.name} ${row.combination}" data-scores='${JSON.stringify({ thpt: row.thpt, tsa: row.tsa })}'><th scope="row">${row.major}<small>${school.name.replace('Trường ', '')} · ${row.code} · ${row.combination}</small></th>${row.thpt.map(value => `<td data-year>${mark(value)}</td>`).join('')}<td><span data-trend="${trendOf(row.thpt)[0]}">${trendOf(row.thpt)[1]}</span></td><td>${a(wishLink(school, row), 'Thêm vào phiếu')}</td></tr>`
const combinations = [
  ["A00", "Toán, Vật lí, Hóa học"],
  ["A01", "Toán, Vật lí, Tiếng Anh"],
  ["B00", "Toán, Hóa học, Sinh học"],
  ["C00", "Ngữ văn, Lịch sử, Địa lí"],
  ["D01", "Toán, Ngữ văn, Tiếng Anh"],
  ["D07", "Toán, Hóa học, Tiếng Anh"],
  ["D09", "Toán, Lịch sử, Tiếng Anh"],
  ["D14", "Ngữ văn, Lịch sử, Tiếng Anh"],
  ["D15", "Ngữ văn, Địa lí, Tiếng Anh"]
]
const careerMap = [
  ["A00", [
    ["Kỹ thuật cơ khí", "Thiết kế, thử nghiệm và cải tiến máy móc hoặc chi tiết cơ khí."],
    ["Điện và tự động hóa", "Lập trình bộ điều khiển và vận hành dây chuyền."],
    ["Kỹ thuật xây dựng", "Đọc bản vẽ, tính tải trọng và theo dõi thi công."],
    ["Kỹ thuật vật liệu", "Thử tính chất của vật liệu và chọn loại phù hợp cho sản phẩm."],
    ["Kỹ thuật hóa học", "Thiết kế quy trình và theo dõi chất lượng trong sản xuất."]
  ]],
  ["A01", [
    ["Công nghệ thông tin", "Xây dựng, kiểm thử và bảo trì phần mềm."],
    ["Khoa học dữ liệu", "Làm sạch dữ liệu, tìm xu hướng và giải thích kết quả."],
    ["Điện tử và viễn thông", "Thiết kế, đo kiểm mạch điện hoặc hệ thống truyền thông."],
    ["Logistics", "Lập kế hoạch giao nhận, kho bãi và điều phối hàng hóa."],
    ["Kinh tế", "Phân tích dữ liệu thị trường và đánh giá các phương án kinh doanh."]
  ]],
  ["B00", [
    ["Y khoa", "Thăm khám, phân tích triệu chứng và theo dõi người bệnh."],
    ["Dược học", "Tìm hiểu thành phần, cách dùng và kiểm soát chất lượng thuốc."],
    ["Công nghệ sinh học", "Làm thí nghiệm và ứng dụng kiến thức về tế bào, vi sinh."],
    ["Công nghệ thực phẩm", "Kiểm tra chất lượng và cải tiến quy trình chế biến."],
    ["Thú y", "Khám, chăm sóc và phòng bệnh cho vật nuôi."]
  ]],
  ["C00", [
    ["Luật", "Đọc văn bản, phân tích tình huống và soạn hồ sơ pháp lý."],
    ["Báo chí", "Phỏng vấn, kiểm chứng thông tin và viết bài."],
    ["Du lịch", "Xây dựng lịch trình và giới thiệu địa điểm, văn hóa."],
    ["Xã hội học", "Thiết kế khảo sát và tìm hiểu các vấn đề xã hội."],
    ["Sư phạm Ngữ văn", "Chuẩn bị bài giảng và hướng dẫn đọc, viết."]
  ]],
  ["D01", [
    ["Ngôn ngữ Anh", "Biên dịch, viết và giao tiếp tiếng Anh trong công việc."],
    ["Kinh doanh quốc tế", "Tìm hiểu thị trường, chuẩn bị hồ sơ và làm việc với đối tác."],
    ["Marketing", "Nghiên cứu khách hàng và lập kế hoạch truyền thông."],
    ["Luật kinh tế", "Rà hợp đồng và tìm hiểu quy định liên quan đến doanh nghiệp."],
    ["Quản trị khách sạn", "Điều phối dịch vụ và theo dõi trải nghiệm khách hàng."]
  ]],
  ["D07", [
    ["Công nghệ thực phẩm", "Phân tích mẫu, kiểm tra an toàn và theo dõi chất lượng."],
    ["Kỹ thuật hóa học", "Theo dõi phản ứng và tối ưu quy trình sản xuất."],
    ["Khoa học môi trường", "Lấy mẫu, phân tích chất lượng nước hoặc không khí."],
    ["Hóa học", "Đo đạc, phân tích thành phần và ghi chép kết quả thí nghiệm."],
    ["Công nghệ vật liệu", "Đọc tài liệu kỹ thuật, thử mẫu và đánh giá độ bền."]
  ]]
]
const levels = [
  ['thpt', 'Cấp 3', ['topuni-2027', 'easy-ielts', 'tieng-trung-hsk']],
  ['thcs', 'Cấp 2', ['topclass', 'gia-su-1-kem-1', 'easy-pass-easy-speak']],
  ['tieu-hoc', 'Cấp 1', ['speakwell-milo', 'lap-trinh-icantech']]
]
const home = `
  <div class="ambient-sun" aria-hidden="true"><span class="ambient-wash"></span><span class="ambient-reflections"></span><span class="ambient-rays"></span><canvas class="ambient-particles"></canvas></div>
  <section class="hero hero-teacher wrap" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow">Tư vấn · Tuyển sinh · Ôn thi</p>
      <h1 id="hero-title">Chọn <span class="hero-nowrap"><span class="hero-highlight">đúng ngành</span>,</span> ôn đúng hướng cho mùa thi 2027</h1>
      <p>Thông tin từ nguồn chính thức và lộ trình ôn phù hợp với sức học của con.</p>
      <div class="hero-actions">${ask('Chọn ngành', icon('chat') + 'Nhận tư vấn lộ trình')} ${a('/#cong-cu', icon('scores') + 'Mở công cụ', 'ghost')}</div>
    </div>
    <div class="guide-photo">
      <span class="guide-sun" aria-hidden="true"></span>
      <div class="guide-frame"><img src="/nguoi-huong-dan.webp" alt="Cô ${site.teacher} mặc áo dài hồng, tay cầm cành hoa" width="581" height="768" fetchpriority="high"></div>
      <span class="guide-petals" aria-hidden="true">${petals}</span>
      <p class="guide-name"><i aria-hidden="true">${icon('book')}</i><span><strong>Cô ${site.teacher}</strong><small>Giảng viên Toán – Tin</small></span></p>
    </div>
  </section>

  <section class="wrap home-search" aria-labelledby="home-search-title">
    <div class="home-search-copy"><span class="tag">Điểm chuẩn 2024 · 2025 · 2026</span>
    <h2 id="home-search-title">Con đang quan tâm trường hay ngành nào?</h2>
    <p class="home-search-note">Gõ vài chữ là thấy trường, ngành và điểm chuẩn. Bảng điểm đang có ${scoreSchools.length} trường và được bổ sung dần.</p>
    <form data-home-search role="search">${icon('search')}<input type="search" aria-label="Tên trường hoặc ngành" aria-controls="home-results" aria-expanded="false" role="combobox" aria-autocomplete="list" placeholder="Gõ tên trường hoặc ngành, ví dụ: Bách khoa" autocomplete="off" maxlength="100">
      <div class="home-results" id="home-results" hidden><output aria-live="polite"></output><ul class="search-results"></ul></div></form>
    <p class="home-regions">${['Miền Bắc', 'Miền Trung', 'Miền Nam'].map(region => a('/de-an/?vung=' + encodeURIComponent(region) + '#school-search', region)).join('')}${a('/diem-chuan', 'Bảng điểm chuẩn')}</p></div>
    <div class="score-sheet"><table><thead><tr><th scope="col">Ngành</th><th scope="col">2024</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead><tbody>${[['BKA', 'IT1'], ['BKA', 'EE2'], ['YTB', '7720101']].map(([school, code]) => {
      const found = scoreSchools.find(item => item.code === school)
      const row = found.rows.find(item => item.code === code)
      return `<tr><th scope="row">${row.major}<small>${found.name.replace('Trường ', '')}</small></th><td>${mark(row.thpt[0])}</td><td>${mark(row.thpt[1])}</td><td>${mark(row.thpt[2])} <span data-trend="${trendOf(row.thpt)[0]}" aria-hidden="true">${trendOf(row.thpt)[1][0]}</span></td></tr>`
    }).join('')}</tbody></table><p>Điểm thi tốt nghiệp, thang 30.</p></div>
  </section>

  <section class="band tools-band" id="cong-cu"><h2>Công cụ cho bố mẹ và con</h2>
    <article class="wish-feature"><div><span class="tag">2K9 xét tuyển đại học 2027</span><h3>Sắp xếp 15 nguyện vọng</h3>
      <ul><li>Nhập điểm một lần, phiếu tự tính từng tổ hợp và cộng điểm ưu tiên.</li><li>Thấy ngay ngành nào an toàn, vừa sức hay mạo hiểm.</li><li>Có nhận xét cả phiếu và gợi ý thứ tự, miễn phí.</li></ul>
      ${a('/nguyen-vong/#plan', 'Bắt đầu xếp nguyện vọng', 'btn')}</div>
      <div class="wish-sample"><p>Phiếu ví dụ</p><ol>${[['Ngành con mơ ước', 'hard', 'Rất khó'], ['Ngành con rất thích', 'risky', 'Mạo hiểm'], ['Ngành vừa sức', 'fit', 'Vừa sức'], ['Ngành dự phòng', 'safe', 'An toàn']].map(([name, level, text]) => `<li><span>${name}</span><span class="wish-level" data-level="${level}">${text}</span></li>`).join('')}</ol></div></article>
    <div class="tool-cards">
      <a class="card tool-card" data-tint="green" href="/tinh-diem-tot-nghiep"><span class="tag">Lớp 12</span><h3>Tính điểm tốt nghiệp</h3><p>Nhập học bạ và điểm thi, xem con đã đủ điểm chưa.</p><span class="tool-figure"><span><b>5,0</b>điểm cần đạt</span><span><b>&gt; 1,0</b>mỗi môn thi</span></span><span class="tool-go">Tính điểm của con</span></a>
      <a class="card tool-card" data-tint="plum" href="/vao-10/thi-thu"><span class="tag">2K12 thi vào 10</span><h3>Thi thử Toán vào 10</h3><p>Nộp bài là có điểm và lời giải từng câu.</p><span class="tool-figure"><span><b>${mathQuiz.length}</b>câu trắc nghiệm</span><span><b>15</b>phút làm bài</span></span><span class="tool-go">Làm bài thử</span></a>
      <a class="card tool-card" data-tint="blue" href="/huong-nghiep"><span class="tag">Con chưa chọn được ngành</span><h3>Bản đồ ngành nghề</h3><p>Chọn khối con học tốt để xem các ngành phù hợp.</p><span class="tool-codes">${careerMap.map(([code]) => `<b>${code}</b>`).join('')}</span><span class="tool-go">Xem bản đồ</span></a>
    </div>
  </section>

  <section class="band news-band" id="tin"><h2>Có gì mới cho 2K9?</h2>${a('/tin-tuc', 'Tất cả điểm tin', 'more')}
    ${grid(news.map((item, index) => [item, index]).filter(([item]) => ['dai-hoc', 'tot-nghiep'].includes(item.category)).slice(0, 3).map(([item, index]) => newsCard(item, index, true)).join(''), 'news-overview')}
  </section>

  <section class="band needs-band"><h2>Bố mẹ cần gì hôm nay?</h2><div class="needs-grid">
    ${[
      ['Thông tin tuyển sinh', 'Lịch, cách xét và đề án, kèm nguồn chính thức.', [['/tuyen-sinh', 'Tuyển sinh đại học 2027'], ['/de-an', 'Đề án theo trường'], ['/lich-xet-tuyen', 'Lịch xét tuyển'], ['/vao-10', 'Tuyển sinh vào lớp 10'], ['/truong-chuyen', 'Thi vào trường chuyên']]],
      ['Tự tra, tự tính', 'Dùng ngay trên điện thoại, không cần cài đặt.', [['/diem-chuan', 'Điểm chuẩn đại học'], ['/nguyen-vong/#plan', 'Phiếu 15 nguyện vọng'], ['/tinh-diem-tot-nghiep', 'Tính điểm tốt nghiệp'], ['/huong-nghiep', 'Bản đồ ngành nghề'], ['/tai-lieu', 'Tài liệu và đề luyện']]],
      ['Hỏi riêng cô Khánh Hoà', 'Mình đọc trường hợp của con và trả lời trong 1 ngày.', [['/tu-van', 'Tư vấn 1-1'], ['/goi-on-tap', 'Chọn gói ôn'], ['/hoc-bong', 'Tìm học bổng']]]
    ].map(([title, text, links], index) => `<article class="need-card" data-tint="${['blue', 'green', 'orange'][index]}"${index === 2 ? ' data-main' : ''}><h3>${title}</h3><p>${text}</p><ul>${links.map(([href, label]) => `<li>${a(href, label + icon('chevron'))}</li>`).join('')}</ul>${index === 2 ? a('/lien-he/#dang-ky', 'Đăng ký tư vấn', 'btn') : ''}</article>`).join('')}
  </div></section>

  <section class="band packages-band"><h2>Gói ôn theo cấp học của con</h2>${a('/goi-on-tap', 'Tất cả gói', 'more')}
    <div class="page-filter" data-level-tabs hidden role="group" aria-label="Cấp học">${levels.map(([id, title]) => `<button type="button" data-level="${id}" aria-pressed="false">${title}</button>`).join('')}</div>
    ${levels.map(([id, title, slugs]) => `<div data-level-group="${id}">${grid(slugs.map(slug => packageCard(packages.find(item => item.slug === slug))).join(''), 'three')}</div>`).join('')}
  </section>

  <section class="band timeline-band" id="timeline">
    <div class="dates"><div><p class="eyebrow">Tuyển sinh đại học 2027</p><h2>Những mốc cần nhớ</h2><p>Đăng ký và nộp lệ phí có hạn khác nhau. Bố mẹ nhắc con lưu cả hai.</p>${a('/lich-xet-tuyen', icon('calendar') + 'Xem đủ 7 mốc', 'btn')}</div><div>${contentBlock('timeline', admissionDefaults.schedule)}</div></div>
  </section>

  <section class="band asks-band"><div><h2>Bố mẹ hỏi nhiều</h2><p>Câu trả lời ngắn cho những điều bố mẹ hay nhắn mình.</p>${a('/video', 'Xem theo chủ đề', 'ghost')}</div>
    <div class="admission-faq">${[videoTopics[0][2][0], videoTopics[1][2][0], videoTopics[3][2][0]].map(([question, points, href, action], index) => `<details${index ? '' : ' open'}><summary>${question}</summary><ul>${points.map(point => `<li>${point}</li>`).join('')}</ul>${a(href, action, 'row')}</details>`).join('')}</div>
  </section>

  <section class="band about-band" id="gioi-thieu"><div>
    <p class="eyebrow">Người đồng hành</p><h2>Mình là ${site.teacher}</h2>
    <p>Mình đang đồng hành cùng Galaxy Education để kết nối phụ huynh, học sinh với các chương trình học trực tuyến.</p>
    ${a('/gioi-thieu', 'Đọc câu chuyện của mình', 'ghost')}</div>
    <dl class="about-facts"><div><dt>Giảng viên</dt><dd>Bộ môn Toán – Tin</dd></div><div><dt>Nơi công tác</dt><dd>Trường Đại học Y Dược Thái Bình</dd></div><div><dt>Trả lời phụ huynh</dt><dd>Trong 1 ngày</dd></div></dl>
  </section>

  <div class="band">${leadForm('Trang chủ')}</div>`
const studyStages = [
  ["Khám phá", "Bắt đầu từ điều con thích", "Chọn tổ hợp môn con học tốt và khám phá các nhóm ngành liên quan.", "/huong-nghiep/#ban-do-nganh", "Mở bản đồ ngành nghề"],
  ["Tra đề án", "Kiểm tra ngành ở từng trường", "Đối chiếu mã ngành, tổ hợp và phương thức trong thông báo tuyển sinh.", "/de-an/#school-search", "Tra đề án theo trường"],
  ["Nguyện vọng", "Lập danh sách nguyện vọng", "Ghi những lựa chọn của con theo thứ tự ưu tiên và lưu trên thiết bị.", "/nguyen-vong/#plan", "Mở danh sách nguyện vọng"]
]
const studyFlight = `<section class="study-flight" aria-labelledby="flight-title">
<div class="flight-head"><div><h3 id="flight-title">Chuyến bay chọn ngành</h3><p>Chọn một chặng để bắt đầu.</p></div>
<button class="flight-replay" type="button" hidden>Bay lại</button></div>
<div class="flight-controls" role="group" aria-label="Các chặng chọn ngành" hidden>${studyStages.map(([label], index) => `<button type="button" data-stage="${index}" aria-controls="flight-stop-${index}" aria-pressed="false">${label}</button>`).join("")}</div>
<div class="flight-layout"><div class="flight-board" hidden><canvas aria-hidden="true"></canvas></div>
<div class="flight-stops">${studyStages.map(([, title, description, url, action], index) => `<div class="flight-stop" id="flight-stop-${index}"><h4>${title}</h4><p>${description}</p><a href="${url}">${action} <span aria-hidden="true">↗</span></a></div>`).join("")}</div></div></section>`
const newsPage = `${intro([], 'Điểm tin giáo dục', 'Tin mới, viết lại dễ hiểu, kèm nguồn gốc.')}
  <div class="page-filter" data-news-controls hidden role="group" aria-label="Chuyên mục điểm tin">
    <button type="button" data-news-filter="" aria-pressed="true">Tất cả</button>
    <button type="button" data-news-filter="dai-hoc" aria-pressed="false">Đại học</button>
    <button type="button" data-news-filter="tot-nghiep" aria-pressed="false">Thi tốt nghiệp</button>
    <button type="button" data-news-filter="lop-10" aria-pressed="false">Vào lớp 10</button>
    <button type="button" data-news-filter="dau-cap" aria-pressed="false">Lớp 1, lớp 6</button>
  </div>${grid(news.map((item, index) => newsCard(item, index, false)).join(''), 'news-directory')}`

const newsArticle = item => {
  const others = news.map((other, index) => [other, index]).filter(([other]) => other !== item)
  const related = [...others.filter(([other]) => other.category === item.category), ...others.filter(([other]) => other.category !== item.category)].slice(0, 3)
  return `${intro([['/tin-tuc', 'Điểm tin']], item.title, item.summary)}
  <article class="news-article">
    ${publicationMeta(item.source)}
    <div class="article-body"><h2>Tin này nói gì?</h2><ul class="plain-list">${item.points.map(point => `<li>${point}</li>`).join('')}</ul>
    <h2>Ai bị ảnh hưởng?</h2><p>${item.who}</p></div>
    <aside class="article-todo"><h2>Bố mẹ cần làm gì?</h2><p>${item.todo}</p><div class="actions">${ask('Khác', 'Hỏi thêm', 'btn', item.title)}</div></aside>
    <p class="updated">Cập nhật: ${site.checkedAt}</p>
  </article>
  ${block('Tin khác', grid(related.map(([other, index]) => newsCard(other, index, true)).join(''), 'three'))}`
}

const quickQuestions = [
  ['Điểm sàn là gì?', 'Mức tối thiểu để được đăng ký.'],
  ['Điểm chuẩn là gì?', 'Mức trúng tuyển sau khi xét.'],
  ['100 điểm HSA có bằng 20/30 không?', 'Không tự chia tỷ lệ; dùng bảng quy đổi trường công bố.'],
  ['Một ngành có thể xét nhiều tổ hợp không?', 'Có. Bố mẹ tra theo mã ngành và phương thức trong thông báo năm 2027 của trường.'],
  ['Nên xếp nguyện vọng theo thứ tự nào?', `Ngành con muốn nhất đặt trên cùng. Con chỉ trúng tuyển nguyện vọng cao nhất mà con đủ điều kiện. ${a('/nguyen-vong/#plan', 'Mở phiếu nguyện vọng')}.`],
  ['Trường chưa có đề án chính thức thì làm gì?', `Theo dõi ${a('/de-an', 'danh sách đề án')} và web của trường. Đừng dùng số liệu năm trước để chốt nguyện vọng.`]
]
const admissionPage = `${intro([], 'Tuyển sinh đại học 2027', 'Chọn ngành trước, chọn phương thức sau, rồi mới chọn lớp ôn.')}
  ${grid([['/de-an', 'Đề án', 'Trường xét bằng cách nào'], ['/lich-xet-tuyen', 'Lịch', '7 mốc không được quên'], ['/ky-thi-rieng', 'Kỳ thi', 'Con cần thi kỳ nào'], ['/diem-chuan', 'Điểm chuẩn', 'Đọc điểm cho đúng']]
    .map(([href, title, text]) => a(href, `<h3>${title}</h3><p>${text}</p>`, 'card hub-card')).join(''), 'four')}
  ${block('Ngành xét bằng cách nào?', `<p>Ghi ra mã trường, mã ngành và từng phương thức: thi tốt nghiệp, kỳ thi riêng, kết hợp chứng chỉ.</p><div class="actions">${file('phieu-nguyen-vong-2027.csv', 'Tải phiếu ghi (mở bằng Excel)')}${a('/huong-nghiep', 'Con chưa chọn được ngành', 'ghost')}</div>`)}
  ${block('Tổ hợp môn', `<table class="combination-table" aria-label="Mã tổ hợp xét tuyển và môn tương ứng"><thead><tr><th scope="col">Mã</th><th scope="col">Ba môn</th></tr></thead><tbody>${combinations.map(([code, subjects]) => `<tr><th scope="row">${code}</th><td>${subjects}</td></tr>`).join('')}</tbody></table><p>Mỗi trường nhận tổ hợp khác nhau. Bố mẹ kiểm tra trong đề án của đúng ngành.</p>`, 'to-hop')}
  ${block('Hỏi nhanh', faqList(quickQuestions), 'faq')}
  ${callout('Chưa biết con hợp phương thức nào?', 'Gửi mình ngành con thích và điểm hiện tại.', ask('Chọn ngành', 'Nhờ tư vấn'))}`

const methodOptions = [['tot nghiep thpt', 'Điểm thi tốt nghiệp'], ['hoc ba', 'Học bạ'], ['hsa', 'HSA'], ['tsa', 'TSA'], ['v-act', 'V-ACT'], ['spt', 'SPT'], ['sat', 'SAT']]
const schoolsPage = `${intro([['/tuyen-sinh', 'Tuyển sinh đại học']], 'Đề án tuyển sinh 2027', 'Trường nào đã công bố cách tuyển sinh 2027?')}
  <p class="notice">Cập nhật ngày ${site.checkedAt}. Trường ghi “Chính thức” dẫn tới web của trường. Trường ghi “Dự kiến” lấy theo báo chí và có thể thay đổi. Trường ghi “Chưa xác minh” là mình chưa đối chiếu được.</p>
  <section class="school-toolbar" id="school-search" aria-label="Bộ lọc trường">
    <div class="school-filters">
      <label>Tìm trường<input id="filter" type="search" placeholder="Nhập tên hoặc mã trường"></label>
      <label>Miền<select id="region"><option value="">Tất cả</option><option>Miền Bắc</option><option>Miền Trung</option><option>Miền Nam</option></select></label>
      <label>Phương thức<select id="school-method"><option value="">Tất cả</option>${methodOptions.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></label>
      <label>Trạng thái<select id="school-status"><option value="">Tất cả</option><option value="official">Chính thức</option><option value="draft">Dự kiến</option><option value="unpublished">Chưa công bố</option><option value="unverified">Chưa xác minh</option></select></label>
    </div>
    <output id="school-results" aria-live="polite"></output></section>
  ${contentBlock('schools', admissionDefaults.schools)}
  ${block('Khối Công an, Quân đội', grid(card('Công an', '<p>Ba học viện An ninh, Cảnh sát, Chính trị đã công bố: tuyển thẳng, hoặc kết hợp bài thi của Bộ Công an với điểm tốt nghiệp. Trường khác: <strong>Chờ công bố</strong>.</p>', a('/tin-tuc/ba-hoc-vien-cong-an-2027', 'Đọc tin', 'row')) + card('Quân đội', '<p>Sơ tuyển từ 15/01 đến 31/03/2027, đăng ký tại Ban Tuyển sinh quân sự cấp xã, phường nơi thường trú.</p>', a('/tin-tuc/so-tuyen-quan-doi-2027', 'Đọc tin', 'row')), 'two'), 'cong-an')}
  ${callout('Lưu trường con quan tâm', 'Rồi xem lịch xét tuyển để không lỡ hạn.', a('/nguyen-vong/#plan', 'Mở phiếu nguyện vọng', 'btn') + a('/lich-xet-tuyen', 'Xem lịch', 'ghost'))}`

const schedulePage = `${intro([['/tuyen-sinh', 'Tuyển sinh đại học']], 'Lịch xét tuyển 2027', '7 mốc không được quên. Các mốc có thể được điều chỉnh.', `<button class="btn" type="button" data-print>Tải PDF</button>${a('/tep/lich-xet-tuyen-2027.ics', 'Thêm vào lịch điện thoại', 'ghost', ' download')}`)}
  <p class="notice">Đã đối chiếu với Quyết định 3040/QĐ-BGDĐT. Cập nhật ngày ${site.checkedAt}.</p>
  ${contentBlock('schedule', admissionDefaults.schedule)}
  ${callout('Nộp xong lệ phí, con nhớ kiểm tra', 'Xem trạng thái giao dịch và chụp lại màn hình.', a('/cong-dong', 'Vào nhóm nhận nhắc lịch', 'btn'))}`

const examsPage = `${intro([['/tuyen-sinh', 'Tuyển sinh đại học']], 'Kỳ thi riêng và chứng chỉ', 'Con không cần thi tất cả. Chỉ thi kỳ mà ngành con muốn học có nhận.')}
  ${grid(exams.map(([name, host, text, url, slug]) => card(name, `<small>${host}</small><p>${text}</p>`, out(url, 'Cổng chính thức', 'row') + (slug ? a('/goi-on-tap/' + slug, 'Xem gói ôn', 'row') : ask('Chọn gói ôn', 'Hỏi gói ôn', 'row', 'Ôn ' + name)))).join(''), 'three')}
  ${block('Phân vân giữa hai kỳ thi?', `<p>Lập hai cột: ngành dùng được, điểm thi thử, lịch, chi phí, số tuần ôn.</p><div class="actions">${file('so-sanh-hai-ky-thi.csv', 'Tải bảng so sánh (mở bằng Excel)')}</div>`)}`

const gradeTenPage = `${intro([], 'Tuyển sinh vào lớp 10', 'Con lớp 9 có những hướng đi nào?', a('/vao-10/tra-cuu', 'Chọn tỉnh để tra cứu', 'btn') + a('/vao-10/thi-thu', 'Thi thử Toán', 'ghost') + a('/tin-tuc/?chuyen-muc=lop-10', 'Tin vào lớp 10', 'ghost'))}
  ${block('Bốn hướng đi sau lớp 9', grid([
    ['Công lập, tư thục', 'Thi hoặc xét tuyển theo kế hoạch của tỉnh.', 'Tư thục có học phí, hỏi đủ các khoản cả năm.', 'Học hết THPT, thi tốt nghiệp và xét đại học.'],
    ['Trường chuyên', 'Thi thêm môn chuyên, điều kiện riêng từng trường.', 'Tính cả chi phí ôn và đi lại nếu ở xa.', 'Học sâu một môn, vẫn thi tốt nghiệp như các bạn.'],
    ['Giáo dục thường xuyên', 'Xét hồ sơ tại trung tâm nơi con ở.', 'Hỏi học phí theo tháng và phí học nghề kèm.', 'Hoàn thành chương trình thì được dự thi tốt nghiệp THPT.'],
    ['Học nghề, 9+', 'Xét tốt nghiệp THCS.', 'Hỏi phần được miễn giảm và phí dụng cụ.', 'Có bằng nghề sớm. Hỏi rõ điều kiện học liên thông.']
  ].map(([title, condition, cost, future]) => card(title, `<dl><dt>Điều kiện</dt><dd>${condition}</dd><dt>Tổng chi phí</dt><dd>${cost}</dd><dt>Học tiếp</dt><dd>${future}</dd></dl>`)).join(''), 'four'))}
  ${block('Ôn trong 4 tuần cuối', steps(['Làm đề đánh giá', 'Sửa lỗi', 'Luyện tốc độ', 'Thi thử']) + `<div class="actions">${file('ke-hoach-on-4-tuan.csv', 'Tải lịch 4 tuần (mở bằng Excel)')}</div>`, '', 'weeks')}
  ${block('Nếu con đăng ký trường tư thục', grid(card('Cần biết trước', '<ul><li>Đỗ sớm vẫn nên thi vào 10.</li><li>Hỏi rõ tiền giữ chỗ.</li><li>Kiểm tra trường đã được giao chỉ tiêu.</li></ul>') + card('Hỏi trước khi chuyển tiền', '<ul><li>Khoản này tên gì, hoàn lại không?</li><li>Tổng năm đầu bao nhiêu?</li><li>Học bổng giữ với điều kiện nào?</li></ul>'), 'two'), 'tu-thuc')}
  ${callout('Con đang hổng môn nào?', 'Xem gói kèm riêng hoặc học chắc lại kiến thức trên lớp.', a('/goi-on-tap/gia-su-1-kem-1', 'Gia sư 1 kèm 1', 'btn') + a('/goi-on-tap/topclass', 'TopClass', 'ghost'))}`

const giftedPage = `${intro([['/vao-10', 'Vào lớp 10']], 'Thi vào trường chuyên', 'Thi chuyên cần chuẩn bị sớm và có phương án dự phòng.')}
  ${block('Cẩm nang', `<p>Môn chuyên, chỉ tiêu và điểm năm trước, ghi rõ năm. Bản PDF đang được soạn, bố mẹ để lại số để nhận khi có.</p><div class="actions">${ask('Khác', 'Nhận cẩm nang Hà Nội', 'btn', 'Cẩm nang trường chuyên Hà Nội')}${ask('Khác', 'Nhận cẩm nang TP.HCM', 'ghost', 'Cẩm nang trường chuyên TP.HCM')}</div>`)}
  ${block('Bài luyện tuần này', `<div class="exercise"><p><strong>Đề.</strong> Cho hai số dương a, b thỏa mãn a + b = 4. Tìm giá trị nhỏ nhất của P = a² + b² + 8/(ab).</p>
    <details><summary>Gợi ý</summary><p>Đặt t = ab. Viết a² + b² theo t, rồi tìm xem t lớn nhất bằng bao nhiêu.</p></details>
    <details><summary>Lời giải</summary><p>Ta có a² + b² = (a + b)² − 2ab = 16 − 2t, với 0 &lt; t ≤ ((a + b)/2)² = 4.</p><p>Vậy P = 16 − 2t + 8/t. Khi t tăng thì −2t và 8/t đều giảm, nên P nhỏ nhất khi t = 4.</p><p>Khi đó P = 16 − 8 + 2 = 10, đạt được khi a = b = 2.</p></details></div>`)}`

const quizPage = `${intro([['/vao-10', 'Vào lớp 10']], 'Thi thử Toán vào 10', '10 câu, làm trong khoảng 15 phút. Nộp bài là có lời giải từng câu.')}
  <form class="quiz" data-quiz>
    <ol>${mathQuiz.map(([question, options, answer, explain], index) => `<li data-answer="${answer}"><fieldset><legend>${question.replaceAll('<', '&lt;')}</legend><div class="quiz-options">${options.map((option, position) => `<label><input type="radio" name="cau-${index + 1}" value="${position}"><span>${option.replaceAll('<', '&lt;')}</span></label>`).join('')}</div><p data-explain hidden>${explain}</p></fieldset></li>`).join('')}</ol>
    <output class="score-result" data-quiz-result aria-live="polite" hidden><strong></strong><span></span></output>
    <div class="actions"><button class="btn" type="submit">Nộp bài</button><button class="ghost" type="reset">Làm lại</button></div>
  </form>
  ${callout('Con vướng ở phần nào?', 'Chụp câu con làm sai gửi mình, mình gợi ý phần nên ôn lại.', zalo('Nhắn Zalo', 'btn') + a('/goi-on-tap/topclass', 'Xem TopClass', 'ghost'))}`

const gradeTenLookup = `${intro([['/vao-10', 'Vào lớp 10']], 'Điểm chuẩn vào lớp 10', 'Chọn tỉnh để xem nguồn chính thức.')}
  <section class="lookup-panel"><label>Tỉnh/thành<select data-province-lookup><option value="">Chọn tỉnh/thành</option>${provinces.map(name => `<option${name === 'Hà Nội' ? ' data-url="https://hanoi.edu.vn/"' : name === 'TP. Hồ Chí Minh' ? ' data-url="https://hcm.edu.vn/"' : ''}>${name}</option>`).join('')}</select></label>
  <output aria-live="polite" data-province-result>Bảng điểm theo trường đang được đối chiếu với từng Sở GD&amp;ĐT.</output></section>
  ${block('Đọc bảng điểm thế nào?', '<ul class="plain-list"><li>Xem đúng thang điểm. Có nơi nhân hệ số Toán và Ngữ văn.</li><li>So chỉ tiêu với số đăng ký, không chỉ nhìn điểm.</li><li>Trường chuyên có điểm riêng cho từng môn chuyên.</li></ul>')}`

const field = (name, label) => `<label>${label}<input name="${name}" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="0–10"></label>`
const graduationPage = `${intro([], 'Tính điểm tốt nghiệp', 'Nhập điểm thật hoặc điểm dự kiến, kết quả hiện ngay.')}
  <form class="score-tool" data-graduation>
    <div class="score-inputs">
      <fieldset><legend>Điểm trung bình cả năm</legend><div>${field('year10', 'Lớp 10')}${field('year11', 'Lớp 11')}${field('year12', 'Lớp 12')}</div>
        <details class="subject-years"><summary>Tính từ điểm từng môn</summary><p>Ghi điểm cả năm của các môn con học. Môn chỉ có nhận xét thì bỏ qua.</p>
          <table><thead><tr><th scope="col">Môn</th><th scope="col">Lớp 10</th><th scope="col">Lớp 11</th><th scope="col">Lớp 12</th></tr></thead><tbody>${['Ngữ văn', 'Toán', 'Ngoại ngữ', 'Lịch sử', 'Quốc phòng, an ninh', 'Địa lí', 'Kinh tế, pháp luật', 'Vật lí', 'Hóa học', 'Sinh học', 'Công nghệ', 'Tin học', 'Môn khác có điểm'].map(name => `<tr><th scope="row">${name}</th>${[10, 11, 12].map(year => `<td><input data-year-mark="year${year}" aria-label="${name}, lớp ${year}" inputmode="decimal" autocomplete="off" maxlength="5"></td>`).join('')}</tr>`).join('')}</tbody></table></details></fieldset>
      <fieldset><legend>Điểm thi tốt nghiệp</legend><div>${field('exam1', 'Toán')}${field('exam2', 'Ngữ văn')}${field('exam3', 'Môn chọn 1')}${field('exam4', 'Môn chọn 2')}</div>
        <label class="score-check"><input type="checkbox" name="exempt"><span>Con được miễn thi Ngoại ngữ</span></label></fieldset>
      <fieldset><legend>Điểm cộng, nếu có</legend><div>
        <label>Diện ưu tiên<select name="priority"><option value="0">Không có</option><option value="0.25">Diện cộng 0,25</option><option value="0.5">Diện cộng 0,5</option></select></label>
        <label>Giải thưởng<select name="bonus"><option value="0">Không có</option><option value="2">Nhất, nhì, ba quốc gia hoặc nhất tỉnh</option><option value="1.5">Khuyến khích quốc gia hoặc nhì tỉnh</option><option value="1">Ba tỉnh</option></select></label></div></fieldset>
    </div>
    <div class="score-result"><output data-graduation-result aria-live="polite"><strong>Còn thiếu 7 ô điểm</strong><span>Con có thể nhập điểm dự kiến.</span></output>
      <p>Điểm chỉ tính trên máy của con, không gửi đi đâu.</p><button class="ghost" type="reset">Nhập lại</button></div>
  </form>
  ${block('Cách tính', `<ul class="plain-list"><li>Trung bình ba năm học = (lớp 10 + lớp 11 × 2 + lớp 12 × 3) : 6.</li><li>Điểm xét tốt nghiệp = (trung bình bài thi + điểm giải thưởng : 4 + trung bình ba năm học) : 2 + điểm ưu tiên.</li><li>Con đạt khi được từ 5,0 điểm và môn thi nào cũng trên 1,0.</li></ul>${publicationMeta({ status: 'draft', title: 'Dự thảo Quy chế thi tốt nghiệp 2027, theo Tạp chí Giáo dục Việt Nam', url: 'https://giaoduc.net.vn/du-kien-cong-thuc-tinh-diem-xet-tot-nghiep-trung-hoc-pho-thong-2027-post264316.gd', date: '' })}`)}
  ${callout('Đây chưa phải điểm xét đại học', 'Đại học xét theo tổ hợp và phương thức của từng ngành.', a('/nguyen-vong/#plan', 'Mở phiếu nguyện vọng', 'btn') + a('/de-an', 'Tra đề án', 'ghost'))}`

const examSubjects = [['toan', 'Toán'], ['van', 'Ngữ văn'], ['anh', 'Tiếng Anh'], ['li', 'Vật lí'], ['hoa', 'Hóa học'], ['sinh', 'Sinh học'], ['su', 'Lịch sử'], ['dia', 'Địa lí'], ['tin', 'Tin học']]
const wishPage = `${intro([], 'Sắp xếp nguyện vọng', 'Nhập điểm một lần, phiếu tự tính điểm từng tổ hợp, so với điểm chuẩn và gợi ý thứ tự.')}
  <p class="notice">Phiếu tự lưu trên thiết bị của bố mẹ, không gửi về website.</p>
  <span id="plan" class="plan-anchor"></span>
  <section class="wish-planner" id="choices" aria-label="Phiếu nguyện vọng">
    <form>
      <details class="wish-scores" id="wish-scores" open><summary>Bước 1. Điểm của con</summary>
        <div class="subject-grid">${examSubjects.map(([key, label]) => `<label>${label}<input name="mark-${key}" data-subject="${key}" data-label="${label}" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="0–10"></label>`).join('')}</div>
        <div class="priority-grid"><label>Khu vực<select name="mark-area"><option value="0">KV3 hoặc chưa rõ</option><option value="0.25">KV2: +0,25</option><option value="0.5">KV2-NT: +0,5</option><option value="0.75">KV1: +0,75</option></select></label>
        <label>Đối tượng<select name="mark-group"><option value="0">Không có</option><option value="1">Nhóm 2: +1</option><option value="2">Nhóm 1: +2</option></select></label></div>
        <output aria-live="polite"></output><ul></ul>
        <p>Từ 22,5 điểm, điểm ưu tiên giảm dần. Mức cộng theo quy chế 2026, bố mẹ kiểm tra lại khi trường công bố năm 2027. Trường nào có môn chính thì chọn thêm ô “Môn nhân đôi”.</p></details>
      <h2>Bước 2. Các nguyện vọng</h2>
      <p>Đặt ngành con muốn học nhất lên đầu. Chọn ngành trong gợi ý thì mã, trường và điểm chuẩn tự điền.</p>
      <div class="wish-toolbar"><output id="wish-count" aria-live="polite"></output><button class="ghost" type="button" data-add-wish>Thêm nguyện vọng</button></div>
      <ol id="wish-list" class="wish-list"></ol>
      <section class="wish-review" id="wish-review" aria-live="polite" hidden><h3>Bước 3. Nhận xét cả phiếu</h3><ul></ul><p>Mức này chỉ so với điểm chuẩn năm trước, không bảo đảm đỗ hay trượt.</p>
        <div id="wish-suggestion" hidden><h3>Thứ tự gợi ý</h3><ol></ol><p>Ngành khó lên trước, ngành chắc đỗ xuống cuối. Nếu con thích hẳn một ngành hơn, cứ để ngành đó ở trên.</p><button class="btn" type="button">Dùng thứ tự này</button></div></section>
      <datalist id="known-majors">${scoreSchools.flatMap(school => school.rows.map(row => `<option value="${row.major} (${row.code})" data-fill='${JSON.stringify([row.major, row.code, school.name, school.code, row.combination.split(',')[0], mark(row.thpt[2])])}'>${school.name}</option>`)).join('')}</datalist>
      <template id="wish-template">
        <li class="wish-row">
          <div class="wish-row-head"><span class="wish-name"><strong data-wish-number></strong><span class="wish-level" data-wish-level hidden></span></span><div class="wish-order">
            <button type="button" data-move="-1" aria-label="Đưa lên" title="Đưa lên">↑</button>
            <button type="button" data-move="1" aria-label="Đưa xuống" title="Đưa xuống">↓</button>
            <button type="button" data-remove-wish>Xóa</button>
          </div></div>
          <div class="wish-fields">
            <label>Ngành học<input name="major" maxlength="140" list="known-majors" autocomplete="off"></label><label>Mã ngành<input name="majorCode" maxlength="24"></label>
            <label>Trường<input name="school" maxlength="160"></label><label>Mã trường<input name="schoolCode" maxlength="16"></label>
            <label>Phương thức<input name="method" maxlength="120" placeholder="Ví dụ: điểm thi THPT"></label>
            <label>Tổ hợp<input name="combination" maxlength="12" placeholder="A00"></label>
            <label>Môn nhân đôi<select name="double"><option value="">Không</option>${examSubjects.map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
            <label>Điểm của con<input name="score" inputmode="decimal" maxlength="7" placeholder="25,5"></label>
            <label>Điểm chuẩn năm trước<input name="cutoff" inputmode="decimal" maxlength="7" placeholder="24,75"></label>
          </div>
        </li>
      </template>
      <details id="wish-notes" class="wish-notes"><summary>Ghi chú riêng</summary><label>Ghi chú<textarea name="notes" rows="4" maxlength="3000"></textarea></label></details>
      <output id="wish-status" role="status"></output>
      <div class="wish-footer"><button class="btn" type="button" data-review-wishes>Xem nhận xét và gợi ý</button><button class="ghost" type="button" data-export-wishes>Xuất CSV cho Excel</button><button class="ghost" type="submit">Lưu ngay</button></div>
    </form>
  </section>
  ${block('Xếp phiếu thế nào cho đúng?', grid(card('Thích nhất đặt trước', '<p>Con trúng tuyển nguyện vọng cao nhất đủ điểm. Đặt ngành khó lên đầu không làm mất cơ hội ở các ngành sau.</p>') + card('Đủ ba nhóm', '<p>Vài ngành mơ ước, phần lớn vừa sức, và ít nhất hai ngành an toàn mà con vẫn muốn học.</p>') + card('Kiểm tra từng dòng', '<p>Mã trường, mã ngành, tổ hợp và học phí. Sai một mã là thành nguyện vọng khác.</p>'), 'three') + `<div class="actions">${a('/diem-chuan', 'Tra điểm chuẩn', 'btn')}${a('/lich-xet-tuyen', 'Xem mốc đăng ký', 'ghost')}</div>`)}
  ${callout('Muốn có người xem lại cả phiếu?', 'Nhắn mình phiếu của con và mức phí sẽ được báo trước.', ask('Nguyện vọng', 'Nhờ xem phiếu'))}`

const careersPage = `${intro([], 'Bản đồ ngành nghề', 'Con chưa biết chọn ngành? Bắt đầu từ môn con học tốt và việc con thích làm.')}
  <section class="inner-block career-map" id="ban-do-nganh"><h2>Chọn khối con học tốt</h2>
  <div class="career-tabs" hidden role="group" aria-label="Chọn tổ hợp môn">${careerMap.map(([code]) => `<button class="ghost" type="button" data-career-choice="${code}" aria-pressed="false" aria-controls="nganh-${code.toLowerCase()}">${code}</button>`).join('')}</div>
  ${careerMap.map(([code, careers]) => `<div class="career-group" id="nganh-${code.toLowerCase()}" data-career-group="${code}">
    <h3>${code} <span>${combinations.find(([key]) => key === code)[1]}</span></h3>
    <ul class="career-grid">${careers.map(([name, work]) => `<li><h4>${name}</h4><p>${work}</p>${a('/nguyen-vong/?nganh=' + encodeURIComponent(name) + '&amp;to-hop=' + code + '#plan', 'Ghi vào phiếu', 'career-action')}</li>`).join('')}</ul></div>`).join('')}
  <p class="career-note">Đây là gợi ý để tìm hiểu. Bố mẹ kiểm tra tổ hợp của đúng ngành trong ${a('/de-an', 'đề án của trường')}.</p></section>
  <section class="inner-block compact-flight-wrap"><div class="career-art">${heroArt}</div>${studyFlight}</section>
  ${callout('Làm thử trắc nghiệm Holland', 'Kết quả là gợi ý để trò chuyện, không phải kết luận.', ask('Chọn ngành', 'Nhận đường dẫn trắc nghiệm', 'btn', 'Trắc nghiệm Holland'))}`

const scoresPage = `${intro([], 'Điểm chuẩn đại học', 'Xem điểm 3 năm để biết ngành đang tăng hay giảm.')}
  <section class="lookup-panel" data-score-filter hidden>
    <label>Tên ngành hoặc mã<input type="search" placeholder="Ví dụ: Y khoa, IT1" maxlength="60" autocomplete="off"></label>
    <label>Trường<select><option value="">Tất cả</option>${scoreSchools.map(school => `<option value="${school.code}">${school.name}</option>`).join('')}</select></label>
    <label>Phương thức<select><option value="thpt">Điểm thi tốt nghiệp</option><option value="tsa">TSA (Bách khoa)</option></select></label>
    <label>Sắp xếp<select><option value="cao">Điểm cao trước</option><option value="thap">Điểm thấp trước</option></select></label>
    <output aria-live="polite"></output></section>
  <div class="school-cards" hidden>${[...new Set(scoreSchools.map(school => school.region))].map(region => `<section><h2>${region}</h2><div>${scoreSchools.filter(school => school.region === region).map(school => { const marks = school.rows.map(row => row.thpt[2]); return `<button type="button" data-pick-school="${school.code}" aria-pressed="false"><strong>${school.name}</strong><span>${school.code} · ${school.rows.length} ngành</span><span>Điểm 2026: ${mark(Math.min(...marks))} đến ${mark(Math.max(...marks))}</span></button>` }).join('')}</div></section>`).join('')}</div>
  <div class="score-scroll"><table class="score-table" data-score-table><caption class="sr-only">Điểm chuẩn theo ngành, năm 2024 đến 2026</caption>
    <thead><tr><th scope="col">Ngành</th><th scope="col">2024</th><th scope="col">2025</th><th scope="col">2026</th><th scope="col">So với 2025</th><th scope="col"><span class="sr-only">Thêm vào phiếu</span></th></tr></thead>
    <tbody>${scoreSchools.flatMap(school => school.rows.map(row => scoreRow(school, row))).join('')}</tbody></table></div>
  <p class="score-source">Dấu – là năm chưa có số liệu. Mã ngành và cách xét năm 2027 có thể đổi. Nguồn: ${scoreSchools.map(school => `${school.sourceName} (${school.sources.map(([year, url]) => out(url, year)).join(', ')})`).join('; ')}. Trường khác đang được bổ sung.</p>
  ${block('So điểm sao cho đúng?', grid(card('Cùng thang điểm', '<p>Điểm HSA, TSA và thang 30 không so trực tiếp với nhau.</p>') + card('Cùng phương thức', '<p>Một ngành có thể có nhiều điểm chuẩn, mỗi phương thức một mức.</p>') + card('Cùng mã ngành', '<p>Chương trình chuẩn và chất lượng cao thường có điểm khác nhau.</p>'), 'three') + '<p>Điểm năm trước không bảo đảm năm nay.</p>')}
  ${callout('Con quan tâm ngành nào?', 'Tìm trường trước, rồi ghi vào phiếu nguyện vọng.', a('/de-an/#school-search', 'Tìm theo trường', 'btn') + a('/nguyen-vong/#plan', 'Thêm vào nguyện vọng', 'ghost') + a('/vao-10/tra-cuu', 'Điểm vào lớp 10', 'ghost'))}`

const planCards = (plans, zaloOnly) => plans.map(([title, text, price], index) => card(title, `<p>${text}</p>${feeText(price)}`,
  zaloOnly || index === 2 ? zalo('Hỏi qua Zalo', 'btn') : ask('Chọn ngành', 'Đăng ký gói này', 'btn', title), 'plan-card')).join('')
const consultPage = `${intro([], 'Tư vấn hướng nghiệp 1-1', 'Cùng con tìm ngành hợp, chọn trường và phương thức.')}
  ${grid(planCards(consultPlans, false), 'three')}
  ${block('Quy trình', steps(['Chọn gói', 'Điền phiếu', 'Hẹn lịch', 'Thực hiện']))}
  ${block('Hỏi đáp', faqList([['Báo cáo gồm gì?', 'Ngành phù hợp, trường gợi ý, phương thức, việc cần làm.'], ['Có bảo đảm đỗ không?', 'Không. Mình giúp gia đình chọn có cơ sở.'], ['Có hoàn phí không?', 'Mình gửi chính sách hoàn phí bằng văn bản trước khi bố mẹ chuyển tiền.']]))}
  ${leadForm('Tư vấn hướng nghiệp 1-1')}`
const admissionConsultPage = `${intro([['/tu-van', 'Tư vấn']], 'Tư vấn tuyển sinh đại học', 'Thông tin theo đúng ngành con quan tâm.')}
  ${grid(planCards(admissionPlans, true), 'two')}
  ${callout('Cần theo sát hơn?', 'Mình cùng con đi từ chọn ngành đến kỳ thi.', a('/tu-van', 'Xem gói 1-1', 'btn'))}`

const packageGroups = [...new Set(packages.map(item => item.group))]
const packagesPage = `${intro([], 'Gói ôn tập', 'Chọn gói theo ba câu hỏi: con lớp mấy, mục tiêu gần nhất, mỗi tuần có mấy giờ tự học.')}
  <section class="lookup-panel" data-package-filter hidden><label>Con lớp mấy<select name="grade"><option value="">Tất cả các lớp</option>${Array.from({ length: 12 }, (_, index) => `<option value="${index + 1}">Lớp ${index + 1}</option>`).join('')}</select></label>
    <label>Mục tiêu gần nhất<select name="group"><option value="">Tất cả mục tiêu</option>${packageGroups.map(group => `<option>${group}</option>`).join('')}</select></label><output aria-live="polite"></output></section>
  <div class="package-groups">${packageGroups.map(group => `<section class="package-group" data-package-group="${group}" style="--n:${packages.filter(item => item.group === group).length}"><h2>${group}</h2>${grid(packages.filter(item => item.group === group).map(item => packageCard(item).replace('<article ', `<article data-grades="${item.grades.join(' ')}" `)).join(''))}</section>`).join('')}</div>
  <p class="notice">Các gói thuộc hệ sinh thái Galaxy Education và đối tác.</p>
  ${callout('Chưa biết chọn?', 'Nhắn mình ba thông tin: con lớp mấy, mục tiêu gần nhất, mỗi tuần có mấy giờ tự học.', zalo('Nhắn Zalo', 'btn'))}`
const packagePage = item => `${intro([['/goi-on-tap', 'Gói ôn tập']], item.name, item.title + '.', ask('Chọn gói ôn', 'Nhận tư vấn gói này', 'btn', item.name))}
  <div class="grid two package-detail">
    ${card(item.worry, `<p>${item.solution}</p>`, '', 'worry-card')}
    ${card('Phù hợp với ai?', `<p>${item.fit}</p>`)}
  </div>
  ${block('Lộ trình', steps(item.steps))}
  ${block('Học phí và điều kiện', `<p>${item.price || 'Học phí, ưu đãi, hạn và điều kiện hoàn phí thay đổi theo đợt. Bố mẹ nhắn mình để nhận bảng mới nhất trước khi quyết định.'}</p>`)}
  ${block('Hỏi đáp', faqList(item.faq))}
  ${leadForm(item.name)}`

const scholarshipPage = `${intro([], 'Săn học bổng', 'Mỗi trường có suất, mức và hạn riêng theo từng kỳ tuyển sinh.')}
  ${grid([['VinUni', 'Đại học tư thục phi lợi nhuận tại Hà Nội.', 'https://vinuni.edu.vn/'], ['BUV', 'Đại học Anh Quốc Việt Nam, cấp bằng của Anh.', 'https://www.buv.edu.vn/'], ['RMIT Việt Nam', 'Cấp bằng của Đại học RMIT, Úc.', 'https://www.rmit.edu.vn/']]
    .map(([name, text, url]) => card(name, `<p>${text}</p>${name.startsWith('RMIT') ? `<p>${a('#rmit', 'Hạn nộp 05/03/2027')}</p>` : '<p>Bảng học bổng kỳ 2027 đang được đối chiếu.</p>'}`, out(url, 'Web của trường', 'row') + ask('Khác', 'Hỏi học bổng', 'row', 'Học bổng ' + name))).join(''), 'three')}
  ${block('RMIT Việt Nam, kỳ 2027', `${grid(card('Hạn nộp 05/03/2027', '<p>Áp dụng cho học bổng đại học của học sinh Việt Nam. Kết quả công bố ngày 28/05/2027.</p>') + card('Học bổng toàn phần', '<ul><li>7 suất, 100% học phí chương trình cử nhân.</li><li>Điểm trung bình theo tỷ trọng từ 9,0.</li><li>IELTS 6,5, không kỹ năng nào dưới 6,0.</li></ul>') + card('Học bổng bán phần', '<p>Từ 25% đến 50% học phí, theo ngành hoặc thành tích học tập.</p>'), 'three')}<p>Cách tính điểm trung bình: 30% lớp 10, 30% lớp 11, 40% học kỳ 1 lớp 12.</p>${publicationMeta({ status: 'official', title: 'RMIT Việt Nam', url: 'https://www.rmit.edu.vn/vi/hoc-tap-tai-rmit/hoc-bong/hoc-bong-dai-hoc-cho-sinh-vien-tuong-lai/hoc-bong-toan-phan', date: '' })}`, 'rmit')}
  ${block('Lộ trình chuẩn bị', steps(['Xem hồ sơ', 'Chọn ngành', 'Ôn chứng chỉ', 'Viết luận', 'Nộp', 'Phỏng vấn']))}`

const documentsPage = `${intro([], 'Kho tài liệu', 'Tài liệu gọn, dùng được ngay.')}
  ${block('THPT', grid([
    ['Lịch 2027', 'Bảy mốc xét tuyển, thêm thẳng vào lịch điện thoại.', 'lich-xet-tuyen-2027.ics'],
    ['Phiếu nguyện vọng', 'Bảng 15 dòng để ghi ngành, mã trường, phương thức.', 'phieu-nguyen-vong-2027.csv'],
    ['So sánh kỳ thi', 'Hai cột để cân nhắc giữa hai kỳ thi.', 'so-sanh-hai-ky-thi.csv'],
    ['Kế hoạch ôn 6 tháng', 'Việc của con và việc của bố mẹ theo từng tháng.', 'ke-hoach-on-6-thang.csv']
  ].map(([title, text, name]) => card(title, `<p>${text}</p>`, `<a class="row" href="#dang-ky" data-locked>Để lại số để nhận</a><a class="row" href="/tep/${name}" download data-unlock hidden>Tải về</a>`)).join(''), 'four'))}
  ${block('THCS, Tiểu học', `<p>Cẩm nang vào 10, bài tập ở nhà và gợi ý trò chuyện cùng con đang được soạn. Bố mẹ có con lớp 9 dùng trước ${file('ke-hoach-on-4-tuan.csv', 'lịch ôn 4 tuần', '')}.</p>`)}
  ${leadForm('Tài liệu')}`

const videosPage = `${intro([], 'Video tư vấn', 'Những câu bố mẹ hay hỏi, trả lời trong ba ý.')}
  <div class="page-filter" data-topic-filter hidden role="group" aria-label="Chủ đề"><button type="button" data-topic="" aria-pressed="true">Tất cả</button>${videoTopics.map(([id, title]) => `<button type="button" data-topic="${id}" aria-pressed="false">${title}</button>`).join('')}</div>
  ${videoTopics.map(([id, title, items]) => `<section class="inner-block" id="${id}" data-topic-group><h2>${title}</h2>${grid(items.map(videoCard).join(''), 'two')}</section>`).join('')}`

const aboutPage = `${intro([], 'Chào bố mẹ và các con!', 'Câu chuyện của cô Khánh Hoà.')}
  <section class="inner-block story"><div class="guide-photo"><span class="guide-sun" aria-hidden="true"></span><div class="guide-frame"><img src="/nguoi-huong-dan.webp" alt="Cô ${site.teacher} mặc áo dài hồng, tay cầm cành hoa" width="581" height="768"></div><span class="guide-petals" aria-hidden="true">${petals}</span></div>
  <div class="story-copy">${biography.map(text => `<p>${text}</p>`).join('')}${a('/lien-he/#dang-ky', 'Trò chuyện với cô', 'btn')}</div></section>`

const communityPage = `${intro([], 'Cộng đồng phụ huynh', 'Nhóm Zalo theo năm sinh của con.')}
  ${grid(communityGroups.map(([year, text, url]) => card('Phụ huynh ' + year, `<p>${text}</p>`, out(url, 'Vào nhóm Zalo', 'btn'))).join(''), 'four')}
  ${block('Nội quy', '<p>Không đăng quảng cáo, không đăng thông tin riêng của học sinh.</p>')}
  ${block('Năm học này con cần làm gì?', grid(roadmap.map(([year, grade, goal, tasks, href, action]) => card(goal, `<small>${year} · ${grade}</small><ul>${tasks.map(task => `<li>${task}</li>`).join('')}</ul>`, a(href, action, 'row'), 'roadmap-card')).join(''), 'three'), 'lo-trinh')}`

const partnerPage = `${intro([], 'Hợp tác giáo dục', 'Trở thành đại sứ giáo dục online.')}
  ${grid(card('Công việc', '<p>Tìm hiểu nhu cầu, tư vấn chương trình, theo sát học viên.</p>') + card('Đối tượng', '<p>Thầy cô, người làm thêm quan tâm giáo dục.</p>') + card('Quyền lợi', '<p>Theo chính sách của chương trình. Mình gửi bản đầy đủ khi trao đổi.</p>'), 'three')}
  ${callout('Muốn hợp tác?', 'Giới thiệu ngắn về bạn và thời gian có thể tham gia.', zalo('Nhắn Zalo', 'btn') + a('mailto:' + site.email + '?subject=' + encodeURIComponent('Hợp tác giáo dục'), 'Gửi email', 'ghost'))}`

const contactPage = `${intro([], 'Liên hệ', 'Gọi, nhắn Zalo hoặc để lại thông tin.', a('tel:' + site.phone, 'Gọi ' + site.phoneText, 'btn') + zalo('Nhắn Zalo') + a('mailto:' + site.email, site.email, 'ghost'))}
  ${leadForm()}`

const privacyPage = `${intro([], 'Chính sách bảo mật', 'Mình lấy ít thông tin nhất có thể.')}
  <div class="policy">
  ${block('Mình thu thập gì?', '<p>Khi bố mẹ gửi form: họ tên phụ huynh, số điện thoại hoặc Zalo, lớp của con, tỉnh/thành và nhu cầu. Mình không yêu cầu giấy tờ, ảnh hay họ tên của con.</p>')}
  ${block('Dùng để làm gì?', '<p>Để liên hệ và tư vấn đúng nội dung bố mẹ đã chọn. Mình hỏi trước nếu cần chuyển thông tin cho đơn vị cung cấp khóa học.</p>')}
  ${block('Lưu ở đâu?', '<p>Yêu cầu tư vấn lưu trên máy chủ của website, chỉ người quản trị xem được. Phiếu nguyện vọng chỉ lưu trên thiết bị của bố mẹ.</p>')}
  ${block('Sửa hoặc xóa', `<p>Bố mẹ nhắn Zalo ${zalo(site.phoneText, '')} hoặc email ${a('mailto:' + site.email, site.email)} để xem, sửa hoặc xóa thông tin đã gửi.</p>`)}
  <p class="updated">Cập nhật: ${site.checkedAt}</p></div>`

// [đường dẫn, tiêu đề SEO, nội dung, mô tả, script riêng, từ khóa tìm kiếm]
const pages = [
  ['/', 'Thông tin – Tư vấn tuyển sinh đại học 2027 và gói ôn thi', home, 'Thông tin từ nguồn chính thức và lộ trình ôn phù hợp với sức học của con.', ['refraction.js'], null],
  ['/tin-tuc', 'Tin tuyển sinh mới nhất cho phụ huynh', newsPage, 'Tin mới, viết lại dễ hiểu, kèm nguồn gốc.', [], ['Điểm tin giáo dục', 'Thông tin', 'tin tức tuyển sinh']],
  ...news.map(item => ['/tin-tuc/' + item.slug, item.title, newsArticle(item), item.summary, [], null]),
  ['/tuyen-sinh', 'Tuyển sinh đại học 2027: phương thức, tổ hợp, kỳ thi', admissionPage, 'Chọn ngành trước, chọn phương thức sau, rồi mới chọn lớp ôn.', [], ['Tuyển sinh đại học 2027', 'Thông tin', 'phương thức tổ hợp điểm sàn điểm chuẩn ' + combinations.flat().join(' ')]],
  ['/de-an', 'Đề án tuyển sinh 2027 các trường đại học', schoolsPage, 'Trường nào đã công bố cách tuyển sinh 2027, kèm nguồn.', [], ['Đề án tuyển sinh 2027', 'Thông tin', 'danh sách trường mã trường chỉ tiêu công an quân đội']],
  ['/lich-xet-tuyen', 'Lịch xét tuyển đại học 2027 cho 2K9', schedulePage, 'Bảy mốc xét tuyển đại học 2027 không được quên.', [], ['Lịch xét tuyển 2027', 'Thông tin', 'mốc đăng ký lệ phí nhập học']],
  ['/ky-thi-rieng', 'HSA, TSA, V-ACT, SPT, SAT, IELTS: chọn kỳ thi nào', examsPage, 'Chỉ thi kỳ mà ngành con muốn học có nhận.', [], ['Kỳ thi riêng và chứng chỉ', 'Thông tin', exams.map(item => item[0] + ' ' + item[1]).join(' ') + ' đánh giá năng lực tư duy']],
  ['/vao-10', 'Tuyển sinh vào lớp 10 năm 2027', gradeTenPage, 'Bốn hướng đi sau lớp 9 và kế hoạch ôn 4 tuần.', [], ['Tuyển sinh vào lớp 10', 'Thông tin', 'lớp 9 công lập tư thục học nghề thường xuyên']],
  ['/vao-10/tra-cuu', 'Tra cứu điểm chuẩn vào lớp 10', gradeTenLookup, 'Nguồn điểm chuẩn vào lớp 10 theo tỉnh/thành.', [], ['Điểm chuẩn vào lớp 10', 'Công cụ', 'tra cứu tỉnh sở giáo dục']],
  ['/vao-10/thi-thu', 'Thi thử Toán vào lớp 10 có lời giải', quizPage, 'Bài luyện 10 câu Toán vào lớp 10, chấm điểm và có lời giải ngay.', ['quiz.js'], ['Thi thử Toán vào 10', 'Công cụ', 'đề luyện trắc nghiệm toán lớp 9 lời giải']],
  ['/truong-chuyen', 'Thi vào trường chuyên: cẩm nang và đề luyện', giftedPage, 'Cẩm nang và bài luyện hằng tuần cho con thi chuyên.', [], ['Thi vào trường chuyên', 'Thông tin', 'môn chuyên đề luyện cẩm nang']],
  ['/nguyen-vong', 'Công cụ sắp xếp nguyện vọng đại học 2027', wishPage, 'Ghi, xếp thứ tự và tải về tối đa 15 nguyện vọng.', ['wish-planner.js'], ['Sắp xếp nguyện vọng', 'Công cụ', 'phiếu sổ nguyện vọng excel csv thứ tự']],
  ['/tinh-diem-tot-nghiep', 'Tính điểm xét tốt nghiệp THPT 2027', graduationPage, 'Nhập điểm học bạ và điểm thi để tính điểm xét tốt nghiệp 2027.', ['graduation.js'], ['Tính điểm tốt nghiệp', 'Công cụ', 'điểm xét tốt nghiệp thpt học bạ miễn thi ngoại ngữ']],
  ['/huong-nghiep', 'Chọn ngành theo khối và sở thích', careersPage, 'Bản đồ ngành nghề theo môn con học tốt.', ['study-flight.js'], ['Bản đồ ngành nghề', 'Công cụ', 'hướng nghiệp khối sở thích holland trắc nghiệm']],
  ['/diem-chuan', 'Điểm chuẩn đại học 2024–2026', scoresPage, 'Tra điểm chuẩn ba năm theo ngành và trường.', ['score-table.js'], ['Điểm chuẩn đại học', 'Điểm chuẩn', 'điểm trúng tuyển thang điểm']],
  ['/tu-van', 'Tư vấn chọn ngành, chọn trường 1-1', consultPage, 'Cùng con tìm ngành hợp, chọn trường và phương thức.', [], ['Tư vấn hướng nghiệp 1-1', 'Tư vấn', 'gói đồng hành cố vấn chỉ dẫn']],
  ['/tu-van/tuyen-sinh', 'Tư vấn thông tin tuyển sinh đại học', admissionConsultPage, 'Thông tin tuyển sinh theo ngành con quan tâm.', [], ['Tư vấn tuyển sinh đại học', 'Tư vấn', 'gói thông tin chỉ dẫn']],
  ['/goi-on-tap', 'Gói ôn thi Galaxy Education theo lớp', packagesPage, 'Chọn gói ôn theo lớp và mục tiêu của con.', [], ['Gói ôn tập', 'Tư vấn', 'khóa học ôn thi galaxy education']],
  ...packages.map(item => ['/goi-on-tap/' + item.slug, item.name + ': ' + item.title, packagePage(item), item.solution, [], [item.name, 'Gói ôn tập', item.title + ' ' + item.solution + ' ' + item.fit]]),
  ['/hoc-bong', 'Học bổng VinUni, BUV, RMIT Việt Nam', scholarshipPage, 'Lộ trình chuẩn bị hồ sơ học bổng.', [], ['Săn học bổng', 'Học bổng', 'vinuni buv rmit']],
  ['/tai-lieu', 'Tài liệu miễn phí cho phụ huynh, học sinh', documentsPage, 'Tài liệu gọn, dùng được ngay.', [], ['Kho tài liệu', 'Tài liệu', 'tải lịch phiếu nguyện vọng kế hoạch ôn']],
  ['/video', 'Video tư vấn tuyển sinh, hướng nghiệp', videosPage, 'Những câu bố mẹ hay hỏi.', [], ['Video tư vấn', 'Tài liệu', videoTopics.flatMap(([, title, items]) => [title, ...items.map(item => item[0])]).join(' ')]],
  ['/gioi-thieu', 'Câu chuyện của cô Khánh Hoà', aboutPage, 'Cô Khánh Hoà, người đồng hành cùng phụ huynh và học sinh.', [], ['Cô Khánh Hoà', 'Giới thiệu', 'chủ kênh người hướng dẫn giảng viên']],
  ['/cong-dong', 'Nhóm Zalo phụ huynh theo năm sinh', communityPage, 'Nhóm phụ huynh 2K9, 2K10, 2K11, 2K12.', [], ['Cộng đồng phụ huynh', 'Giới thiệu', 'nhóm zalo 2k9 2k10 2k11 2k12 lộ trình theo năm sinh']],
  ['/hop-tac', 'Trở thành đại sứ giáo dục online', partnerPage, 'Hợp tác tư vấn chương trình giáo dục online.', [], ['Hợp tác giáo dục', 'Giới thiệu', 'đại sứ cộng tác']],
  ['/lien-he', 'Liên hệ', contactPage, 'Gọi, nhắn Zalo hoặc để lại thông tin.', [], ['Liên hệ', 'Giới thiệu', 'đăng ký tư vấn điện thoại zalo email']],
  ['/bao-mat', 'Chính sách bảo mật', privacyPage, 'Cách website dùng và bảo vệ thông tin của bố mẹ.', [], ['Chính sách bảo mật', 'Giới thiệu', 'dữ liệu cá nhân']]
]
// Đường dẫn cũ vẫn mở được.
const redirects = { '/diem-tin': '/tin-tuc', '/tuyen-sinh-dai-hoc': '/tuyen-sinh', '/de-an-tuyen-sinh-2027': '/de-an', '/lich-xet-tuyen-2027': '/lich-xet-tuyen', '/khoa-hoc': '/goi-on-tap' }

const outputDirectory = path.join(__dirname, 'dist')
const assets = ['admissions-study-desk.svg', 'favicon.svg', 'nguoi-huong-dan.webp', 'motion.js', 'style.css', 'ui.js', 'lead-form.js', 'interact.js', 'site-search.js', 'wish-planner.js', 'graduation.js', 'score-table.js', 'quiz.js', 'refraction.js', 'study-flight.js']
fs.mkdirSync(path.join(outputDirectory, 'tep'), { recursive: true })
fs.cpSync(path.join(__dirname, 'fonts', 'be-vietnam-pro'), path.join(outputDirectory, 'fonts', 'be-vietnam-pro'), { recursive: true })
fs.cpSync(path.join(__dirname, 'fonts', 'lora'), path.join(outputDirectory, 'fonts', 'lora'), { recursive: true })
for (const asset of assets) fs.copyFileSync(path.join(__dirname, asset), path.join(outputDirectory, asset))

const csv = rows => '\uFEFF' + rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
for (const [name, rows] of Object.entries(downloads)) fs.writeFileSync(path.join(outputDirectory, 'tep', name), csv(rows))
const utc = value => new Date(value + ':00+07:00').toISOString().replace(/[-:]|\.\d+/g, '')
fs.writeFileSync(path.join(outputDirectory, 'tep', 'lich-xet-tuyen-2027.ics'), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cohoahocmai.com//Lich xet tuyen 2027//VI',
  ...admissionDefaults.schedule.flatMap(item => ['BEGIN:VEVENT', `UID:${item.id}-2027@cohoahocmai.com`, 'DTSTAMP:20261231T000000Z', 'DTSTART:' + utc(item.milestoneAt), 'SUMMARY:' + item.title, 'DESCRIPTION:' + item.date.replaceAll(',', '\\,'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + item.title, 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n'))

const staticSearch = [
  ...pages.filter(page => page[5]).map(([href, , , , , [title, category, keywords]]) => ({ href: href + '/', title, category, keywords })),
  { href: '/tuyen-sinh/#to-hop', title: 'Bảng tổ hợp môn', category: 'Thông tin', keywords: combinations.flat().join(' ') },
  ...news.map(item => ({ href: `/tin-tuc/${item.slug}/`, title: item.title, category: item.label, keywords: item.summary })),
  ...scoreSchools.flatMap(school => school.rows.map(row => ({ href: `/diem-chuan/?q=${encodeURIComponent(row.code)}&truong=${school.code}`, title: row.major, category: `Điểm chuẩn · ${school.name.replace('Trường ', '')} · ${mark(row.thpt[2])}`, keywords: row.code + ' ' + row.combination }))),
  ...careerMap.flatMap(([code, careers]) => careers.map(([title, work]) => ({ href: `/huong-nghiep/#nganh-${code.toLowerCase()}`, title, category: `Ngành nghề · ${code}`, keywords: code + ' ' + work }))),
  ...admissionSearchEntries(admissionDefaults.schools, admissionDefaults.schedule)
]
fs.writeFileSync(path.join(outputDirectory, 'search-index.json'), JSON.stringify(staticSearch))
const embeddedSearch = `<script type="application/json" id="search-index-data">${JSON.stringify(staticSearch).replaceAll('<', '\\u003c')}</script>`

function writePage(route, html) {
  const directory = path.join(outputDirectory, route)
  fs.mkdirSync(directory, { recursive: true })
  const prefix = path.relative(directory, outputDirectory).split(path.sep).join('/') || '.'
  fs.writeFileSync(path.join(directory, 'index.html'), html.replace(/\b(href|src)="\/(?!\/)([^"?#]*)([^"]*)"/g, (_, attribute, pathname, suffix) => {
    const target = pathname && !pathname.includes('.') && !pathname.endsWith('/') ? pathname + '/' : pathname
    return attribute + '="' + prefix + '/' + target + suffix + '"'
  }))
}
for (const [route, title, body, description, scripts] of pages) {
  const isHome = route === '/'
  writePage(route, `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${description}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>${title} – ${site.name}</title><link rel="stylesheet" href="/style.css"><body><a class="skip-link" href="#main">Đến nội dung chính</a>${header}<main id="main" tabindex="-1" class="${isHome ? 'home' : 'wrap inner'}">${body}</main>${footer}${embeddedSearch}${['ui.js', 'motion.js', 'lead-form.js', 'interact.js'].map(name => `<script src="/${name}"></script>`).join('')}<script src="/site-search.js" defer></script>${scripts.map(name => `<script src="/${name}"></script>`).join('')}</body></html>`)
}
for (const [from, to] of Object.entries(redirects)) {
  writePage(from, `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Trang đã chuyển – ${site.name}</title><p>Trang đã chuyển sang ${a(to, 'địa chỉ mới')}.</p><script>location.replace(document.querySelector('a').href + location.search + location.hash)</script></html>`)
}
