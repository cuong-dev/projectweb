const statusLabels = {
  official: "Chính thức",
  draft: "Dự kiến",
  unpublished: "Chưa công bố",
  unverified: "Chưa xác minh"
}

const scheduleSource = {
  status: "official",
  title: "Quyết định 3040/QĐ-BGDĐT",
  url: "https://xaydungchinhsach.chinhphu.vn/quyet-dinh-3040-qd-bgddt-ban-hanh-ke-hoach-trien-khai-cong-tac-tuyen-sinh-dai-hoc-cao-dang-nam-2027-11926102717421692.htm",
  date: "2026-10-19"
}

const scheduleEvents = [
  ["Trước 17h ngày 06/06/2027", "Rà soát học bạ", "Kiểm tra học bạ THPT và dữ liệu cá nhân trên hệ thống.", "2027-06-06T17:00"],
  ["Trước 17h ngày 20/06/2027", "Nộp hồ sơ xét tuyển thẳng", "Đối chiếu điều kiện và chuẩn bị hồ sơ nếu thuộc diện xét tuyển thẳng.", "2027-06-20T17:00"],
  ["09h ngày 01/07 đến 16h30 ngày 13/07/2027", "Đăng ký nguyện vọng", "Nhập danh sách và kiểm tra lại thứ tự ưu tiên.", "2027-07-01T09:00"],
  ["06/07 đến 17h ngày 20/07/2027", "Kiểm tra minh chứng", "Rà lại minh chứng SAT và chứng chỉ ngoại ngữ đã tải lên.", "2027-07-20T17:00"],
  ["14/07 đến 17h ngày 20/07/2027", "Nộp lệ phí", "Nộp xong, con kiểm tra trạng thái giao dịch và chụp lại màn hình.", "2027-07-20T17:00"],
  ["Sau 17h ngày 12/08/2027", "Xem kết quả", "Tra cứu kết quả trúng tuyển đợt đầu trên website của trường.", "2027-08-12T17:00"],
  ["Trước 16h30 ngày 19/08/2027", "Xác nhận nhập học", "Xác nhận trực tuyến sau khi đã quyết định chọn trường.", "2027-08-19T16:30"]
]

const schools=["Đại học Bách khoa Hà Nội","Trường Đại học Sư phạm, ĐH Thái Nguyên","Trường Đại học Luật TP.HCM","Trường Đại học Hoa Sen","Trường Đại học Luật, ĐH Huế","Học viện Hành chính và Quản trị công","Trường Đại học Việt Nhật, ĐHQG Hà Nội","Trường Đại học Công nghiệp Việt - Hung","Trường Đại học Nông Lâm Bắc Giang","Trường Đại học Yersin Đà Lạt","Trường Đại học Tài nguyên và Môi trường Hà Nội","Trường Đại học Phạm Văn Đồng","Đại học Kinh tế Quốc dân","Trường Đại học Sư phạm Hà Nội","Trường Đại học Kiến trúc Hà Nội","Học viện Ngân hàng","Trường Đại học Công nghệ TP.HCM (HUTECH)","Trường Đại học Kinh tế - Tài chính TP.HCM","Trường Đại học Đồng Tháp","Trường Đại học An Giang, ĐHQG TP.HCM","Trường Đại học Đà Lạt","Trường Đại học Mỹ thuật Công nghiệp","Trường Đại học Tân Trào","Trường Đại học Phan Thiết","Trường Đại học Quốc tế Miền Đông","Trường Đại học Tây Đô","Trường Đại học Công nghệ Đồng Nai"]

const schoolDetails = [
  "Mã trường BKA, Miền Bắc", "Mã trường DTS, Miền Bắc", "Mã trường LPS, Miền Nam",
  "Mã trường HSU, Miền Nam", "Mã trường DHA, Miền Trung", "Mã trường HCH, Miền Bắc",
  "Mã trường VJU, Miền Bắc", "Mã trường VHD, Miền Bắc", "Mã trường DBG, Miền Bắc",
  "Mã trường DYD, Miền Nam", "Mã trường DMT, Miền Bắc", "Mã trường DPQ, Miền Trung",
  "Mã trường KHA, Miền Bắc", "Mã trường SPH, Miền Bắc", "Mã trường KTA, Miền Bắc",
  "Mã trường NHH, Miền Bắc", "Mã trường DKC, Miền Nam", "Mã trường UEF, Miền Nam",
  "Mã trường SPD, Miền Nam", "Mã trường QSA, Miền Nam", "Mã trường TDL, Miền Nam",
  "Mã trường MTC, Miền Bắc", "Mã trường TQU, Miền Bắc", "Mã trường DPT, Miền Nam",
  "Mã trường EIU, Miền Nam", "Mã trường DTD, Miền Nam", "Mã trường DCD, Miền Nam"
]

