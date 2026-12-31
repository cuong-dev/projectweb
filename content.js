// Lời văn của website, theo tài liệu "Kịch bản nội dung chi tiết theo từng tab" của chủ kênh.
// Sửa chữ ở đây rồi chạy `npm run build`. Chỗ để trống (giá, video...) sẽ tự hiện câu thay thế trên web.
const { scheduleSource } = require('./admissions')

const site = {
  name: 'Cohoahocmai.com',
  tagline: 'Cùng gia đình chọn ngành, chọn lộ trình.',
  teacher: 'Khánh Hoà',
  phone: '0974427372',
  phoneText: '0974 427 372',
  zalo: 'https://zalo.me/0974427372',
  email: 'dtkhkhtn@gmail.com',
  checkedAt: '31/12/2026'
}

// price: điền chuỗi như "1.000.000đ" khi có giá chính thức.
const packages = [
  {
    slug: 'topuni-2027', cover: ['HSA · TSA', 'và thi tốt nghiệp'], name: 'TopUni 2027', group: 'Ôn thi đại học', audience: 'Lớp 12', grades: [12],
    short: 'Thi tốt nghiệp và kỳ thi riêng.',
    title: 'Một lộ trình cho thi tốt nghiệp và kỳ thi riêng',
    worry: 'Con vừa ôn tốt nghiệp vừa muốn thi HSA/TSA, sợ học dàn trải?',
    solution: 'Livestream theo tổ hợp, luyện đề, thi thử online.',
    fit: 'Lớp 12 đã có ngành hoặc nhóm ngành mục tiêu.',
    steps: ['Xây nền', 'Tổng ôn', 'Luyện đề, thi thử theo đợt'],
    faq: [['Chọn kỳ thi nào?', 'Bố mẹ xem đề án của ngành con muốn học trước, rồi chọn kỳ thi mà ngành đó nhận.']], price: ''
  },
  {
    slug: 'topclass', cover: ['Lớp 6–11', 'bám sát bài trên lớp'], name: 'TopClass', group: 'Học tốt trên lớp', audience: 'Lớp 6–11', grades: [6, 7, 8, 9, 10, 11],
    short: 'Học chắc kiến thức trên lớp.',
    title: 'Học chắc kiến thức trên lớp',
    worry: 'Con nghe giảng chưa kịp, ngại hỏi?',
    solution: 'Chọn lớp, môn cần củng cố và xem lại tại nhà.',
    fit: 'Lớp 6–11 cần học đều, tự giác tương đối.',
    steps: ['Đánh giá phần hổng', 'Học theo chủ đề', 'Làm bài kiểm tra'],
    faq: [['Con thiếu tự giác thì sao?', 'Bố mẹ cân nhắc gói gia sư 1 kèm 1.']], price: ''
  },
  {
    slug: 'gia-su-1-kem-1', cover: ['1 : 1', 'một thầy, một trò'], name: 'Gia sư 1 kèm 1', group: 'Học tốt trên lớp', audience: 'Lớp 6–11', grades: [6, 7, 8, 9, 10, 11],
    short: 'Bù đúng phần còn yếu.',
    title: 'Một thầy, một trò, học đúng chỗ còn thiếu',
    worry: 'Con mất gốc, học lớp đông không theo được?',
    solution: 'Lộ trình riêng theo mục tiêu; có thể đổi gia sư nếu chưa hợp.',
    fit: 'Lớp 6–11 cần kèm sát.',
    steps: ['Kiểm tra đầu vào', 'Kế hoạch tháng', 'Báo cáo tiến bộ'],
    faq: [['Đổi gia sư thế nào?', 'Bố mẹ hỏi mình quy định đổi gia sư đang áp dụng trước khi đăng ký.']], price: ''
  },
  {
    slug: 'easy-ielts', cover: ['4 kỹ năng', 'nghe, nói, đọc, viết'], name: 'Easy IELTS', group: 'Tiếng Anh', audience: 'Lớp 6–12', grades: [6, 7, 8, 9, 10, 11, 12],
    short: 'Luyện 4 kỹ năng.',
    title: 'Luyện IELTS theo lộ trình',
    worry: 'Con cần chứng chỉ trước hạn xét tuyển nhưng chưa biết bắt đầu từ đâu?',
    solution: 'Luyện đủ 4 kỹ năng, có công cụ luyện đề và chữa bài.',
    fit: 'Lớp 6–12.',
    steps: ['Đo trình độ', 'Đặt band và hạn', 'Luyện', 'Thi thử'],
    faq: [['Có cam kết đầu ra không?', 'Mình chỉ ghi cam kết khi có văn bản và đủ điều kiện kèm theo. Bố mẹ hỏi rõ trước khi đăng ký.']], price: ''
  },
  {
    slug: 'easy-pass-easy-speak', cover: ['Nghe + Nói', 'thêm nền tảng 4 kỹ năng'], name: 'Easy PASS / Easy SPEAK', group: 'Tiếng Anh', audience: 'THCS, THPT', grades: [6, 7, 8, 9, 10, 11, 12],
    short: 'Vững tiếng Anh, tự tin nói.',
    title: 'Vững tiếng Anh, tự tin nói',
    worry: 'Con giỏi ngữ pháp nhưng ngại nói, hoặc yếu đều?',
    solution: 'PASS: 4 kỹ năng. SPEAK: nghe nói với giáo viên nước ngoài.',
    fit: 'THCS, THPT.',
    steps: ['Xác định kỹ năng yếu', 'Chọn lớp', 'Ôn định kỳ'],
    faq: [['Nên chọn gói nào?', 'Cho con làm kiểm tra đầu vào, rồi chọn theo kỹ năng còn yếu.']], price: ''
  },
  {
    slug: 'speakwell-milo', cover: ['A B C', 'tiếng Anh cho bé'], name: 'SpeakWell / Milo', group: 'Tiếng Anh', audience: '7–12 tuổi; Milo lớp 3–9', grades: [2, 3, 4, 5, 6, 7, 8, 9],
    short: 'Tiếng Anh cho bé.',
    title: 'Tiếng Anh cho bé, học mà thích',
    worry: 'Bé sợ nói, học ngữ pháp mau quên?',
    solution: 'SpeakWell: giáo viên nước ngoài, hướng Cambridge YLE. Milo: ngữ pháp qua truyện.',
    fit: 'SpeakWell 7–12 tuổi; Milo lớp 3–9.',
    steps: ['Starters', 'Movers', 'Flyers'],
    faq: [['Có học thử không?', 'Bố mẹ nhắn mình để hỏi lịch học thử hiện có.']], price: ''
  },
  {
    slug: 'tieng-trung-hsk', cover: ['HSK 1–6', 'từ nhập môn'], name: 'Tiếng Trung HSK', group: 'Tiếng Trung', audience: 'Học sinh, sinh viên, người đi làm', grades: [6, 7, 8, 9, 10, 11, 12],
    short: 'Từ số 0 đến HSK.',
    title: 'Tiếng Trung từ số 0 đến HSK',
    worry: 'Con muốn thêm ngoại ngữ hoặc du học?',
    solution: 'Lớp HSK (FUNiX) hoặc gia sư 1 kèm 1.',
    fit: 'Học sinh, sinh viên, người đi làm.',
    steps: ['Nhập môn', 'HSK 1–3', 'HSK 4–6'],
    faq: [['Du học Đài Loan cần chứng chỉ gì?', 'TOCFL, khác với HSK. Bố mẹ hỏi kỹ trước khi chọn.']], price: ''
  },
  {
    slug: 'lap-trinh-icantech', cover: ['{ code }', 'Scratch, web, Python'], name: 'Lập trình ICANTECH', group: 'Lập trình', audience: '8–18 tuổi', grades: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    short: 'Scratch, Minecraft, web, Python.',
    title: 'Con tự tay làm sản phẩm công nghệ',
    worry: 'Con thích máy tính nhưng chủ yếu chơi game?',
    solution: 'Học qua Scratch, Minecraft, web, Python.',
    fit: '8–18 tuổi.',
    steps: ['Học thử', 'Học theo độ tuổi', 'Sản phẩm cuối khóa'],
    faq: [['Cần máy gì?', 'Bố mẹ nhắn mình cấu hình máy đang có, mình hỏi lại chương trình giúp.']], price: ''
  }
]

