const fs = require('node:fs')
const path = require('node:path')
const { publicationMeta, admissionDefaults, contentBlock, admissionSearchEntries } = require('./admissions')
const { site, commission, packages, news, videoTopics, exams, consultPlans, admissionPlans, biography, communityGroups, provinces, downloads } = require('./content')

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
  ['Công cụ', [['', [['/nguyen-vong', 'Sắp xếp nguyện vọng'], ['/huong-nghiep', 'Bản đồ ngành nghề'], ['/vao-10/tra-cuu', 'Điểm chuẩn vào lớp 10']]]]],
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
    <ul id="search-results" aria-label="Kết quả tìm kiếm"></ul>
  </div>
</section>`
const footer = `<footer class="site-footer">
  <div class="wrap grid">
    <div>${logo}<p>${site.tagline}</p><p>Zalo: ${zalo(site.phoneText, '')}<br>Email: ${a('mailto:' + site.email, site.email)}</p></div>
    ${[
      ['Tuyển sinh', [['/tuyen-sinh', 'Tuyển sinh đại học'], ['/de-an', 'Đề án 2027'], ['/lich-xet-tuyen', 'Lịch xét tuyển'], ['/vao-10', 'Vào lớp 10']]],
      ['Đồng hành', [['/tu-van', 'Tư vấn 1-1'], ['/goi-on-tap', 'Gói ôn tập'], ['/cong-dong', 'Nhóm phụ huynh'], ['/tai-lieu', 'Tài liệu']]],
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

const packageCard = item => card(item.name, `<small>${item.audience}</small><p>${item.short}</p>`, a('/goi-on-tap/' + item.slug, 'Xem chi tiết', 'row') + ask('Chọn gói ôn', 'Hỏi', 'row', item.name))
const newsCard = (item, index, overview) => {
  const content = `<div class="news-meta"><span>${item.label}</span>${item.source.date ? `<time datetime="${item.source.date}">${item.source.date.split('-').reverse().join('/')}</time>` : ''}</div><h3>${item.title}</h3><p>${item.summary}</p>`
  return overview
    ? `<a class="news-story" data-news-category="${item.category}" href="/tin-tuc/#tin-${index + 1}">${content}<span class="story-link">Đọc điểm tin</span></a>`
    : `<article class="news-story" id="tin-${index + 1}" data-news-category="${item.category}">${content}
      <details class="news-detail"><summary>Đọc và xem việc cần làm</summary>
        <h4>Tin này nói gì?</h4><ul>${item.points.map(point => `<li>${point}</li>`).join('')}</ul>
        <h4>Ai bị ảnh hưởng?</h4><p>${item.who}</p>
        <h4>Bố mẹ cần làm gì?</h4><p>${item.todo}</p>
        ${ask('Khác', 'Hỏi thêm', 'row', item.title)}
      </details>${publicationMeta(item.source)}<small class="updated">Cập nhật: ${site.checkedAt}</small></article>`
}
const videoCard = ([question, points, href, action, video]) => card(question,
  `${video ? `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${video}" title="${question}" loading="lazy" allowfullscreen></iframe></div>` : ''}<ul>${points.map(point => `<li>${point}</li>`).join('')}</ul>`, a(href, action, 'row'), 'video-card')

const petals = Array.from({ length: 7 }, () => '<i></i>').join('')
const heroArt = fs.readFileSync(path.join(__dirname, 'admissions-study-desk.svg'), 'utf8').replace(/^\uFEFF/, '')
  .replace('<svg ', '<svg role="img" aria-label="Sổ tay, bút chì và máy bay giấy trên bàn học" preserveAspectRatio="xMidYMid slice" ')

const home = `
  <div class="ambient-sun" aria-hidden="true"><span class="ambient-wash"></span><span class="ambient-reflections"></span><span class="ambient-rays"></span><canvas class="ambient-particles"></canvas></div>
  <section class="hero hero-teacher wrap" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="hero-topics">Tư vấn · Tuyển sinh · Ôn thi</p>
      <h1 id="hero-title">Chọn <span class="hero-nowrap"><span class="hero-highlight">đúng ngành</span>,</span> ôn đúng hướng cho mùa thi 2027</h1>
      <p>Thông tin từ nguồn chính thức và lộ trình ôn phù hợp với sức học của con.</p>
      <div class="hero-actions">${ask('Chọn ngành', 'Nhận tư vấn lộ trình')} ${a('/goi-on-tap', 'Xem gói ôn', 'ghost')}</div>
    </div>
    <div class="guide-photo">
      <span class="guide-sun" aria-hidden="true"></span>
      <div class="guide-frame"><img src="/nguoi-huong-dan.webp" alt="Cô ${site.teacher} mặc áo dài hồng, tay cầm cành hoa" width="581" height="768" fetchpriority="high"></div>
      <span class="guide-petals" aria-hidden="true">${petals}</span>
    </div>
  </section>

  <section class="wrap home-search" aria-labelledby="home-search-title">
    <h2 id="home-search-title">Con đang quan tâm trường hay ngành nào?</h2>
    <form data-home-search role="search"><input type="search" aria-label="Tên trường hoặc ngành" placeholder="Gõ tên trường hoặc ngành…" maxlength="100"><button class="btn" type="submit">Tìm</button></form>
    <p>${['Miền Bắc', 'Miền Trung', 'Miền Nam'].map(region => a('/de-an/?vung=' + encodeURIComponent(region) + '#school-search', region)).join('')}</p>
  </section>

  <section class="band needs-band"><h2>Bố mẹ cần gì hôm nay?</h2><div class="quick-access">
    ${[
      ['/lich-xet-tuyen', 'Xem lịch và đề án 2027', 'Mốc thời gian và cách xét của từng trường', 'calendar'],
      ['/goi-on-tap', 'Chọn gói ôn theo lớp của con', 'Từ tiểu học đến lớp 12', 'book'],
      ['/lien-he/#dang-ky', 'Hỏi riêng về ngành, nguyện vọng', 'Mình trả lời trong 1 ngày', 'notes']
    ].map(([href, title, text, kind]) => a(href, `<span class="guide-icon ${kind}">${icon(kind)}</span><span><strong>${title}</strong><small>${text}</small></span><span class="quick-arrow">${icon('chevron')}</span>`, 'quick-link')).join('')}
  </div></section>

  <section class="band timeline-band" id="timeline">
    <div class="dates"><div><h2>Mốc cần nhớ</h2>${a('/lich-xet-tuyen', 'Xem đủ 7 mốc', 'ghost')}</div><div>${contentBlock('timeline', admissionDefaults.schedule)}</div></div>
  </section>

  <section class="band packages-band"><h2>Ôn theo mục tiêu của con</h2>
    ${grid(['topuni-2027', 'easy-ielts', 'gia-su-1-kem-1'].map(slug => packageCard(packages.find(item => item.slug === slug))).join(''), 'three')}
  </section>

  <section class="band news-band" id="tin"><h2>Có gì mới cho 2K9?</h2>${a('/tin-tuc', 'Tất cả điểm tin', 'more')}
    ${grid(news.map((item, index) => [item, index]).filter(([item]) => item.category === 'dai-hoc').map(([item, index]) => newsCard(item, index, true)).join(''), 'news-overview')}
  </section>

  <section class="band asks-band"><h2>Bố mẹ hỏi nhiều</h2>${a('/video', 'Xem theo chủ đề', 'more')}
    ${grid([videoTopics[0][2][0], videoTopics[1][2][0], videoTopics[3][2][0]].map(videoCard).join(''), 'three')}
  </section>

  <section class="band about-band" id="gioi-thieu"><div>
    <h2>Mình là ${site.teacher}</h2>
    <p>Mình là giảng viên Bộ môn Toán – Tin, Trường Đại học Y Dược Thái Bình. Mình đang đồng hành cùng Galaxy Education để kết nối phụ huynh, học sinh với các chương trình học trực tuyến, và có nhận hoa hồng khi gia đình đăng ký.</p>
    ${a('/gioi-thieu', 'Đọc câu chuyện của mình', 'ghost')}
  </div></section>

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
const newsPage = `${intro([], 'Điểm tin giáo dục', 'Tin mới, viết lại dễ hiểu, kèm nguồn gốc.')}
  <div class="page-filter" data-news-controls hidden role="group" aria-label="Chuyên mục điểm tin">
    <button type="button" data-news-filter="" aria-pressed="true">Tất cả</button>
    <button type="button" data-news-filter="dai-hoc" aria-pressed="false">Đại học</button>
    <button type="button" data-news-filter="lop-10" aria-pressed="false">Vào lớp 10</button>
  </div>${grid(news.map((item, index) => newsCard(item, index, false)).join(''), 'news-directory')}`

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
  ${block('Khối Công an, Quân đội', grid(card('Công an', '<p>Dự kiến kết hợp bài thi đánh giá của Bộ Công an với kết quả thi tốt nghiệp THPT, theo Báo Dân trí ngày 30/12/2026. Phương án chính thức: <strong>Chờ công bố</strong>.</p>') + card('Quân đội', '<p><strong>Chờ công bố</strong>. Bố mẹ hỏi thêm ban chỉ huy quân sự nơi con cư trú về sơ tuyển.</p>'), 'two'), 'cong-an')}
  ${callout('Lưu trường con quan tâm', 'Rồi xem lịch xét tuyển để không lỡ hạn.', a('/nguyen-vong/#plan', 'Mở phiếu nguyện vọng', 'btn') + a('/lich-xet-tuyen', 'Xem lịch', 'ghost'))}`

const schedulePage = `${intro([['/tuyen-sinh', 'Tuyển sinh đại học']], 'Lịch xét tuyển 2027', '7 mốc không được quên. Các mốc có thể được điều chỉnh.', `<button class="btn" type="button" data-print>Tải PDF</button>${a('/tep/lich-xet-tuyen-2027.ics', 'Thêm vào lịch điện thoại', 'ghost', ' download')}`)}
  <p class="notice">Đã đối chiếu với Quyết định 3040/QĐ-BGDĐT. Cập nhật ngày ${site.checkedAt}.</p>
  ${contentBlock('schedule', admissionDefaults.schedule)}
  ${callout('Nộp xong lệ phí, con nhớ kiểm tra', 'Xem trạng thái giao dịch và chụp lại màn hình.', a('/cong-dong', 'Vào nhóm nhận nhắc lịch', 'btn'))}`

const examsPage = `${intro([['/tuyen-sinh', 'Tuyển sinh đại học']], 'Kỳ thi riêng và chứng chỉ', 'Con không cần thi tất cả. Chỉ thi kỳ mà ngành con muốn học có nhận.')}
  ${grid(exams.map(([name, host, text, url, slug]) => card(name, `<small>${host}</small><p>${text}</p>`, out(url, 'Cổng chính thức', 'row') + (slug ? a('/goi-on-tap/' + slug, 'Xem gói ôn', 'row') : ask('Chọn gói ôn', 'Hỏi gói ôn', 'row', 'Ôn ' + name)))).join(''), 'three')}
  ${block('Phân vân giữa hai kỳ thi?', `<p>Lập hai cột: ngành dùng được, điểm thi thử, lịch, chi phí, số tuần ôn.</p><div class="actions">${file('so-sanh-hai-ky-thi.csv', 'Tải bảng so sánh (mở bằng Excel)')}</div>`)}`

const gradeTenPage = `${intro([], 'Tuyển sinh vào lớp 10', 'Con lớp 9 có những hướng đi nào?', a('/vao-10/tra-cuu', 'Chọn tỉnh để tra cứu', 'btn') + a('/tin-tuc/?chuyen-muc=lop-10', 'Tin vào lớp 10', 'ghost'))}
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

const gradeTenLookup = `${intro([['/vao-10', 'Vào lớp 10']], 'Điểm chuẩn vào lớp 10', 'Chọn tỉnh để xem nguồn chính thức.')}
  <section class="lookup-panel"><label>Tỉnh/thành<select data-province-lookup><option value="">Chọn tỉnh/thành</option>${provinces.map(name => `<option${name === 'Hà Nội' ? ' data-url="https://hanoi.edu.vn/"' : name === 'TP. Hồ Chí Minh' ? ' data-url="https://hcm.edu.vn/"' : ''}>${name}</option>`).join('')}</select></label>
  <output aria-live="polite" data-province-result>Bảng điểm theo trường đang được đối chiếu với từng Sở GD&amp;ĐT.</output></section>
  ${block('Đọc bảng điểm thế nào?', '<ul class="plain-list"><li>Xem đúng thang điểm. Có nơi nhân hệ số Toán và Ngữ văn.</li><li>So chỉ tiêu với số đăng ký, không chỉ nhìn điểm.</li><li>Trường chuyên có điểm riêng cho từng môn chuyên.</li></ul>')}`

const wishPage = `${intro([], 'Sắp xếp nguyện vọng', 'Ghi tối đa 15 nguyện vọng, đổi thứ tự và tải về Excel.', '<button class="btn" type="button" id="plan">Mở phiếu nguyện vọng</button>')}
  <output class="action-feedback" id="plan-feedback" aria-live="polite"></output>
  ${block('Ba việc cần làm', steps(['Ghi ngành và trường con thích', 'Đưa ngành con muốn nhất lên trên cùng', 'Giữ vài nguyện vọng dự phòng']) + '<p>Phiếu chỉ lưu trên thiết bị của bố mẹ, không gửi về website.</p>')}
  ${callout('Muốn có người xem lại cả phiếu?', 'Nhắn mình phiếu của con và mức phí sẽ được báo trước.', ask('Nguyện vọng', 'Nhờ xem phiếu'))}
  <dialog id="choices" aria-labelledby="choices-title">
    <form>
      <button class="icon-close" type="button" data-close-plan aria-label="Đóng danh sách">✕</button>
      <h2 id="choices-title">Phiếu nguyện vọng</h2>
      <p>Phiếu này lưu tối đa 15 lựa chọn trên thiết bị. Đặt ngành con muốn học nhất lên đầu.</p>
      <div class="wish-toolbar"><output id="wish-count" aria-live="polite"></output><button class="ghost" type="button" data-add-wish>Thêm nguyện vọng</button></div>
      <ol id="wish-list" class="wish-list"></ol>
      <template id="wish-template">
        <li class="wish-row">
          <div class="wish-row-head"><strong data-wish-number></strong><div class="wish-order">
            <button type="button" data-move="-1" aria-label="Đưa lên" title="Đưa lên">↑</button>
            <button type="button" data-move="1" aria-label="Đưa xuống" title="Đưa xuống">↓</button>
            <button type="button" data-remove-wish>Xóa</button>
          </div></div>
          <div class="wish-fields">
            <label>Ngành học<input name="major" maxlength="140"></label><label>Mã ngành<input name="majorCode" maxlength="24"></label>
            <label>Trường<input name="school" maxlength="160"></label><label>Mã trường<input name="schoolCode" maxlength="16"></label>
            <label>Phương thức<input name="method" maxlength="120" placeholder="Ví dụ: điểm thi THPT"></label>
            <label>Tổ hợp<input name="combination" maxlength="12" placeholder="A00"></label>
          </div>
        </li>
      </template>
      <details id="wish-notes" class="wish-notes"><summary>Ghi chú riêng</summary><label>Ghi chú<textarea name="notes" rows="4" maxlength="3000"></textarea></label></details>
      <output id="wish-status" role="status"></output>
      <div class="wish-footer"><button class="ghost" type="button" data-export-wishes>Xuất CSV cho Excel</button><button class="btn" type="submit">Lưu danh sách</button></div>
    </form>
  </dialog>`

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
  <p class="notice">Bảng điểm 2024–2026 theo trường và ngành đang được đối chiếu. Trong lúc chờ, bố mẹ xem điểm trên web của từng trường.</p>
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
  <p class="notice">Các gói thuộc hệ sinh thái Galaxy Education và đối tác. ${commission}</p>
  ${callout('Chưa biết chọn?', 'Nhắn mình ba thông tin: con lớp mấy, mục tiêu gần nhất, mỗi tuần có mấy giờ tự học.', zalo('Nhắn Zalo', 'btn'))}`
const packagePage = item => `${intro([['/goi-on-tap', 'Gói ôn tập']], item.name, item.title + '.', ask('Chọn gói ôn', 'Nhận tư vấn gói này', 'btn', item.name))}
  <div class="grid two package-detail">
    ${card(item.worry, `<p>${item.solution}</p>`, '', 'worry-card')}
    ${card('Phù hợp với ai?', `<p>${item.fit}</p>`)}
  </div>
  ${block('Lộ trình', steps(item.steps))}
  ${block('Học phí và điều kiện', `<p>${item.price || 'Học phí, ưu đãi, hạn và điều kiện hoàn phí thay đổi theo đợt. Bố mẹ nhắn mình để nhận bảng mới nhất trước khi quyết định.'}</p>`)}
  ${block('Hỏi đáp', faqList(item.faq))}
  <p class="notice">${commission}</p>
  ${leadForm(item.name)}`

const scholarshipPage = `${intro([], 'Săn học bổng', 'Mỗi trường có suất, mức và hạn riêng theo từng kỳ tuyển sinh.')}
  ${grid([['VinUni', 'Đại học tư thục phi lợi nhuận tại Hà Nội.', 'https://vinuni.edu.vn/'], ['BUV', 'Đại học Anh Quốc Việt Nam, cấp bằng của Anh.', 'https://www.buv.edu.vn/'], ['RMIT Việt Nam', 'Cấp bằng của Đại học RMIT, Úc.', 'https://www.rmit.edu.vn/']]
    .map(([name, text, url]) => card(name, `<p>${text}</p><p>Bảng học bổng kỳ 2027 đang được đối chiếu.</p>`, out(url, 'Web của trường', 'row') + ask('Khác', 'Hỏi học bổng', 'row', 'Học bổng ' + name))).join(''), 'three')}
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
  <div class="story-copy">${biography.map(text => `<p>${text}</p>`).join('')}<p class="notice">${commission}</p>${a('/lien-he/#dang-ky', 'Trò chuyện với cô', 'btn')}</div></section>`

const communityPage = `${intro([], 'Cộng đồng phụ huynh', 'Nhóm Zalo theo năm sinh của con.')}
  ${grid(communityGroups.map(([year, text, url]) => card('Phụ huynh ' + year, `<p>${text}</p>`, out(url, 'Vào nhóm Zalo', 'btn'))).join(''), 'four')}
  ${block('Nội quy', '<p>Không đăng quảng cáo, không đăng thông tin riêng của học sinh.</p>')}
  ${block('Lộ trình theo lớp', grid([['Lớp 12', 'Chốt ngành, phương thức.', '/tuyen-sinh', 'Xem tuyển sinh 2027'], ['Lớp 11', 'Chọn kỳ thi.', '/ky-thi-rieng', 'Xem kỳ thi riêng'], ['Lớp 10', 'Khám phá sở trường.', '/huong-nghiep', 'Mở bản đồ ngành']].map(([title, text, href, action]) => card(title, `<p>${text}</p>`, a(href, action, 'row'))).join(''), 'three'))}`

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
  ['/tuyen-sinh', 'Tuyển sinh đại học 2027: phương thức, tổ hợp, kỳ thi', admissionPage, 'Chọn ngành trước, chọn phương thức sau, rồi mới chọn lớp ôn.', [], ['Tuyển sinh đại học 2027', 'Thông tin', 'phương thức tổ hợp điểm sàn điểm chuẩn ' + combinations.flat().join(' ')]],
  ['/de-an', 'Đề án tuyển sinh 2027 các trường đại học', schoolsPage, 'Trường nào đã công bố cách tuyển sinh 2027, kèm nguồn.', [], ['Đề án tuyển sinh 2027', 'Thông tin', 'danh sách trường mã trường chỉ tiêu công an quân đội']],
  ['/lich-xet-tuyen', 'Lịch xét tuyển đại học 2027 cho 2K9', schedulePage, 'Bảy mốc xét tuyển đại học 2027 không được quên.', [], ['Lịch xét tuyển 2027', 'Thông tin', 'mốc đăng ký lệ phí nhập học']],
  ['/ky-thi-rieng', 'HSA, TSA, V-ACT, SPT, SAT, IELTS: chọn kỳ thi nào', examsPage, 'Chỉ thi kỳ mà ngành con muốn học có nhận.', [], ['Kỳ thi riêng và chứng chỉ', 'Thông tin', exams.map(item => item[0] + ' ' + item[1]).join(' ') + ' đánh giá năng lực tư duy']],
  ['/vao-10', 'Tuyển sinh vào lớp 10 năm 2027', gradeTenPage, 'Bốn hướng đi sau lớp 9 và kế hoạch ôn 4 tuần.', [], ['Tuyển sinh vào lớp 10', 'Thông tin', 'lớp 9 công lập tư thục học nghề thường xuyên']],
  ['/vao-10/tra-cuu', 'Tra cứu điểm chuẩn vào lớp 10', gradeTenLookup, 'Nguồn điểm chuẩn vào lớp 10 theo tỉnh/thành.', [], ['Điểm chuẩn vào lớp 10', 'Công cụ', 'tra cứu tỉnh sở giáo dục']],
  ['/truong-chuyen', 'Thi vào trường chuyên: cẩm nang và đề luyện', giftedPage, 'Cẩm nang và bài luyện hằng tuần cho con thi chuyên.', [], ['Thi vào trường chuyên', 'Thông tin', 'môn chuyên đề luyện cẩm nang']],
  ['/nguyen-vong', 'Công cụ sắp xếp nguyện vọng đại học 2027', wishPage, 'Ghi, xếp thứ tự và tải về tối đa 15 nguyện vọng.', ['wish-planner.js'], ['Sắp xếp nguyện vọng', 'Công cụ', 'phiếu sổ nguyện vọng excel csv thứ tự']],
  ['/huong-nghiep', 'Chọn ngành theo khối và sở thích', careersPage, 'Bản đồ ngành nghề theo môn con học tốt.', ['study-flight.js'], ['Bản đồ ngành nghề', 'Công cụ', 'hướng nghiệp khối sở thích holland trắc nghiệm']],
  ['/diem-chuan', 'Điểm chuẩn đại học 2024–2026', scoresPage, 'Cách đọc và so điểm chuẩn đại học.', [], ['Điểm chuẩn đại học', 'Điểm chuẩn', 'điểm trúng tuyển thang điểm']],
  ['/tu-van', 'Tư vấn chọn ngành, chọn trường 1-1', consultPage, 'Cùng con tìm ngành hợp, chọn trường và phương thức.', [], ['Tư vấn hướng nghiệp 1-1', 'Tư vấn', 'gói đồng hành cố vấn chỉ dẫn']],
  ['/tu-van/tuyen-sinh', 'Tư vấn thông tin tuyển sinh đại học', admissionConsultPage, 'Thông tin tuyển sinh theo ngành con quan tâm.', [], ['Tư vấn tuyển sinh đại học', 'Tư vấn', 'gói thông tin chỉ dẫn']],
  ['/goi-on-tap', 'Gói ôn thi Galaxy Education theo lớp', packagesPage, 'Chọn gói ôn theo lớp và mục tiêu của con.', [], ['Gói ôn tập', 'Tư vấn', 'khóa học ôn thi galaxy education']],
  ...packages.map(item => ['/goi-on-tap/' + item.slug, item.name + ': ' + item.title, packagePage(item), item.solution, [], [item.name, 'Gói ôn tập', item.title + ' ' + item.solution + ' ' + item.fit]]),
  ['/hoc-bong', 'Học bổng VinUni, BUV, RMIT Việt Nam', scholarshipPage, 'Lộ trình chuẩn bị hồ sơ học bổng.', [], ['Săn học bổng', 'Học bổng', 'vinuni buv rmit']],
  ['/tai-lieu', 'Tài liệu miễn phí cho phụ huynh, học sinh', documentsPage, 'Tài liệu gọn, dùng được ngay.', [], ['Kho tài liệu', 'Tài liệu', 'tải lịch phiếu nguyện vọng kế hoạch ôn']],
  ['/video', 'Video tư vấn tuyển sinh, hướng nghiệp', videosPage, 'Những câu bố mẹ hay hỏi.', [], ['Video tư vấn', 'Tài liệu', videoTopics.flatMap(([, title, items]) => [title, ...items.map(item => item[0])]).join(' ')]],
  ['/gioi-thieu', 'Câu chuyện của cô Khánh Hoà', aboutPage, 'Cô Khánh Hoà, người đồng hành cùng phụ huynh và học sinh.', [], ['Cô Khánh Hoà', 'Giới thiệu', 'chủ kênh người hướng dẫn giảng viên']],
  ['/cong-dong', 'Nhóm Zalo phụ huynh theo năm sinh', communityPage, 'Nhóm phụ huynh 2K9, 2K10, 2K11, 2K12.', [], ['Cộng đồng phụ huynh', 'Giới thiệu', 'nhóm zalo 2k9 2k10 2k11 2k12']],
  ['/hop-tac', 'Trở thành đại sứ giáo dục online', partnerPage, 'Hợp tác tư vấn chương trình giáo dục online.', [], ['Hợp tác giáo dục', 'Giới thiệu', 'đại sứ cộng tác']],
  ['/lien-he', 'Liên hệ', contactPage, 'Gọi, nhắn Zalo hoặc để lại thông tin.', [], ['Liên hệ', 'Giới thiệu', 'đăng ký tư vấn điện thoại zalo email']],
  ['/bao-mat', 'Chính sách bảo mật', privacyPage, 'Cách website dùng và bảo vệ thông tin của bố mẹ.', [], ['Chính sách bảo mật', 'Giới thiệu', 'dữ liệu cá nhân']]
]
// Đường dẫn cũ vẫn mở được.
const redirects = { '/diem-tin': '/tin-tuc', '/tuyen-sinh-dai-hoc': '/tuyen-sinh', '/de-an-tuyen-sinh-2027': '/de-an', '/lich-xet-tuyen-2027': '/lich-xet-tuyen', '/khoa-hoc': '/goi-on-tap' }

const outputDirectory = path.join(__dirname, 'dist')
const assets = ['admissions-study-desk.svg', 'favicon.svg', 'nguoi-huong-dan.webp', 'motion.js', 'style.css', 'ui.js', 'lead-form.js', 'interact.js', 'site-search.js', 'wish-planner.js', 'refraction.js', 'study-flight.js']
fs.mkdirSync(path.join(outputDirectory, 'tep'), { recursive: true })
fs.cpSync(path.join(__dirname, 'fonts', 'be-vietnam-pro'), path.join(outputDirectory, 'fonts', 'be-vietnam-pro'), { recursive: true })
for (const asset of assets) fs.copyFileSync(path.join(__dirname, asset), path.join(outputDirectory, asset))

const csv = rows => '\uFEFF' + rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
for (const [name, rows] of Object.entries(downloads)) fs.writeFileSync(path.join(outputDirectory, 'tep', name), csv(rows))
const utc = value => new Date(value + ':00+07:00').toISOString().replace(/[-:]|\.\d+/g, '')
fs.writeFileSync(path.join(outputDirectory, 'tep', 'lich-xet-tuyen-2027.ics'), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cohoahocmai.com//Lich xet tuyen 2027//VI',
  ...admissionDefaults.schedule.flatMap(item => ['BEGIN:VEVENT', `UID:${item.id}-2027@cohoahocmai.com`, 'DTSTAMP:20261231T000000Z', 'DTSTART:' + utc(item.milestoneAt), 'SUMMARY:' + item.title, 'DESCRIPTION:' + item.date.replaceAll(',', '\\,'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + item.title, 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n'))

const staticSearch = [
  ...pages.filter(page => page[5]).map(([href, , , , , [title, category, keywords]]) => ({ href: href + '/', title, category, keywords })),
  { href: '/tuyen-sinh/#to-hop', title: 'Bảng tổ hợp môn', category: 'Thông tin', keywords: combinations.flat().join(' ') },
  ...news.map((item, index) => ({ href: `/tin-tuc/#tin-${index + 1}`, title: item.title, category: item.label, keywords: item.summary })),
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
