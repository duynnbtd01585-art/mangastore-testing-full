# MINH CHỨNG SỬ DỤNG AI (Y2 & Y6 - GIAI ĐOẠN 1)
**Hạng mục:** Thiết kế Test Plan & Bộ Test Case chi tiết bằng **Gen AI + kỹ thuật RAG**  
**Minh chứng yêu cầu:** Tài liệu ngữ cảnh RAG (Business Rules) + Prompt + Phiên bản AI sinh ra + Phiên bản chỉnh sửa hoàn thiện  

---

## 1. Ngữ cảnh RAG cung cấp cho AI (Business Rules Context)
Trước khi yêu cầu Gen AI sinh Test Plan và Test Case, sinh viên trích xuất các tài liệu đặc tả & mã nguồn làm nguồn tri thức RAG:
1. `wedbantruyen/HUONG_DAN_SU_DUNG.md`: Quy tắc tích điểm (`10.000đ = 1 điểm`), phân hạng (`Đồng 0-49`, `Bạc 50-149`, `Vàng 150+`), mã voucher (`MANGA10K`, `SALE20K`, `VIP50K`, `FREESHIP`, `BAC20K`, `VANG50K`), quy trình duyệt/từ chối đơn.
2. Mã nguồn 5 Controllers Java:
   - `AuthController.java`: `login(usernameOrEmail, password)`, `register(...)`, `findById(userId)`, kiểm tra `trangThai == "KHOA"`.
   - `BookController.java`: `createBook(...)`, `updateBook(...)`, `deleteBook(...)`, `searchBooks(...)`, `getEffectivePrice(...)` (Flash Sale).
   - `MembershipController.java`: `calculatePointsFromAmount`, `getTierByPoints`, `addRewardPoints` (tự phát voucher cá nhân `BAC20K-*`, `VANG50K-*`).
   - `OrderController.java`: `calculateShippingFee` (miễn ship `>= 200.000đ` hoặc `FREESHIP`), `placeOrder`, `approveOrder`, `rejectOrder` (bắt buộc lý do, hoàn tồn kho, hoàn lượt Flash Sale, thu hồi điểm).
   - `VoucherController.java`: `validateAndApplyVoucher`, `consumeVoucher`.

---

## 2. Prompt gửi cho Gen AI
```text
Dựa trên tài liệu Business Rules (RAG context) đính kèm từ HUONG_DAN_SU_DUNG.md và 5 Controller Java của dự án MangaStore:
1. Hãy lập một Test Plan ngắn gọn gồm: mục tiêu, phạm vi (in-scope/out-of-scope), chiến lược kiểm thử (JUnit 5 + Selenium TestNG + CI GitHub Actions), tiêu chí vào/ra.
2. Thiết kế bộ Test Case chi tiết cho tất cả các phương thức trong 5 Controller và các luồng UI chính (Đăng ký, Đăng nhập, CRUD truyện trên Admin).
3. Bắt buộc áp dụng các kỹ thuật thiết kế test case: Phân vùng tương đương (EP), Giá trị biên (BVA), Bảng quyết định (Decision Table), Chuyển đổi trạng thái (State Transition), Đoán lỗi (Error Guessing).
4. Xuất bảng Test Case có đủ: Test Case ID, Chức năng, Kỹ thuật, Điều kiện tiên quyết, Dữ liệu đầu vào, Các bước thực hiện, Kết quả mong đợi.
```

---

## 3. Phiên bản AI sinh ra ban đầu (AI Raw Output - Tóm tắt)
AI sinh ra bản nháp gồm 28 Test Case cơ bản:
- **Test Plan nháp:** Nêu được mục tiêu chạy JUnit 5 và Selenium, nhưng chưa liệt kê cụ thể lệnh Maven profile `-Psmoke` và đường dẫn report `target/reports/ExtentReport.html`.
- **Bộ Test Case nháp:**
  - `AuthController`: 5 case (đăng nhập đúng, sai pass, đăng ký đúng, trùng username, pass ngắn). *Thiếu:* đăng nhập bằng email, tài khoản bị khóa `KHOA`, biên username `2 vs 3` ký tự, `findById`.
  - `BookController`: 5 case (thêm, sửa, xóa, tìm kiếm, giá âm). *Thiếu:* kiểm tra tự sinh `giaGoc = price * 1.15`, tồn kho `= 0` chuyển `HET_HANG`, `getEffectivePrice` khi Flash Sale còn lượt vs hết lượt.
  - `MembershipController`: 4 case (tính điểm, lên Bạc, lên Vàng, user không tồn tại). *Thiếu:* giá trị biên `0, 49, 50, 149, 150`, nhảy cóc Đồng -> Vàng, kẹp biên `0` khi trừ điểm vượt quá điểm đang có.
  - `OrderController`: 5 case (đặt hàng, ship >= 200k, giỏ rỗng, duyệt đơn, từ chối đơn). *Thiếu:* hoàn lượt Flash Sale & thu hồi điểm khi `rejectOrder`, cấm từ chối đơn `HOAN_THANH`, đơn `FREESHIP` (`discount = 0`), `VIETQR` đánh dấu `DA_THANH_TOAN`.
  - `VoucherController`: 4 case (áp mã đúng, dưới mức tối thiểu, không tồn tại, hết hạn). *Thiếu:* voucher cá nhân bị người khác dùng, `userId = null`, dùng 1 lần xong chuyển `DA_DUNG_HET`.
  - UI Selenium: 5 case (đăng ký, đăng nhập, thêm/sửa/xóa sách gộp chung).

---

## 4. Phiên bản sinh viên chỉnh sửa & hoàn thiện (Final Version)
Sau khi đối chiếu từng dòng code trong 5 Controller và thực thi đối chứng, sinh viên chỉnh sửa & mở rộng thành **62 Test Cases hoàn chỉnh** (lưu tại [docs/01_Test_Plan.md](../01_Test_Plan.md), [docs/02_Test_Cases_Detailed.md](../02_Test_Cases_Detailed.md), [docs/02_Test_Cases_Detailed.csv](../02_Test_Cases_Detailed.csv)):

| Hạng mục chỉnh sửa | Lý do chỉnh sửa từ bản AI sinh ra |
|---|---|
| Bổ sung giá trị biên `49 / 50 / 149 / 150` điểm và `79.000đ / 80.000đ`, `199.000đ / 200.000đ` | Bản AI chỉ test đại diện; cần test sát biên theo đúng kỹ thuật BVA. |
| Bổ sung `TC_AUTH_09` (tài khoản `KHOA`), `TC_BOOK_11` (Flash Sale hết lượt), `TC_ORD_05` (thu hồi điểm khi từ chối đơn) | Kiểm tra đúng toàn bộ logic nghiệp vụ trong `AuthController`, `BookController`, `OrderController`. |
| Tách riêng trường hợp `FREESHIP` (`discount = 0`, `phiShip = 0`) và `VIETQR` (`DA_THANH_TOAN`) ở `TC_ORD_09` | Bản AI nhầm tưởng `FREESHIP` trừ `giaTriGiam = 25.000đ` vào tiền hàng, thực tế `OrderController` gán `discount = 0`. |
| Bổ sung các Test Case UI phủ cả luồng âm tính (`TC_UI_AUTH_02`, `TC_UI_AUTH_04`, `TC_UI_AUTH_05`, `TC_UI_REG_04`) | Đáp ứng đầy đủ tiêu chí kiểm thử giao diện Y4 và kiểm tra hiển thị Toast/Modal lỗi thực tế. |