// Lộ trình theo năm sinh: [năm sinh, lớp năm học 2026–2027, việc chính, các việc cần làm, link, chữ trên link]
const roadmap = [
  ['2K9', 'Lớp 12', 'Chốt ngành và phương thức', ['Chọn 3–5 ngành, đọc đề án 2027 của từng trường.', 'Tính thử điểm tốt nghiệp để biết môn nào cần kéo lên.', 'Kiểm tra học bạ trên hệ thống trước 17h ngày 06/06/2027.'], '/tinh-diem-tot-nghiep', 'Tính điểm tốt nghiệp'],
  ['2K10', 'Lớp 11', 'Chọn kỳ thi, giữ học bạ', ['Xem ngành con thích nhận kỳ thi nào.', 'Giữ điểm lớp 11 vì năm này nhân hệ số 2 khi xét tốt nghiệp.', 'Nếu cần chứng chỉ, chọn mốc thi trước hè lớp 12.'], '/ky-thi-rieng', 'Xem kỳ thi riêng'],
  ['2K11', 'Lớp 10', 'Tìm môn mạnh', ['Theo dõi ba môn con học tốt và thấy hứng thú.', 'Xem các nghề gần với ba môn đó.', 'Rà lại môn lựa chọn với thầy cô nếu con thấy không hợp.'], '/huong-nghiep', 'Mở bản đồ ngành'],
  ['2K12', 'Lớp 9', 'Chuẩn bị vào lớp 10', ['Ôn đủ ba môn thi năm 2027.', 'Chọn trường vừa sức và một phương án dự phòng.', 'Theo dõi lịch thi của Sở GD&ĐT nơi con học.'], '/vao-10', 'Xem hướng đi sau lớp 9'],
  ['2K13–2K15', 'Lớp 6–8', 'Học chắc Toán, Văn, Anh', ['Tìm phần hổng sau mỗi bài kiểm tra và sửa ngay trong tuần.', 'Con lớp 8 lưu ý: từ năm học 2028–2029 chỉ còn thi Toán và Ngữ văn vào lớp 10.', 'Tập tự lên lịch học.'], '/goi-on-tap/topclass', 'Xem TopClass'],
  ['2K16–2K20', 'Lớp 1–5', 'Giữ niềm vui học', ['Đọc sách cùng con mỗi ngày.', 'Cho con làm quen tiếng Anh qua nghe và nói.', 'Con sắp vào lớp 6: kiểm tra thông tin cư trú của gia đình.'], '/goi-on-tap/speakwell-milo', 'Xem tiếng Anh cho bé']
]

