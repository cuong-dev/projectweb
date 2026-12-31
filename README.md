# Website Cohoahocmai.com

## Preview trên máy

Dùng Node.js 24 LTS. Mở thư mục dự án trong VS Code, chọn **Terminal → Run Task → Preview website** hoặc chạy `npm run preview` trong terminal. Mở địa chỉ http://127.0.0.1:4176.

Sau khi sửa mã nguồn, chạy `npm run build` trong terminal khác rồi tải lại trang. Dừng preview bằng Ctrl+C. Bản build nằm trong `dist`.

## GitHub Pages

Repo hiện tại là `cuong-dev/projectweb`. Trong **Settings → Pages**, đặt **Source** thành **GitHub Actions**. Khi mã nguồn lên nhánh `main`, workflow **Website** sẽ build và xuất bản `dist`. Mở tab **Actions** để xem trạng thái và URL deployment.

Đường dẫn nội bộ tương đối cho phép dùng cùng một bản build ở localhost, dưới `/projectweb/` hoặc tại gốc tên miền.

## Quản trị và đăng bài

1. Chạy `npm run preview` để khởi động website cùng máy chủ quản trị.
2. Trong terminal khác, chạy `npm run admin:setup` để lấy mã dùng một lần. Mã hết hạn sau 30 phút.
3. Thêm `/admin/` vào địa chỉ preview. Dùng mã để tạo tài khoản quản trị với email và mật khẩu ít nhất 12 ký tự.
4. Soạn bài và chọn **Bản nháp** để lưu riêng. Chọn **Đã xuất bản** để đưa bài lên **Điểm tin**. Chọn **Đã lưu trữ** để gỡ bài khỏi trang công khai. Bài mang trạng thái nguồn **Chính thức** hoặc **Dự kiến** cần có tên văn bản và liên kết HTTPS trước khi xuất bản.

Hệ thống hiện dùng một tài khoản quản trị. SQLite lưu tài khoản, phiên và bài viết trong `.cms-data/`. Thư mục này nằm ngoài bản build và được loại khỏi Git.

GitHub Pages chỉ phục vụ bản web tĩnh. Để đăng bài và hiển thị bài mới cho khách truy cập, chạy website và khu quản trị trên cùng một máy chủ Node.js 24 trở lên. Đặt `CMS_DB` trỏ đến tệp SQLite trên ổ đĩa lưu trữ lâu dài, `CMS_HOST` là địa chỉ lắng nghe nội bộ của dịch vụ, `PORT` là cổng và `CMS_ORIGIN` là origin HTTPS công khai của website, ví dụ `https://cohoahocmai.example`. Dùng reverse proxy HTTPS để chuyển tiếp tới dịch vụ Node.

## Sửa nội dung

Lời văn, gói ôn, giá, tin và video nằm trong `content.js`. Danh sách trường và các mốc nằm trong `admissions.js`, hoặc sửa trong khu quản trị. Bố cục từng trang nằm trong `build.js`. Sửa xong chạy `npm run build`.

## Yêu cầu tư vấn

Form đăng ký gửi về `/api/public/leads`, lưu trong SQLite và xem ở **Quản trị → Yêu cầu tư vấn**. Form chỉ nhận được thông tin khi website chạy trên máy chủ Node. Trên GitHub Pages, form báo chưa gửi được và mời phụ huynh nhắn Zalo.
