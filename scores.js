// Điểm chuẩn đại học. Mỗi dòng: mã xét tuyển | ngành | tổ hợp gốc | THPT 2024, 2025, 2026 | TSA 2024, 2025, 2026. Bỏ trống năm chưa có.
// Thêm trường: chép từ thông báo của trường, ghi link nguồn, rồi chạy `npm run build`.
const scoreSchools = [
  {
    code: 'BKA', name: 'Đại học Bách khoa Hà Nội', region: 'Miền Bắc',
    sources: [['2024', 'https://ts.hust.edu.vn/tin-tuc/diem-chuan-dai-hoc-bach-khoa-ha-noi-nam-2024'], ['2025', 'https://ts.hust.edu.vn/tin-tuc/diem-chuan-dai-hoc-bach-khoa-ha-noi-nam-2025'], ['2026', 'https://ts.hust.edu.vn/tin-tuc/diem-chuan-dai-hoc-bach-khoa-ha-noi-nam-2026']],
    sourceName: 'Đại học Bách khoa Hà Nội',
    rows: `IT-E10|Khoa học dữ liệu và Trí tuệ nhân tạo (tiên tiến)|A00|28,22 29,39 29,54|81,6 86,97 82,12
IT1|Khoa học Máy tính|A00|28,53 29,19 29,27|83,82 83,39 79,26
IT-E15|An toàn không gian số (tiên tiến)|A00|27,9 28,69 29,01|74,88 78,49 76,79
IT2|Kỹ thuật Máy tính|A00|28,48 28,83 28,91|82,08 79,86 75,84
IT-E7|Công nghệ thông tin Global ICT|A00|28,01 28,66 28,75|74,88 78,19 74,31
IT-EP|Công nghệ thông tin Việt – Pháp|A00|27,35 27,83 27,75|70,66 71,83 67,87
IT-E6|Công nghệ thông tin Việt – Nhật|A00|27,35 27,97 27,74|71,05 72,81 67,83
EE2|Kỹ thuật Điều khiển – Tự động hóa|A00|28,16 28,48 28,98|73,77 76,43 76,5
EE-E8|Kỹ thuật Điều khiển – Tự động hóa (tiên tiến)|A00|27,54 28,12 28,75|69,13 73,86 74,31
ET1|Kỹ thuật Điện tử – Viễn thông|A00|27,41 28,07 28,57|68,88 73,51 73,13
ET-E9|Hệ thống nhúng thông minh và IoT (tiên tiến)|A00|27,21 27,85 28,4|69,07 71,97 72
EE1|Kỹ thuật Điện|A00|26,81 27,55 28,24|65,25 69,88 70,95
ET-E4|Kỹ thuật Điện tử – Viễn thông (tiên tiến)|A00|27,03 27,55 28,13|65 69,88 70,22
EE-EP|Tin học công nghiệp và Tự động hóa (Việt – Pháp)|A00|26,22 27,27 28,13|62,48 68,73 70,22
ET-E16|Truyền thông số và Kỹ thuật đa phương tiện (tiên tiến)|A00|26,61 26,62 27,48|64,98 66,05 66,71
ET-LUH|Điện tử – Viễn thông, hợp tác ĐH Leibniz Hannover|A00|25,65 26,55 27,45|56,68 65,76 66,58
EE-E18|Hệ thống điện và năng lượng tái tạo (tiên tiến)|A00|25,8 26,56 27,29|58,18 65,8 65,89
ET2|Kỹ thuật Y sinh|A00|25,8 26,32 27,15|59,98 64,82 65,29
ET-E5|Kỹ thuật Y sinh (tiên tiến)|A00|25,08 25,58 26,74|53,67 61,77 63,53
ME1|Kỹ thuật Cơ điện tử|A00|27,49 27,9 28,47|68,02 72,32 72,47
ME-E1|Kỹ thuật Cơ điện tử (tiên tiến)|A00|26,38 26,74 27,83|61,36 66,54 68,24
ME2|Kỹ thuật Cơ khí|A00|25,8 26,62 27,57|61,36 66,05 67,1
TE3|Kỹ thuật Hàng không|A00|26,22 26,6 27,36|62,36 65,97 66,2
TE1|Kỹ thuật Ô tô|A00|26,99 27,03 27,34|64,36 67,74 66,11
ME-LUH|Cơ điện tử, hợp tác ĐH Leibniz Hannover|A00|25,24 26,19 27,33|56,53 64,28 66,07
TE2|Kỹ thuật Cơ khí động lực|A00|26,12 26,25 27,08|59,89 64,53 64,99
ME-NUT|Cơ điện tử, hợp tác ĐH Nagaoka|A00|25,11 25,68 26,97|56,19 62,18 64,52
HE1|Kỹ thuật Nhiệt|A00|25,2 25,47 26,85|56,67 61,32 64
TE-EP|Cơ khí hàng không (Việt – Pháp)|A00|24,86 25,84 26,74|54,68 62,84 63,53
ME-GU|Cơ khí – Chế tạo máy, hợp tác ĐH Griffith|A00|24,89 25 26,52|56,19 59,49 62,58
TE-E2|Kỹ thuật Ô tô (tiên tiến)|A00|25,9 25,18 26,38|60,68 60,12 61,98
CH1|Kỹ thuật Hóa học|A00|24,38 24,05 25,5|51,85 56,86 58,81
CH2|Hóa học|A00|23,81 23,19 24,94|50,29 54,66 56,88
BF1|Kỹ thuật Sinh học|A00|24 23,02 24,56|50,29 54,3 55,56
BF2|Kỹ thuật Thực phẩm|A00|24,54 23,38 24,4|50,29 55,05 55,01
EV1|Kỹ thuật Môi trường|A00|22,1 22,22 23,72|50,72 52,63 53,42
EV2|Quản lý Tài nguyên và Môi trường|A00|21,78 21,53 22,63|50,33 51,19 50,94
CH-E20|Hóa học Mỹ phẩm (tiên tiến)|A00|- - 22,56|- - 50,78
CH-E11|Kỹ thuật Hóa dược (tiên tiến)|A00|24,34 21,38 20,69|54,02 50,88 46,51
BF-E12|Kỹ thuật Thực phẩm (tiên tiến)|A00|22 21 20,3|52,55 50,08 45,62
BF-E19|Kỹ thuật Sinh học (tiên tiến)|A00|22 20 20,06|50,29 47,99 45,07
MS2|Kỹ thuật Vi điện tử và Công nghệ nano|A00|27,64 28,25 28,64|71,68 74,76 73,59
MS1|Kỹ thuật Vật liệu|A00|24,9 25,39 26,63|56,55 60,99 63,06
MS3|Công nghệ vật liệu Polyme và Compozit|A00|25 25,16 26,31|56,55 60,04 61,68
MS-E3|Khoa học và kỹ thuật vật liệu (tiên tiến)|A00|24 23,7 25,69|52,53 55,89 59,47
MS5|Kỹ thuật In|A00|24 24,06 25,45|53,42 56,88 58,64
TX1|Công nghệ Dệt – May|A00|22,5 22,48 23,36|50,68 53,17 52,6
EM2|Quản lý công nghiệp|D01|25,6 23,9 25,07|52,68 64,15 61,63
EM1|Quản lý năng lượng|D01|25,4 23,7 24,56|52,68 63,32 59,64
EM-E14|Logistics và Quản lý chuỗi cung ứng (tiên tiến)|D01|26,06 23,71 24,56|55,92 63,36 59,64
EM5|Tài chính – Ngân hàng|D01|25,91 24,3 24,48|56,17 65,81 59,34
EM3|Quản trị kinh doanh|D01|25,77 24,3 24,12|55,65 65,81 57,99
EM-E13|Phân tích kinh doanh (tiên tiến)|D01|25,5 23,06 23,38|53,81 60,66 55,21
EM-E17|Kế toán (tiên tiến)|D01|- - 20,06|- - 45,5
MI1|Toán – Tin|A00|27,35 27,8 27,97|70,6 71,62 69,17
MI-E22|Khoa học tính toán cho hệ thống thông minh (tiên tiến)|A00|- - 27,97|- - 69,17
MI2|Hệ thống thông tin quản lý|A00|27,34 27,72 27,83|68,45 71,07 68,24
TROY-IT|Khoa học máy tính, hợp tác ĐH Troy|D01|21 21,3 24,44|50,29 54,07 59,19
PH1|Vật lý kỹ thuật|A00|25,87 26,41 27,03|56,66 65,19 64,78
PH2|Kỹ thuật hạt nhân|A00|24,64 25,07 26,54|53,28 59,68 62,67
PH3|Vật lý Y khoa|A00|25,31 25,2 26,26|55,28 60,2 61,46
ED2|Công nghệ giáo dục|D01|25,3 23,3 23,75|52,07 61,66 56,6
ED5|Tâm lý học công nghiệp và tổ chức|D01|- - 23,25|- - 54,73
ED3|Quản lý giáo dục|D01|24,78 23,2 23,2|50,29 61,25 54,56
FL3|Tiếng Trung Khoa học và Công nghệ|D01|- 24,86 25,5|- 68,14 63,55
FL1|Tiếng Anh Khoa học Kỹ thuật và Công nghệ|D01|25 24,3 23|52,01 65,81 53,98
FL4|Tiếng Hàn Khoa học và Công nghệ|D01|- - 22,98|- - 53,92
FL2|Tiếng Anh chuyên nghiệp quốc tế|D01|23,81 24,3 20,75|50,29 65,81 47,49`
  },
  {
    code: 'YTB', name: 'Trường Đại học Y Dược Thái Bình', region: 'Miền Bắc',
    sources: [['2025 và 2026', 'https://huongnghiep.hocmai.vn/diem-chuan/dai-hoc-y-duoc-thai-binh']], sourceName: 'Hướng nghiệp HOCMAI tổng hợp',
    rows: `7720101|Y khoa|B00|- 24,6 25,1|
7720115|Y học cổ truyền|B00|- 19 21,6|
7720301|Điều dưỡng|B00|- 17 20,8|
7720110|Y học dự phòng|B00|- 17 20|
7720201|Dược học|A00|- 19,5 18,5|
7720601|Kỹ thuật xét nghiệm y học|A00, B00|- 19,5 18|`
  }
]
const list = text => (text || '').split(' ').filter(Boolean).map(value => value === '-' ? null : Number(value.replace(',', '.')))
module.exports = scoreSchools.map(school => ({ ...school, rows: school.rows.split('\n').map(line => {
  const [code, major, combination, thpt, tsa] = line.split('|')
  return { code, major, combination, thpt: list(thpt), tsa: list(tsa) }
}) }))