const news = [
  {
    slug: 'ba-hoc-vien-cong-an-2027', cover: ['2 cách xét', 'tuyển thẳng hoặc kết hợp bài thi của Bộ Công an'], category: 'dai-hoc', label: 'Công an', title: 'Ba học viện công an công bố cách tuyển sinh 2027',
    summary: 'Học viện An ninh, Cảnh sát và Chính trị Công an nhân dân xét tuyển thẳng hoặc kết hợp bài thi của Bộ Công an với điểm tốt nghiệp.',
    points: ['Hai phương thức: tuyển thẳng; kết hợp kỳ thi đánh giá của Bộ Công an với điểm thi tốt nghiệp THPT.', 'Học viện An ninh nhân dân bỏ cách kết hợp chứng chỉ ngoại ngữ quốc tế từng dùng năm 2026.', 'Đợt 1 theo lịch chung của Bộ GD&ĐT và Bộ Công an.'],
    who: 'Học sinh lớp 12 muốn vào ba học viện này.',
    todo: 'Đừng trông vào chứng chỉ ngoại ngữ để xét Học viện An ninh. Theo dõi lịch thi đánh giá của Bộ Công an.',
    source: { status: 'official', title: 'Thông tin của ba học viện, theo Tạp chí Giáo dục Việt Nam', url: 'https://giaoduc.net.vn/3-hoc-vien-truc-thuoc-bo-cong-an-cong-bo-phuong-thuc-tuyen-sinh-nam-2027-post265133.gd', date: '2026-12-31' }
  },
  {
    slug: 'so-tuyen-quan-doi-2027', cover: ['15/01 – 31/03', 'thời gian sơ tuyển quân sự'], category: 'dai-hoc', label: 'Quân đội', title: 'Sơ tuyển trường quân đội 2027 từ 15/01 đến 31/03',
    summary: 'Con đăng ký sơ tuyển tại Ban Tuyển sinh quân sự cấp xã, phường nơi thường trú.',
    points: ['Có 17 trường tuyển đại học và 6 trường tuyển cao đẳng quân sự.', 'Thanh niên ngoài quân đội từ 17 đến 21 tuổi, tính theo năm.', 'Nam cao từ 1,65 m với nhóm trường chỉ huy, từ 1,63 m với nhóm kỹ thuật; nặng từ 50 kg. Có quy định riêng về thị lực.'],
    who: 'Học sinh lớp 12 muốn vào trường quân đội. Nữ chỉ đăng ký ngành có chỉ tiêu nữ.',
    todo: 'Cho con đo mắt, chiều cao, cân nặng trong tháng 1, rồi hỏi hồ sơ ở xã, phường.',
    source: { status: 'official', title: 'Hướng dẫn 8550/HD-TSQS, theo Báo Quân đội nhân dân', url: 'https://qdnd.vn/giao-duc-khoa-hoc/tin-tuc/ban-tuyen-sinh-quan-su-bo-quoc-phong-huong-dan-so-tuyen-vao-cac-truong-quan-doi-nam-2027-1070784', date: '2026-12-27' }
  },
  {
    slug: 'quy-che-thi-tot-nghiep-2027', cover: ['Tháng 1', 'dự kiến ban hành quy chế thi 2027'], category: 'tot-nghiep', label: 'Thi tốt nghiệp', title: 'Quy chế thi tốt nghiệp 2027 dự kiến ban hành trong tháng 1',
    summary: 'Phó Thủ tướng đề nghị Bộ GD&ĐT ban hành sớm. Hiện quy chế vẫn là dự thảo.',
    points: ['Dự thảo có phương án trộn thí sinh giữa các trường và lắp camera tại phòng thi.', 'Bộ cho biết cấu trúc, định dạng đề không khác đáng kể so với năm trước.', 'Đề bám sát Chương trình giáo dục phổ thông 2018.'],
    who: 'Học sinh lớp 12 thi tốt nghiệp năm 2027.',
    todo: 'Con ôn theo cấu trúc hiện có, chờ bản chính thức. Khi có điểm thi, đưa con đi xem đường trước.',
    source: { status: 'draft', title: 'VTC News', url: 'https://vtcnews.vn/pho-thu-tuong-yeu-cau-ban-hanh-quy-che-thi-tot-nghiep-thpt-2027-vao-thang-1-2027-ar1059868.html', date: '2026-12-26' }
  },
  {
    slug: 'vao-lop-1-lop-6-2027', cover: ['Lớp 1', 'không kiểm tra, không phân loại trẻ'], category: 'dau-cap', label: 'Lớp 1, lớp 6', title: 'Vào lớp 1 không kiểm tra trẻ, vào lớp 6 không tuyển chọn đại trà',
    summary: 'Thông tư 113/2026 nhận học sinh lớp 1 và lớp 6 theo địa bàn, đăng ký trực tuyến.',
    points: ['Trường không được kiểm tra, phân loại hay tuyển chọn trẻ vào lớp 1 dưới bất kỳ hình thức nào.', 'Lớp 6 chỉ xét tuyển ở trường được giao nhiệm vụ bồi dưỡng học sinh năng khiếu, tiêu chí phải công khai trước.', 'Gia đình không đăng ký trực tuyến được thì đăng ký trực tiếp.'],
    who: 'Gia đình có con vào lớp 1 hoặc lớp 6 năm học 2027–2028.',
    todo: 'Kiểm tra thông tin cư trú của gia đình. Chờ kế hoạch tuyển sinh đầu cấp của địa phương.',
    source: { status: 'official', title: 'Thông tư 113/2026/TT-BGDĐT, theo Báo Đại biểu Nhân dân', url: 'https://daibieunhandan.vn/bo-gd-dt-khong-kiem-tra-tuyen-chon-tre-vao-lop-1-duoi-moi-hinh-thuc-10448939.html', date: '2026-12-23' }
  },
  {
    slug: 'bach-khoa-ha-noi-2027', cover: ['9.500', 'sinh viên dự kiến tuyển năm 2027'], category: 'dai-hoc', label: 'Đại học', title: 'Đại học Bách khoa Hà Nội công bố phương án tuyển sinh 2027',
    summary: 'Trường dự kiến tuyển 9.500 sinh viên cho 77 chương trình, xét bằng điểm TSA, điểm thi tốt nghiệp và SAT.',
    points: ['Chỉ tiêu dự kiến 9.500 sinh viên cho 77 chương trình đào tạo.', 'Ba phương thức dùng cho mọi mã xét tuyển: điểm TSA, điểm thi tốt nghiệp THPT, chứng chỉ SAT. Diện tuyển thẳng tính riêng.', 'Xét điểm TSA của năm 2026 hoặc 2027.'],
    who: 'Học sinh lớp 12 muốn vào Đại học Bách khoa Hà Nội.',
    todo: 'Chọn một phương thức chính cho con, rồi xem lịch thi TSA trên cổng của trường.',
    source: { status: 'official', title: 'Đại học Bách khoa Hà Nội', url: 'https://hust.edu.vn/vi/news/tin-tuc-su-kien/dai-hoc-bach-khoa-ha-noi-cong-bo-phuong-an-tuyen-sinh-dai-hoc-chinh-quy-nam-2027-656126.html', date: '2026-12-01' }
  },
  {
    slug: 'diem-cong-va-phuong-thuc-2027', cover: ['0,5 điểm', 'mức cộng tối đa trên thang 30'], category: 'dai-hoc', label: 'Đại học', title: 'Quy chế 2027: điểm cộng tối đa 0,5, mỗi chương trình tối đa 3 phương thức',
    summary: 'Thông tư 95/2026 giảm mạnh điểm cộng và số phương thức xét tuyển từ năm 2027.',
    points: ['Tổng điểm cộng không quá 0,5 trên thang 30. Từ năm 2028 không còn điểm cộng.', 'Mỗi trường dùng tối đa 5 phương thức, mỗi chương trình tối đa 3. Từ năm 2028 mỗi chương trình còn tối đa 2.', 'Tuyển thẳng và cử tuyển không tính vào giới hạn này.'],
    who: 'Học sinh 2K9 đang trông vào điểm cộng, chứng chỉ hoặc nhiều phương thức cùng lúc.',
    todo: 'Kiểm tra lại đề án 2027 của từng ngành trước khi đăng ký nguyện vọng ngày 01/07/2027.',
    source: { status: 'official', title: 'Thông tư 95/2026/TT-BGDĐT, theo Báo Văn Hóa', url: 'https://baovanhoa.vn/tuyen-sinh-dai-hoc-2027-nhung-thay-doi-thi-sinh-can-kiem-tra-truoc-ngay-31-12.html', date: '' }
  },
  {
    slug: 'tphcm-mon-thu-ba-vao-10', cover: ['3 môn', 'Ngữ văn, Toán, Ngoại ngữ'], category: 'lop-10', label: 'Vào lớp 10', title: 'TP.HCM chọn Ngoại ngữ là môn thi thứ ba vào lớp 10 năm 2027',
    summary: 'Học sinh thi Ngữ văn, Toán và Ngoại ngữ, dự kiến trong hai ngày 1 và 2/6/2027.',
    points: ['Ngữ văn và Toán mỗi môn 120 phút, Ngoại ngữ 90 phút.', 'Ngoại ngữ phải là Ngoại ngữ 1 con đang học ở THCS.', 'Con thi trường chuyên làm thêm một bài môn chuyên 150 phút.'],
    who: 'Học sinh lớp 9 tại TP.HCM.',
    todo: 'Lên lịch ôn đủ ba môn, theo dõi lịch thi chính thức trước ngày 31/05/2027.',
    source: { status: 'official', title: 'Sở GD&ĐT TP.HCM, theo Dân Việt', url: 'https://danviet.vn/cong-bo-lich-cau-truc-de-thi-lop-10-tphcm-nam-2027-d1486050.html', date: '2026-12-28' }
  },
  {
    slug: 'ha-noi-mon-thu-ba-vao-10', cover: ['5 thứ tiếng', 'Anh, Pháp, Đức, Nhật, Hàn'], category: 'lop-10', label: 'Vào lớp 10', title: 'Hà Nội chọn Ngoại ngữ là môn thi thứ ba vào lớp 10 năm 2027',
    summary: 'Bài thi trắc nghiệm 60 phút. Con được chọn thứ tiếng khác với môn đang học ở THCS.',
    points: ['Ba môn thi công lập không chuyên: Toán, Ngữ văn, Ngoại ngữ.', 'Con chọn một trong năm thứ tiếng: Anh, Pháp, Đức, Nhật, Hàn.', 'Bài Ngoại ngữ là trắc nghiệm, làm trong 60 phút.'],
    who: 'Học sinh lớp 9 tại Hà Nội.',
    todo: 'Chốt thứ tiếng dự thi với con và thầy cô. Lịch thi chờ Sở GD&ĐT công bố.',
    source: { status: 'official', title: 'Sở GD&ĐT Hà Nội, theo Tuổi Trẻ', url: 'https://tuoitre.vn/ha-noi-chon-ngoai-ngu-la-mon-thi-thu-ba-vao-lop-10-cong-lap-100261223155224074.htm', date: '2026-12-24' }
  },
  {
    slug: 'vao-10-hai-mon-tu-2028', cover: ['2 môn', 'Toán và Ngữ văn, từ 2028–2029'], category: 'lop-10', label: 'Vào lớp 10', title: 'Từ năm học 2028–2029, thi vào lớp 10 còn hai môn Toán và Ngữ văn',
    summary: 'Con thi năm 2027 vẫn thi ba môn. Quy định hai môn áp dụng cho khóa sau.',
    points: ['Ngữ văn 120 phút; Toán 90 hoặc 120 phút.', 'Kỳ thi năm 2027 vẫn theo quy định ba môn.', 'Địa phương vẫn có thể chọn xét tuyển, thi tuyển hoặc kết hợp.'],
    who: 'Học sinh đang học lớp 8 trở xuống.',
    todo: 'Con lớp 9 ôn đủ ba môn. Con lớp 8 theo dõi kế hoạch của tỉnh trong năm học tới.',
    source: { status: 'official', title: 'Thông tư 113/2026/TT-BGDĐT, theo Kênh 14', url: 'https://kenh14.vn/thong-tin-moi-nhat-lien-quan-den-ky-thi-vao-lop-10-tu-nam-hoc-2028-2029-215261224190541058.chn', date: '2026-12-22' }
  },
  {
    slug: 'ke-hoach-tuyen-sinh-2027', cover: ['01/07 – 13/07', 'đăng ký và sửa nguyện vọng'], category: 'dai-hoc', label: 'Đại học', title: 'Bộ GD&ĐT công bố kế hoạch tuyển sinh đại học 2027',
    summary: 'Đăng ký nguyện vọng từ 01/07 đến 13/07, xác nhận nhập học trước 16h30 ngày 19/08/2027.',
    points: ['Đăng ký và điều chỉnh nguyện vọng từ 09h 01/07 đến 16h30 13/07, không giới hạn số lần sửa.', 'Nộp lệ phí trực tuyến từ 14/07 đến 17h 20/07.', 'Trường công bố điểm trúng tuyển đợt 1 sau 17h 12/08.'],
    who: 'Học sinh xét tuyển đại học năm 2027.',
    todo: 'Kiểm tra thông tin và học bạ trên hệ thống trước 17h ngày 06/06/2027.',
    source: scheduleSource
  }
]

