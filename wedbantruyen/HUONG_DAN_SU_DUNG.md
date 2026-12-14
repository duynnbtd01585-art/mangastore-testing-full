# HƯỚNG DẪN SỬ DỤNG VÀ VẬN HÀNH DỰ ÁN WEBSITE BÁN TRUYỆN GIẤY
**Dự án Nhóm 11 - Phân tích & Phát triển Website Bán Truyện Giấy**

---

## 1. Tổng quan hệ thống
Hệ thống Website bán truyện giấy được xây dựng bám sát 100% vào các tài liệu thiết kế của Nhóm 11:
- **Kế hoạch dự án:** `plan.md.docx`
- **Sơ đồ thực thể liên kết ERD:** Bảng `NGUOI_DUNG` (bao gồm cột `diem_tich_luy` & phân hạng thành viên Đồng / Bạc / Vàng), `TRUYEN`, `DANH_MUC`, `COMBO`, `FLASH_SALE`, `VOUCHER`, `GIO_HANG`, `DON_HANG`, `LICH_SU_TRANG_THAI_DON`, `DANH_GIA`, `TIN_NHAN_HO_TRO`, `KHIEU_NAI`, `YEU_CAU_HUY_DON`, `DOI_TRA`, `KE_HOACH_NHAP_KHO`, `BANG_GIA`, `DANH_GIA_HIEU_SUAT`.
- **Sơ đồ Use Case & Activity Diagram:** Phân chia đầy đủ 4 nhóm tác nhân (Khách hàng, Nhân viên Nội dung, Nhân viên CSKH, Quản lý).

---

## 2. Cách khởi động & Kết nối Microsoft SQL Server

### Bước 1: Cấu hình SQL Server (Chỉ làm 1 lần đầu)
1. Đảm bảo dịch vụ **SQL Server** đang chạy và đã bật **SQL Server Authentication (Mixed Mode)** cùng giao thức **TCP/IP (Port 1433)** trong *SQL Server Configuration Manager*.
2. Mở file `.env` trong thư mục `wedbantruyen/` và điền đúng thông tin kết nối SQL Server trên máy bạn:
   - `DB_SERVER=DESKTOP-JHMQ0GA` (hoặc `localhost`)
   - `DB_INSTANCE=SQLEXPRESS` (hoặc để trống nếu dùng instance mặc định)
   - `DB_USER=sa`
   - `DB_PASSWORD=<Mật khẩu tài khoản sa của bạn>`
3. *(Tùy chọn)* Bạn có thể mở file `database/manga_store.sql` trong **SSMS (SQL Server Management Studio)** để xem hoặc chạy trực tiếp tạo Database `MangaStoreDB` (nếu chưa chạy trước, Backend `server.js` cũng sẽ **tự động tạo Database & nạp dữ liệu mẫu** khi khởi động lần đầu!).

### Bước 2: Khởi động website
- **Cách 1 (Khuyên dùng - Kết nối SQL Server):** Click đúp vào file `start_server.bat`. Hệ thống tự động khởi chạy **Node.js Backend (`server.js`)** kết nối **SQL Server** và mở trình duyệt tại:
  👉 **`http://localhost:8080/`** (Giao diện Cửa hàng cho Khách hàng)
  👉 **`http://localhost:8080/admin.html`** (Cổng Quản trị & Nhân viên)
  - Khi kết nối thành công, thanh công cụ phía trên sẽ hiển thị huy hiệu xanh **`SQL Server: MangaStoreDB`**.
- **Cách 2 (Mở tĩnh không cần Server):** Mở trực tiếp file `index.html` hoặc `admin.html` bằng trình duyệt (dữ liệu sẽ tự động chuyển về chế độ `LocalStorage` dự phòng).

---

## 3. Danh sách tài khoản thử nghiệm & Chuyển đổi vai trò nhanh
Trên thanh công cụ trên cùng (Role Switcher Toolbar) của cả 2 trang, bạn có thể chuyển đổi vai trò chỉ bằng 1 cú click:

| STT | Tài khoản / Tên người dùng | Vai trò | Chức năng nghiệp vụ chính |
|:---:|:---|:---|:---|
| 1 | **Nguyễn Văn An** (`khachhang1`) | Khách hàng | Mua truyện, nhập voucher, đặt hàng thanh toán COD / VietQR, theo dõi đơn, xem thẻ thành viên, gửi khiếu nại, chat CSKH. |
| 2 | **Trần Thị Bình** (`khachhang2`) | Khách hàng | Khách hàng thân thiết (Hạng Vàng), xem lịch sử mua hàng và đánh giá. |
| 3 | **Nguyễn Ngọc Bảo Duy** (`noidung`) | NV Nội dung | Quản lý truyện, phân loại danh mục, lập kế hoạch nhập kho. |
| 4 | **Nguyễn Ngọc Bảo Duy** (`cskh`) | NV CSKH | Xác nhận đơn hàng, cập nhật giao vận, xử lý khiếu nại, duyệt bình luận, trực chat 24/7. |
| 5 | **Nguyễn Ngọc Bảo Duy** (`admin`) | Quản lý (Admin) | Thống kê doanh thu, duyệt yêu cầu hủy đơn & đổi trả, duyệt kế hoạch nhập kho, cấu hình bảng giá, tạo combo, flash sale, voucher, đánh giá KPI nhân viên. |

---

## 4. Các tính năng nổi bật theo yêu cầu thiết kế

### 4.1. Phân hệ Khách hàng (`index.html`)
1. **Tìm kiếm & Bộ lọc nâng cao:**
   - Tìm kiếm realtime theo tên truyện, tác giả (One Piece, Conan, Naruto, Kimetsu, Doraemon, Dragon Ball, Death Note, v.v.).
   - Danh mục 22 bộ truyện manga kinh điển với ảnh bìa chính thức từ nhà xuất bản.
   - Lọc theo thể loại (Shonen, Mystery, Comedy, Dark Fantasy, Light Novel, Thể thao...).
   - Lọc theo khoảng giá và sắp xếp linh hoạt.
2. **Flash Sale Đếm Ngược Giờ Vàng:**
   - Đồng hồ đếm ngược giờ:phút:giây thời gian thực.
   - Thanh tiến độ hiển thị số lượng sách đã bán.
3. **Giỏ hàng & Áp dụng Voucher:**
   - Điều chỉnh số lượng, tính tổng tiền tự động.
   - Nhập mã voucher: `MANGA10K` (giảm 10k), `SALE20K` (giảm 20k), `VIP50K` (giảm 50k), `FREESHIP` (miễn phí ship).
4. **Thanh toán & Cổng thanh toán điện tử VietQR MB Bank:**
   - Hỗ trợ thanh toán khi nhận hàng (COD).
   - Tích hợp cổng thanh toán điện tử VietQR chính thức: Ngân hàng MB Bank - STK: `0935465457` - Chủ TK: `NGUYEN DINH HAI`.
   - Hỗ trợ hiển thị ảnh QR gốc của chủ shop, phóng to toàn màn hình và tạo mã QR động tự động điền sẵn số tiền & nội dung theo đơn hàng.
5. **Theo dõi đơn hàng & Xử lý sự cố:**
   - Xem timeline hành trình đơn hàng.
   - Gửi yêu cầu hủy đơn (nếu đơn chưa giao).
   - Gửi yêu cầu đổi / trả / đền bù (nếu đơn đã nhận).
   - Gửi khiếu nại chất lượng dịch vụ.
6. **Đánh giá & Bình luận:**
   - Chấm điểm số sao (1-5 sao) và để lại cảm nhận về truyện giấy.
7. **Live Chat CSKH:**
   - Khung chat trực tiếp ở góc phải màn hình, gửi tin nhắn nhận phản hồi tự động.
8. **Thẻ Thành Viên, Điểm Tích Lũy & Voucher Tự Động (Đồng, Bạc, Vàng):**
   - **Tích điểm khi mua hàng:** Mỗi 10.000đ chi tiêu = 1 điểm tích lũy (lưu vào cột `diem_tich_luy` trong `NGUOI_DUNG`).
   - **Các mốc hạng thành viên:**
     - 🥉 **Hạng Đồng (0 - 49 điểm):** Hạng mặc định khi đăng ký, tích lũy điểm khi mua hàng.
     - 🥈 **Hạng Bạc (50 - 149 điểm):** Đạt từ 50 điểm. Tự động nhận Voucher `BAC20K` giảm 20.000đ cho đơn từ 100.000đ khi thăng hạng.
     - 🥇 **Hạng Vàng VIP (150+ điểm):** Đạt từ 150 điểm. Tự động nhận Voucher VIP `VANG50K` giảm 50.000đ cho đơn từ 200.000đ khi thăng hạng.
   - **Thẻ thành viên kỹ thuật số:** Xem thẻ thành viên với màu sắc theo cấp bậc (Đồng / Bạc / Vàng), thanh tiến trình % điểm đến cấp tiếp theo, kho voucher độc quyền và lịch sử tích điểm từ các đơn hàng.
   - **Popup chúc mừng thăng hạng:** Khi đặt hàng hoặc được cộng điểm vượt mốc, hệ thống lập tức mở popup chúc mừng thăng hạng và tự động phát hành mã voucher độc quyền vào kho voucher.