// Phương án 2027 đã đối chiếu ngày 31/12/2026. Trường không có ở đây giữ nhãn "Chưa xác minh".
const pressSource = { status: 'draft', title: 'Báo Dân trí', url: 'https://dantri.com.vn/giao-duc/gan-50-dai-hoc-cong-bo-phuong-an-tuyen-sinh-nam-2027-20261230211845762.htm', date: '2026-12-30' }
const schoolPlans = {
  BKA: ['TSA; điểm thi tốt nghiệp THPT; SAT; xét tuyển thẳng'],
  DTS: ['Điểm thi tốt nghiệp THPT; SPT; điểm thi THPT kết hợp thi năng khiếu; xét tuyển thẳng; cử tuyển'],
  LPS: ['Điểm thi tốt nghiệp THPT; học bạ; kết quả thi đánh giá năng lực; xét tuyển thẳng'],
  HSU: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT; HSA; SAT, ACT'],
  DHA: ['Điểm thi tốt nghiệp THPT; học bạ; xét tuyển thẳng'],
  VJU: ['Điểm thi tốt nghiệp THPT; HSA; phỏng vấn; xét tuyển thẳng'],
  DBG: ['Điểm thi tốt nghiệp THPT; học bạ; SPT'],
  DYD: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT; xét tuyển thẳng'],
  DMT: ['Điểm thi tốt nghiệp THPT; học bạ; xét tuyển thẳng'],
  KHA: ['Điểm thi tốt nghiệp THPT; HSA; SAT; xét tuyển thẳng'],
  SPH: ['Điểm thi tốt nghiệp THPT; SPT; H-SCA; thành tích học sinh giỏi'],
  DKC: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT'],
  UEF: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT'],
  SPD: ['Điểm thi tốt nghiệp THPT; V-SAT; học bạ (ngoài sư phạm); V-ACT (một số chương trình)'],
  QSA: ['Kết hợp điểm thi tốt nghiệp THPT, học bạ, đánh giá năng lực và điểm cộng'],
  TDL: ['Điểm thi tốt nghiệp THPT; học bạ; kết quả thi đánh giá năng lực; xét tuyển thẳng'],
  MTC: ['Điểm thi tốt nghiệp THPT môn Ngữ văn hoặc Toán kết hợp hai môn năng khiếu'],
  TQU: ['Điểm thi tốt nghiệp THPT; học bạ; kết hợp thi năng khiếu'],
  EIU: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT; xét tuyển thẳng'],
  DCD: ['Điểm thi tốt nghiệp THPT; học bạ; V-ACT; xét tuyển thẳng']
}
const hustSource = { status: 'official', title: 'Đại học Bách khoa Hà Nội', url: 'https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html', date: '2026-12-01' }