// video: dán mã YouTube (phần sau "v=") khi có. Để trống thì trang chỉ hiện phần tóm tắt.
const videoTopics = [
  ['tuyen-sinh', 'Tuyển sinh đại học', [
    ['Đỗ nhiều nguyện vọng thì con học ở đâu?', ['Con chỉ trúng tuyển một nguyện vọng.', 'Đó là nguyện vọng cao nhất mà con đủ điều kiện.', 'Vì vậy, ngành con muốn nhất đặt trên cùng.'], '/nguyen-vong', 'Mở phiếu nguyện vọng', ''],
    ['Con có IELTS thì được lợi gì?', ['Tùy trường: quy đổi điểm, điều kiện dự tuyển hoặc không dùng.', 'Mỗi trường có ngưỡng và thời hạn chứng chỉ riêng.', 'Xem đề án của đúng ngành trước khi đi thi.'], '/ky-thi-rieng', 'Xem các kỳ thi', '']
  ]],
  ['chon-nganh', 'Chọn ngành', [
    ['Con chưa biết thích gì thì bắt đầu từ đâu?', ['Ghi ra ba môn con học tốt nhất.', 'Xem các nhóm ngành gần với ba môn đó.', 'Tìm hiểu công việc hằng ngày của từng nghề, không chỉ tên ngành.'], '/huong-nghiep', 'Mở bản đồ ngành nghề', ''],
    ['Không học khối B có xét ngành Y được không?', ['Tổ hợp xét tuyển khác nhau theo trường và năm.', 'Tra đúng mã ngành trong đề án 2027.', 'Đừng loại một ngành chỉ vì tên khối.'], '/de-an', 'Tra đề án', '']
  ]],
  ['vao-10', 'Cấp 2, vào 10', [
    ['Chọn môn học ở lớp 10 thế nào?', ['Xem trường THPT có những nhóm môn nào.', 'So với môn con học tốt và ngành con quan tâm.', 'Hỏi trường về điều kiện đổi môn sau này.'], '/vao-10', 'Xem hướng đi sau lớp 9', '']
  ]],
  ['dong-hanh', 'Đồng hành cùng con', [
    ['Điểm của con chưa ổn định, bố mẹ giúp gì?', ['Cùng con xem lại bài kiểm tra gần nhất.', 'Chọn phần hay mất điểm, chia thành buổi ngắn.', 'Ghi tiến bộ theo tuần để điều chỉnh.'], '/goi-on-tap', 'Xem gói ôn theo lớp', ''],
    ['Bốn thói quen học tập nên giữ là gì?', ['Có giờ học cố định, điện thoại để ngoài tầm tay.', 'Đọc xong tự trả lời câu hỏi.', 'Dành một buổi ôn riêng trước ngày kiểm tra.'], '/tai-lieu', 'Xem tài liệu', '']
  ]]
]

