# MINH CHỨNG SỬ DỤNG AI (Y6 - GIAI ĐOẠN 5)
**Hạng mục:** Tối ưu & Review Code bằng AI  
**Minh chứng yêu cầu:** Danh sách đề xuất cải tiến từ AI + Quyết định của sinh viên  

---

## 1. Prompt yêu cầu AI Review Code
```text
Hãy đóng vai Senior QA Automation Engineer, review toàn bộ mã nguồn kiểm thử trong dự án MangaStore_Testing_ASM (pom.xml, BaseUiTest, WebDriverFactory, ExtentManager, HomePage, AdminBooksPage, 5 file Unit Test, 3 file Selenium Test, ci-test.yml) và đề xuất các điểm cải tiến về tính ổn định, độ bao phủ test case, chất lượng code và CI/CD.
```

---

## 2. Danh sách đề xuất từ AI & Quyết định của sinh viên

| STT | Hạng mục Review | Đề xuất cải tiến từ AI | Mức độ | Quyết định của sinh viên | Ghi chú thực hiện |
|---:|---|---|---|---|---|
| 1 | **Locator trong `HomePage.java`** | Sửa `#bookGrid` thành `#productGrid` cho khớp với `index.html` và `app.js` | Nghiêm trọng (Bug) | **CHẤP NHẬN** | Đã sửa tại `HomePage.java` dòng 49-50 |
| 2 | **Assertion trong `MembershipAndOrderSeleniumTest`** | Dùng so sánh không phân biệt hoa/thường (`toUpperCase().contains("BẠC")`) vì UI render `"HẠNG BẠC"` | Nghiêm trọng (Bug) | **CHẤP NHẬN** | Đã sửa tại `MembershipAndOrderSeleniumTest.java` dòng 35 |
| 3 | **Toast Race Condition sau Logout** | Sau `logoutIfLoggedIn()` trên `HomePage`, xóa `#toastContainer` để toast logout không che/trùng với toast của thao tác test tiếp theo | Trung bình | **CHẤP NHẬN** | Đã bổ sung script clear toast trong `HomePage.logoutIfLoggedIn()` |
| 4 | **Tìm kiếm không có kết quả trên UI** | Tách logic chờ trong `HomePage.searchBook()` để hỗ trợ cả trường hợp trả về 0 truyện (hiển thị `#productGrid h3`) và thêm test case `TC_UI_REG_04` | Trung bình | **CHẤP NHẬN** | Đã cập nhật `HomePage.java` và thêm `testSearchBooksNoResultShowsEmptyState` |
| 5 | **Độ phủ Unit Test (Y2/Y3)** | Bổ sung unit test cho các nhánh còn thiếu: tài khoản `KHOA`, `findById`, Flash Sale hết lượt, tồn kho biên `0` (`HET_HANG`), thu hồi điểm khi `rejectOrder`, voucher `userId = null` | Cao | **CHẤP NHẬN** | Đã mở rộng từ 34 lên **50 Unit Tests** + **12 Selenium UI Tests** |
| 6 | **Thay `prompt()` / `confirm()` bằng Custom Modal trong `admin.js`** | Tránh dùng `window.prompt()` ở chức năng Sửa truyện để giao diện đẹp và dễ automate hơn | Thấp (Cải tiến UI) | **HOÃN (Giữ nguyên Y1)** | Không sửa code ứng dụng Y1 để giữ nguyên sản phẩm gốc; xử lý tốt qua Selenium `Alert` trong `AdminBooksPage` |
| 7 | **Chạy Selenium UI Test song song (`parallel="methods"`)** | Bật `parallel="methods"` trong `testng.xml` để rút ngắn thời gian CI | Thấp | **HOÃN** | Hiện có 12 UI test chạy tuần tự ổn định trong ~30-45s trên CI; tránh mở nhiều browser đồng thời gây quá tải RAM runner GitHub Actions |
| 8 | **Tích hợp Testcontainers SQL Server vào CI** | Chạy Docker SQL Server thật khi test Java | Thấp | **TỪ CHỐI** | Mục tiêu ASM Y3/Y5 là kiểm thử Controller Java nhẹ, nhanh, độc lập DB ngoài bằng `InMemoryStore` |
