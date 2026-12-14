# KẾ HOẠCH KIỂM THỬ (TEST PLAN) - DỰ ÁN MANGASTORE
**Môn học:** Kiểm thử nâng cao cùng AI (Java)  
**Sinh viên thực hiện:** Nguyễn Ngọc Bảo Duy  
**Dự án kiểm thử:** Website Bán Truyện Giấy MangaStore (Nhóm 11)  

---

## 1. Giới thiệu & Mục tiêu kiểm thử
Dự án **MangaStore** là ứng dụng web bán truyện tranh giấy gồm 2 phân hệ:
- **Storefront (`index.html`):** Tìm kiếm, xem sách, Flash Sale, giỏ hàng, áp dụng Voucher, thanh toán COD/VietQR, thẻ thành viên & tích điểm (Đồng/Bạc/Vàng).
- **Admin Portal (`admin.html`):** Quản lý đầu truyện (CRUD), danh mục, duyệt/từ chối đơn hàng (hoàn tồn kho, hoàn lượt Flash Sale, thu hồi điểm), quản lý điểm thành viên.

**Mục tiêu kiểm thử:**
1. Xác minh tính đúng đắn của toàn bộ Business Rules ở tầng Controller Java (`AuthController`, `BookController`, `MembershipController`, `OrderController`, `VoucherController`) bằng **JUnit 5**.
2. Tự động hóa kiểm thử giao diện người dùng (UI) cho luồng Đăng ký, Đăng nhập, CRUD Quản lý Truyện, Tìm kiếm, Thẻ thành viên và Từ chối đơn hàng bằng **Selenium WebDriver + TestNG + Page Object Model (POM)**.
3. Tích hợp **CI/CD GitHub Actions** tự động chạy nhóm `smoke` và `full regression` khi push/pull request và lưu báo cáo (**Surefire + ExtentReport**) lên Artifacts.

---

## 2. Phạm vi kiểm thử (Scope)

### 2.1. Trong phạm vi (In-Scope)
| Hạng mục | Thành phần / Class | Số Test Case | Công cụ |
|---|---|---:|---|
| Xác thực người dùng | `AuthController` (`login`, `register`, `findById`) | 12 | JUnit 5 |
| Quản lý truyện & Giá Flash Sale | `BookController` (`getAllBooks`, `getBookById`, `createBook`, `updateBook`, `deleteBook`, `searchBooks`, `getEffectivePrice`) | 11 | JUnit 5 |
| Điểm tích lũy & Thăng hạng | `MembershipController` (`calculatePointsFromAmount`, `getTierByPoints`, `addRewardPoints`) | 9 | JUnit 5 |
| Đặt hàng, Ship & Duyệt/Từ chối đơn | `OrderController` (`calculateShippingFee`, `placeOrder`, `approveOrder`, `rejectOrder`) | 10 | JUnit 5 |
| Kiểm tra & tiêu thụ Voucher | `VoucherController` (`validateAndApplyVoucher`, `consumeVoucher`) | 8 | JUnit 5 |
| Giao diện Đăng ký & Đăng nhập | `index.html` (`HomePage` + `AuthSeleniumTest`) | 5 | Selenium + TestNG |
| Giao diện CRUD Quản lý truyện | `admin.html` (`AdminBooksPage` + `BookCrudSeleniumTest`) | 3 | Selenium + TestNG |
| Giao diện Tìm kiếm, Thành viên & Đơn | `index.html` & `admin.html` (`MembershipAndOrderSeleniumTest`) | 4 | Selenium + TestNG |
| **Tổng cộng** | | **62** | **JUnit 5 + Selenium** |

### 2.2. Ngoài phạm vi (Out-of-Scope)
- Kết nối trực tiếp tới SQL Server thật (`server.js` / `mssql`) và giao dịch ngân hàng thật qua cổng VietQR.
- Kiểm thử hiệu năng tải cao (Load/Stress Testing) và kiểm thử bảo mật xâm nhập chuyên sâu (Penetration Testing).

---

## 3. Business Rules (Tri thức nền RAG cho thiết kế Test Case)
1. **Xác thực (`AuthController`):**
   - Hỗ trợ đăng nhập bằng `tenDangNhap` hoặc `email` (không phân biệt hoa/thường).
   - Tài khoản có `trangThai = "KHOA"` không được đăng nhập (`IllegalStateException`).
   - Đăng ký yêu cầu: họ tên không rỗng, email chứa `@`, username `>= 3` ký tự, mật khẩu `>= 6` ký tự, không trùng username/email; mặc định `vaiTro = "KHACH_HANG"`, `diemTichLuy = 0`.
2. **Quản lý truyện & Flash Sale (`BookController`):**
   - `giaHienTai > 0`, `soLuongTon >= 0`, `tenTruyen` không rỗng; tự động tính `giaGoc = round(giaHienTai * 1.15)`.
   - Khi `soLuongTon == 0` trạng thái là `HET_HANG`, ngược lại `DANG_BAN`.
   - `getEffectivePrice(bookId)` trả về `giaSale` nếu sách có trong Flash Sale và `daBan < soLuongGioiHan`; ngược lại trả về `giaHienTai`.
3. **Điểm tích lũy & Hạng thành viên (`MembershipController`):**
   - Quy đổi: `10.000đ = 1 điểm`; đơn `> 0đ` tối thiểu nhận `1 điểm`; `<= 0đ` nhận `0 điểm`.
   - Mốc hạng: **Đồng** (`0 - 49`), **Bạc** (`50 - 149`), **Vàng** (`>= 150`).
   - Khi thăng hạng (từ Đồng -> Bạc, Bạc -> Vàng, hoặc Đồng -> Vàng), hệ thống tự động phát hành voucher cá nhân: `BAC20K-...` (giảm `20.000đ`, đơn tối thiểu `100.000đ`) hoặc `VANG50K-...` (giảm `50.000đ`, đơn tối thiểu `200.000đ`), `soLuotSuDung = 1`.