// Bài luyện Toán vào 10: [câu hỏi, bốn lựa chọn, vị trí đáp án đúng (0–3), lời giải]
const mathQuiz = [
  ['Giải phương trình 5x + 4 = 2x + 19.', ['x = 3', 'x = 7', 'x = 5', 'x = 15'], 2, 'Chuyển vế: 3x = 15, nên x = 5.'],
  ['Điều kiện để √(12 − 4x) có nghĩa là gì?', ['x ≤ 3', 'x ≥ 3', 'x < 3', 'x ≤ −3'], 0, 'Cần 12 − 4x ≥ 0, tức 4x ≤ 12, nên x ≤ 3.'],
  ['Phương trình x² − 7x + 10 = 0 có hai nghiệm x₁, x₂. Tính x₁² + x₂².', ['49', '39', '69', '29'], 3, 'Theo Viète: tổng 7, tích 10. x₁² + x₂² = 7² − 2 · 10 = 29.'],
  ['Hai số có tổng bằng 9 và hiệu bằng 3. Tích của chúng là bao nhiêu?', ['27', '18', '12', '20'], 1, 'Hai số là 6 và 3, tích bằng 18.'],
  ['Gửi 50 triệu đồng, lãi suất 6% một năm. Sau một năm có tất cả bao nhiêu tiền?', ['53 triệu đồng', '56 triệu đồng', '50,6 triệu đồng', '80 triệu đồng'], 0, 'Tiền lãi là 50 × 6% = 3 triệu. Tổng cộng 53 triệu đồng.'],
  ['Tam giác vuông có đường cao ứng với cạnh huyền chia cạnh huyền thành hai đoạn 4 cm và 9 cm. Đường cao dài bao nhiêu?', ['6,5 cm', '13 cm', '6 cm', '36 cm'], 2, 'h² = 4 · 9 = 36, nên h = 6 cm.'],
  ['Đồ thị hàm số y = ax² đi qua điểm A(2; 8). Giá trị của a là bao nhiêu?', ['4', '2', '16', '1/2'], 1, 'Thay vào: 8 = a · 2² = 4a, nên a = 2.'],
  ['Hình trụ có bán kính đáy 3 cm, chiều cao 5 cm. Thể tích bằng bao nhiêu?', ['15π cm³', '30π cm³', '75π cm³', '45π cm³'], 3, 'V = πr²h = π · 9 · 5 = 45π cm³.'],
  ['Hộp có 4 viên bi đỏ và 6 viên bi xanh cùng cỡ. Lấy ngẫu nhiên một viên, xác suất được bi đỏ là bao nhiêu?', ['2/5', '2/3', '3/5', '1/4'], 0, 'Có 4 viên đỏ trong 10 viên: 4/10 = 2/5.'],
  ['Góc nội tiếp chắn cung nhỏ có số đo 80°. Góc đó bằng bao nhiêu?', ['80°', '160°', '40°', '100°'], 2, 'Góc nội tiếp bằng nửa số đo cung bị chắn: 80° : 2 = 40°.']
]