---

### 4.2. Phân hệ Quản trị & Nhân viên (`admin.html`)
1. **Báo cáo & Thống kê Doanh thu (Dashboard):**
   - Tổng doanh thu, tổng số đơn hàng, số đầu sách, cảnh báo sách sắp hết hàng (tồn kho < 10).
   - Bảng xếp hạng truyện bán chạy nhất và đơn hàng mới nhất.
   - Nút xuất báo cáo doanh thu tài chính.
2. **Quản lý Nội dung (Biên tập viên):**
   - Thêm / Sửa / Xóa truyện, cập nhật giá bán, số lượng tồn kho.
   - Thêm / Xóa danh mục thể loại.
   - Lập kế hoạch nhập kho trình Quản lý phê duyệt.
3. **CSKH & Xử lý Đơn hàng:**
   - Duyệt và xác nhận đơn hàng: Chờ xác nhận -> Đã xác nhận -> Đang giao -> Đã giao.
   - Tự động ghi nhật ký lịch sử trạng thái đơn hàng (Audit log).
   - Tiếp nhận khiếu nại và nhập nội dung giải quyết cho khách.
   - Kiểm duyệt bình luận của khách hàng (Duyệt hiển thị hoặc Ẩn).
   - Bàn trực chat CSKH phản hồi khách hàng trực tuyến.
4. **Quản trị & Phê duyệt Vượt cấp (Quản lý / Giám đốc):**
   - Trung tâm phê duyệt vượt cấp: Chấp thuận / Từ chối yêu cầu hủy đơn và hoàn lại tồn kho sách tự động.
   - Phê duyệt yêu cầu đổi trả và đền bù tiền.
   - Phê duyệt kế hoạch nhập kho và tự động cộng dồn tồn kho sách.
   - Cấu hình bảng giá: Tính tỷ suất lợi nhuận biên % dựa trên giá nhập và giá bán lẻ.
   - Quản lý gói Combo truyện Boxset.
   - Thiết lập chương trình Flash Sale.
   - Phát hành mã Voucher giảm giá mới.
   - Đánh giá KPI hiệu suất nhân viên định kỳ.
5. **Quản Lý Hạng Thành Viên & Điểm Tích Lũy:**
   - Theo dõi danh sách toàn bộ khách hàng, cột `diem_tich_luy`, hạng thành viên (Đồng, Bạc, Vàng), tổng chi tiêu và số đơn hàng.
   - Thống kê thời gian thực số lượng thành viên Hạng Vàng, Hạng Bạc, Hạng Đồng và tổng điểm toàn hệ thống.
   - Công cụ "Tặng / Sửa Điểm": Cho phép Admin/CSKH cộng điểm thưởng tri ân, tự động kích hoạt thăng hạng và tặng voucher thăng hạng ngay khi đạt mốc.

---

## 5. Cấu trúc mã nguồn dự án
```
wedbantruyen/
├── index.html                   # Giao diện chính cửa hàng cho Khách hàng
├── admin.html                   # Cổng thông tin Quản trị viên & Nhân viên
├── server.js                    # Backend Node.js (Express + mssql) kết nối SQL Server
├── package.json                 # Khai báo thư viện Node.js (express, mssql, cors, dotenv)
├── .env                         # Cấu hình kết nối SQL Server (Server, DB, sa, password)
├── start_server.bat             # File khởi động máy chủ Node.js & SQL Server nhanh 1 click
├── HUONG_DAN_SU_DUNG.md         # Hướng dẫn chi tiết dự án
├── database/
│   └── manga_store.sql          # Script T-SQL tạo CSDL MangaStoreDB, bảng & dữ liệu mẫu
├── css/
│   ├── style.css                # Giao diện tổng thể, Responsive, Card, Cart
│   └── admin.css                # Giao diện trang quản trị Admin, Sidebar, Table, Badges
├── js/
│   ├── data.js                  # Đồng bộ dữ liệu SQL Server qua API & Fallback LocalStorage
│   ├── app.js                   # Xử lý toàn bộ logic Khách hàng, Giỏ hàng, QR, Chat
│   └── admin.js                 # Xử lý nghiệp vụ Biên tập, CSKH, Phê duyệt vượt cấp
└── Nhosm11 Dự án java1-20261113T132835Z-1-001/ # File thiết kế gốc của Nhóm 11
    ├── plan.md.docx             # Bản kế hoạch dự án
    ├── ERD                      # Sơ đồ quan hệ thực thể (draw.io)
    ├── USECASE.drawio           # Sơ đồ Use Case các tác nhân
    └── Activity Diagram.drawio   # Sơ đồ hoạt động các luồng nghiệp vụ
```