const regions = ['Miền Bắc', 'Miền Trung', 'Miền Nam']
const admissionDefaults = {
  schools: schools.map((title, index) => {
    const [code, region] = schoolDetails[index].slice('Mã trường '.length).split(', ')
    return { id: `school-${index + 1}`, title, code, region, description: '', order: index + 1,
      methods: schoolPlans[code]?.[0] || '', quota: code === 'BKA' ? '9.500 (dự kiến), 77 chương trình' : '',
      source: code === 'BKA' ? hustSource : schoolPlans[code] ? pressSource : { status: 'unverified' } }
  }),
  schedule: scheduleEvents.map(([date, title, description, milestoneAt], index) => ({
    id: `event-${index + 1}`, date, title, description, milestoneAt, order: index + 1,
    homepage: [2, 4, 6].includes(index), source: scheduleSource
  }))
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value = '') => String(value).replace(/[&<>"']/g, character => entities[character])

function publicationMeta({ status, title, url, date } = { status: 'unverified' }, showLink = true) {
  const source = escape(title || 'Chưa có văn bản đã đối chiếu')
  const safeUrl = url && URL.parse(url)?.protocol === 'https:' && escape(url)
  const sourceText = safeUrl && showLink ? `<a href="${safeUrl}">${source}</a>` : source
  const dateText = date ? ` · <time datetime="${escape(date)}">${escape(date.split('-').reverse().join('/'))}</time>` : ''
  return `<div class="publication-meta"><span class="publication-status" data-status="${escape(status)}">${statusLabels[status]}</span><span>Nguồn: ${sourceText}${dateText}</span></div>`
}

function renderContent(key, records) {
  if (!records.length) return '<p>Chưa có thông tin công bố.</p>'
  if (key === 'schools') {
    const cards = records.map(record => `<article class="card school" id="truong-${escape(record.id)}" data-school-status="${escape(record.source.status)}">
      <h3>${escape(record.title)}</h3><small>Mã trường ${escape(record.code)}, ${escape(record.region)}</small>
      ${publicationMeta(record.source)}
      ${record.quota ? `<p><strong>Chỉ tiêu</strong> ${escape(record.quota)}</p>` : ''}
      ${record.methods ? `<p data-school-methods><strong>Phương thức</strong> ${escape(record.methods)}</p>` : ''}
      ${record.description ? `<p>${escape(record.description)}</p>` : ''}
      <a class="school-wish" href="../nguyen-vong/?truong=${encodeURIComponent(record.title)}&amp;ma-truong=${encodeURIComponent(record.code)}#plan">Lưu vào phiếu nguyện vọng</a>
      ${record.methods ? '<a class="school-prep" href="../goi-on-tap/">Ôn kỳ thi trường này nhận</a>' : ''}
    </article>`).join('')
    return `<section data-school-group><h2>Danh sách trường</h2><div class="grid school-directory">${cards}</div></section>`
  }
  if (key === 'timeline') {
    let featuredCount = 0
    return records.map(record => {
      const featured = record.homepage && ++featuredCount <= 3
      return `<div data-milestone="${escape(record.milestoneAt)}" ${featured ? 'data-featured' : 'hidden'}>
        <span class="milestone-badge" hidden>Mốc sắp tới</span><h3>${escape(record.title)}</h3><p>${escape(record.date)}</p>
        <p class="milestone-task" hidden>${escape(record.description)}</p>
        ${record.source.status !== 'official' ? `<span class="publication-status" data-status="${escape(record.source.status)}">${statusLabels[record.source.status]}</span>` : ''}
      </div>`
    }).join('') + '<p class="milestone-fallback" hidden>Bố mẹ xem lịch đầy đủ để kiểm tra các mốc đã công bố.</p>'
  }
  const items = records.map(record => `<li id="moc-${escape(record.id)}" data-milestone="${escape(record.milestoneAt)}"><div class="schedule-date">${escape(record.date)}</div>
    <div><span class="milestone-badge" hidden>Mốc sắp tới</span><h2>${escape(record.title)}</h2><p>${escape(record.description)}</p>${publicationMeta(record.source)}</div></li>`).join('')
  return `<ol class="schedule-list">${items}</ol>`
}

function contentBlock(key, records) {
  return `<!-- admission:${key} -->${renderContent(key, records)}<!-- /admission:${key} -->`
}

function admissionSearchEntries(schools, schedule) {
  return [
    ...schools.map(record => ({
      href: '/de-an/#truong-' + record.id,
      title: record.title,
      category: 'Trường · ' + record.code,
      keywords: [record.code, record.region, record.methods].filter(Boolean).join(' '),
      live: true
    })),
    ...schedule.map(record => ({
      href: '/lich-xet-tuyen/#moc-' + record.id,
      title: record.title,
      category: 'Mốc xét tuyển',
      keywords: record.date + ' ' + record.description,
      live: true
    }))
  ]
}

module.exports = { admissionDefaults, regions, statusLabels, scheduleSource, publicationMeta, contentBlock, admissionSearchEntries }