const exams = [
  ['HSA', 'ĐHQG Hà Nội', 'Xem ngành yêu cầu phần thi lựa chọn nào.', 'https://hsa.edu.vn/', 'topuni-2027'],
  ['TSA', 'ĐH Bách khoa Hà Nội', 'Làm thử bài mẫu trước khi chọn lịch ôn.', 'https://tsa.hust.edu.vn/', 'topuni-2027'],
  ['V-ACT', 'ĐHQG TP.HCM', 'Xem đợt thi, địa điểm.', 'https://thinangluc.vnuhcm.edu.vn/', 'topuni-2027'],
  ['SPT', 'ĐH Sư phạm Hà Nội', 'Xác định môn trường yêu cầu và hệ số.', 'https://tuyensinh.hnue.edu.vn/', 'topuni-2027'],
  ['SAT', 'College Board', 'Kiểm tra ngưỡng nhận và thời hạn chứng chỉ.', 'https://satsuite.collegeboard.org/sat', ''],
  ['IELTS', 'Chứng chỉ tiếng Anh', 'Phân biệt điều kiện dự tuyển với quy đổi điểm.', 'https://ielts.org/', 'easy-ielts']
]

const consultPlans = [
  ['Gói Đồng hành', 'Trắc nghiệm, báo cáo, buổi Zoom 60 phút, theo sát đến kỳ thi.', ''],
  ['Gói Cố vấn', 'Báo cáo ngành – trường – phương thức, hỗ trợ qua tin nhắn.', ''],
  ['Gói Chỉ dẫn', 'Trắc nghiệm, giải thích kết quả, hỏi đáp.', '']
]
const admissionPlans = [
  ['Gói Thông tin', 'Gửi một lần thông tin tuyển sinh theo ngành con quan tâm.', ''],
  ['Gói Chỉ dẫn', 'Trắc nghiệm, nhóm cộng đồng, giải đáp qua tin nhắn.', '']
]