4. **Đơn hàng & Vận chuyển (`OrderController`):**
   - Phí ship mặc định `15.000đ`; miễn phí (`0đ`) khi `subtotal >= 200.000đ` hoặc áp dụng mã `FREESHIP`.
   - `tongTien = max(0, subtotal + phiShip - discount)` (với mã `FREESHIP` thì `discount = 0`).
   - Khi đặt hàng: trừ ngay `soLuongTon`, tăng `daBan` Flash Sale (nếu có), cộng điểm tích lũy theo `tongTien`.
   - Phương thức thanh toán `COD` -> `CHUA_THANH_TOAN`; phương thức khác (VD: `VIETQR`, `BANK`) -> `DA_THANH_TOAN`.
   - Từ chối đơn (`rejectOrder`): bắt buộc nhập lý do; không được từ chối đơn đã `DA_HUY` hoặc `HOAN_THANH`; hoàn lại tồn kho, hoàn lượt bán Flash Sale, và thu hồi điểm tích lũy đã cộng.
5. **Voucher (`VoucherController`):**
   - Kiểm tra tồn tại, `trangThai == "HOAT_DONG"`, `daDung < soLuotSuDung`, đúng `nguoiNhanId` nếu là voucher cá nhân, và `subtotal >= donToiThieu`.
   - Khi tiêu thụ (`consumeVoucher`), tăng `daDung` lên 1; nếu `daDung >= soLuotSuDung` thì chuyển trạng thái sang `DA_DUNG_HET`.

---

## 4. Kỹ thuật thiết kế Test Case áp dụng
- **Phân vùng tương đương (Equivalence Partitioning - EP):** Chia dữ liệu đầu vào hợp lệ/không hợp lệ (email, mật khẩu, từ khóa tìm kiếm, mã voucher công khai/cá nhân).
- **Phân tích giá trị biên (Boundary Value Analysis - BVA):** Kiểm tra các mốc biên quan trọng: username 2 vs 3 ký tự, mật khẩu 5 vs 6 ký tự, giá `0` vs `1`, tồn kho `-1` vs `0`, điểm thành viên `0 / 49 / 50 / 149 / 150`, số tiền `0 / 1 / 10000`, tổng tiền `79.000đ` vs `80.000đ` (`MANGA10K`), ship `199.000đ` vs `200.000đ`.
- **Bảng quyết định (Decision Table):** Kết hợp điều kiện voucher (tồn tại x trạng thái x lượt dùng x chủ sở hữu x đơn tối thiểu), điều kiện phí ship (`subtotal >= 200k` x mã `FREESHIP`).
- **Chuyển đổi trạng thái (State Transition Testing):** Vòng đời đơn hàng (`CHO_XAC_NHAN -> DANG_GIAO -> HOAN_THANH`, `CHO_XAC_NHAN -> DA_HUY`, chặn `HOAN_THANH -> DA_HUY`), trạng thái tài khoản (`HOAT_DONG` vs `KHOA`), trạng thái sách (`DANG_BAN <-> HET_HANG`), trạng thái voucher (`HOAT_DONG -> DA_DUNG_HET`).
- **Đoán lỗi (Error Guessing):** Giỏ hàng rỗng, ID âm/không tồn tại, chuỗi toàn khoảng trắng `"   "`, trừ điểm vượt số điểm đang có, Flash Sale bán hết lượt.

---

## 5. Chiến lược, Môi trường & Tiêu chí kiểm thử

### 5.1. Môi trường kiểm thử
- **Ngôn ngữ & Build:** Java 17, Apache Maven (`maven-surefire-plugin 3.5.2`)
- **Unit Testing:** JUnit Jupiter 5.11.4 (`@Tag("smoke")`)
- **UI Automation:** Selenium Java 4.27.0 + TestNG 7.10.2 + ExtentReports 5.1.2
- **Trình duyệt:** Chrome Headless (`--headless=new`) trên GitHub Actions Ubuntu (`browser-actions/setup-chrome@v1`), tự động fallback Microsoft Edge trên Windows nếu không có Chrome (`WebDriverFactory.java`)
- **Web Server tích hợp:** `MangaStoreApp` (`com.sun.net.httpserver.HttpServer`) phục vụ thư mục `webapp/` trên cổng động (`port = 0`)

### 5.2. Lệnh thực thi
- Chạy **Smoke Suite** (JUnit `@Tag("smoke")` + TestNG `groups="smoke"`):
  `mvn -B test -Psmoke -Dbrowser=chrome -Dheadless=true`
- Chạy **Full Regression Suite** (toàn bộ 50 Unit + 12 UI Tests):
  `mvn -B test -Dbrowser=chrome -Dheadless=true`

### 5.3. Tiêu chí vào / ra (Entry & Exit Criteria)
- **Entry Criteria:** Mã nguồn biên dịch sạch (`mvn test-compile`), `MangaStoreApp.resolveWebRoot()` tìm thấy `webapp/index.html` và `admin.html`.
- **Exit Criteria:** 100% test cases thiết kế được ánh xạ vào JUnit 5 / TestNG; không còn lỗi locator hoặc assertion sai logic; xuất báo cáo Surefire XML và `target/reports/ExtentReport.html` thành công trên CI/máy có JDK.