const biography = [
  'Cô Khánh Hoà tốt nghiệp Thạc sĩ tại Trường Đại học Công nghệ – Đại học Quốc gia Hà Nội. Cô từng là giảng viên và đảm nhiệm vị trí Trưởng Bộ môn Công nghệ Phần mềm, Khoa Công nghệ Thông tin, Trường Đại học Công nghiệp TP. Hồ Chí Minh.',
  'Hiện nay, cô là Giảng viên Bộ môn Toán – Tin, Trường Đại học Y Dược Thái Bình, tham gia giảng dạy các học phần Tin học và Thống kê y học, đồng hành cùng sinh viên trên hành trình học tập và phát triển năng lực.',
  'Với nền tảng chuyên môn về Công nghệ Thông tin, kinh nghiệm giảng dạy đại học và sự quan tâm sâu sắc đến giáo dục, cô mong muốn lan tỏa những giá trị học tập tích cực, giúp phụ huynh và học sinh có thêm thông tin, góc nhìn và lựa chọn phù hợp cho hành trình phát triển của mình.',
  'Hiện cô đồng hành cùng Galaxy Education trong vai trò kết nối phụ huynh, học sinh và các giải pháp giáo dục trực tuyến chất lượng.',
  'Với cô, giáo dục không chỉ là truyền đạt kiến thức, mà còn là giúp mỗi người tìm được hướng đi phù hợp, học tập đúng cách và chủ động xây dựng tương lai của mình.'
]

const communityGroups = [
  ['2K9', 'Con đang lớp 12', 'https://zalo.me/g/kncxme124'],
  ['2K10', 'Con đang lớp 11', 'https://zalo.me/g/yodlmyolvbaacqrbbmrf'],
  ['2K11', 'Con đang lớp 10', 'https://zalo.me/g/hxsspzi8zw8exeeajcuv'],
  ['2K12', 'Con đang lớp 9', 'https://zalo.me/g/etb2ljyexdrbdpwggypd']
]

const provinces = ['An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Cần Thơ', 'Đà Nẵng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Nội', 'Hà Tĩnh', 'Hải Phòng', 'Huế', 'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lạng Sơn', 'Lào Cai', 'Lâm Đồng', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'TP. Hồ Chí Minh', 'Tuyên Quang', 'Vĩnh Long']

const downloads = {
  'phieu-nguyen-vong-2027.csv': [
    ['Thứ tự', 'Ngành', 'Mã ngành', 'Trường', 'Mã trường', 'Phương thức', 'Tổ hợp', 'Điểm của con', 'Điểm chuẩn năm trước', 'Link đề án', 'Ghi chú'],
    ...Array.from({ length: 15 }, (_, index) => [index + 1, '', '', '', '', '', '', '', '', '', ''])
  ],
  'so-sanh-hai-ky-thi.csv': [
    ['Tiêu chí', 'Kỳ thi 1', 'Kỳ thi 2'],
    ...['Ngành con muốn học có nhận không', 'Điểm thi thử', 'Lịch thi', 'Chi phí', 'Số tuần ôn'].map(item => [item, '', ''])
  ],
  'ke-hoach-on-4-tuan.csv': [
    ['Tuần', 'Việc chính', 'Kết quả của con', 'Phần cần sửa'],
    ['1', 'Làm đề đánh giá', '', ''], ['2', 'Sửa lỗi', '', ''], ['3', 'Luyện tốc độ', '', ''], ['4', 'Thi thử', '', '']
  ],
  'ke-hoach-on-6-thang.csv': [
    ['Tháng', 'Việc chính', 'Việc của bố mẹ', 'Đã xong'],
    ['01/2027', 'Làm đề đánh giá, tìm phần hổng', 'Cùng con chọn 3–5 ngành quan tâm', ''],
    ['02/2027', 'Lấp phần hổng theo chủ đề', 'Đọc đề án 2027 của từng trường', ''],
    ['03/2027', 'Học hết kiến thức trọng tâm', 'Chốt kỳ thi riêng nếu cần', ''],
    ['04/2027', 'Tổng ôn theo chuyên đề', 'Kiểm tra hạn chứng chỉ', ''],
    ['05/2027', 'Luyện đề đúng thời gian', 'Giữ giờ ngủ, giờ ăn ổn định', ''],
    ['06/2027', 'Thi thử, sửa lỗi cuối', 'Kiểm tra học bạ trước 17h 06/06', '']
  ]
}

module.exports = { site, packages, roadmap, news, mathQuiz, videoTopics, exams, consultPlans, admissionPlans, biography, communityGroups, provinces, downloads }
