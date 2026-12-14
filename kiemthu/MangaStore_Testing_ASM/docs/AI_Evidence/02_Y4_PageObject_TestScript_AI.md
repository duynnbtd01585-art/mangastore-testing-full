# MINH CHỨNG SỬ DỤNG AI (Y4 & Y6 - GIAI ĐOẠN 2)
**Hạng mục:** Viết Page Object Model (`HomePage`, `AdminBooksPage`) & Selenium Test Script  
**Minh chứng yêu cầu:** Prompt + Code AI sinh ra ban đầu vs Code cuối cùng trong dự án  

---

## 1. Prompt gửi cho AI (Cursor AI / Gen AI)
```text
Tôi có 2 trang web tĩnh trong thư mục webapp/:
- index.html + js/app.js: có modal đăng nhập/đăng ký (#authModal, #loginUsername, #loginPassword, #regFullName, #regEmail, #regPhone, #regUsername, #regPassword, #regPasswordConfirm, #regAddress), thanh tìm kiếm (#searchInput), danh sách truyện (#productGrid .book-card), modal thẻ thành viên (#membershipModal).
- admin.html + js/admin.js: có sidebar chuyển tab Quản lý Truyện (#tab-books, #booksTableBody) và Đơn hàng (#tab-orders, #adminOrdersTableBody), modal thêm truyện (#adminActionModal, #mbTitle, #mbAuthor, #mbCategory, #mbPrice, #mbStock, #mbDesc), nút Sửa dùng 2 prompt() liên tiếp, nút Xóa dùng confirm(), nút Từ chối đơn mở #rejectReasonInput.

Hãy viết:
1. Page Object HomePage.java và AdminBooksPage.java theo mô hình POM.
2. Các lớp TestNG AuthSeleniumTest.java, BookCrudSeleniumTest.java, MembershipAndOrderSeleniumTest.java hỗ trợ group "smoke" và "regression".
```

---

## 2. So sánh Code AI sinh ra ban đầu vs Code cuối cùng

### 2.1. Đoạn Code AI sinh ra ban đầu (Có nhược điểm cần chỉnh sửa)
```java
// Bản AI nháp cho HomePage & AuthSeleniumTest
public class HomePage {
    WebDriver driver;
    By bookCards = By.cssSelector("#bookGrid .book-card"); // LỖI: sai ID container
    By loginBtn = By.className("btn-auth-login");

    public void open(String url) {
        driver.get(url + "/index.html");
        Thread.sleep(2000); // NHƯỢC ĐIỂM: dùng hard sleep, dễ flaky trên CI
    }

    public String getBadgeText() {
        return driver.findElement(By.cssSelector(".member-card-badge")).getText();
    }
}

// Trong Test ban đầu:
Assert.assertTrue(home.getBadgeText().contains("Bạc")); // LỖI: app.js render "HẠNG BẠC" chữ hoa
```

### 2.2. Code cuối cùng tích hợp vào dự án (Đã chuẩn hóa)
File thực tế: `src/test/java/com/mangastore/ui/pages/HomePage.java`, `AdminBooksPage.java`, `BaseUiTest.java`, `WebDriverFactory.java`:

```java
// HomePage.java (Phiên bản cuối)
private final By searchInput = By.id("searchInput");
private final By resultCountText = By.id("resultCountText");
private final By bookCards = By.cssSelector("#productGrid .book-card");
private final By bookCardTitles = By.cssSelector("#productGrid .book-card .book-title");
private final By emptySearchHeading = By.cssSelector("#productGrid h3");

public HomePage open(String baseUrl) {
    driver.get(baseUrl + "/index.html");
    wait.until(d -> !d.findElements(bookCards).isEmpty());
    wait.until(d -> !d.findElement(headerAuthArea).getAttribute("innerHTML").trim().isEmpty());
    return this;
}
```

### 2.3. Bảng tổng hợp các điểm đã tinh chỉnh từ code AI
| Thành phần | Code AI sinh ban đầu | Code cuối cùng sau chỉnh sửa | Lý do chỉnh sửa |
|---|---|---|---|
| **Wait Strategy** | Dùng `Thread.sleep(...)` | Thay toàn bộ bằng `WebDriverWait` (Explicit Wait 15s) | Tránh chạy chậm không cần thiết và loại bỏ lỗi flaky trên GitHub Actions |
| **Container Locator** | `#bookGrid .book-card` | `#productGrid .book-card` | Khớp đúng `id="productGrid"` trong `index.html` và `app.js` |
| **Toast Race Condition** | Gọi `logout()` rồi đọc ngay toast cuối | Xóa toast cũ trong `#toastContainer` sau khi `logoutIfLoggedIn()` hoàn tất | Tránh đọc nhầm toast `"Đã đăng xuất"` thay vì toast của hành động đăng nhập/đăng ký |
| **Modal Button Click** | Gọi `.click()` trực tiếp | `scrollIntoView({block:'center'})` trước khi `.click()` | Tránh `ElementClickInterceptedException` trong cửa sổ headless `1440x900` |
| **Badge Assertion** | `badge.contains("Bạc")` | `badge.toUpperCase().contains("BẠC")` | `app.js` render `${currentTier.name.toUpperCase()}` thành `"🥈 HẠNG BẠC"` |
| **Lifecycle & Report** | Khởi tạo driver lẻ trong từng test class | Gom vào `BaseUiTest` với `ThreadLocal<WebDriver>`, tự khởi chạy `MangaStoreApp(0, webRoot)` và chụp ảnh khi FAIL vào `ExtentReport.html` | Quản lý vòng đời an toàn, độc lập cổng và sinh báo cáo HTML chuyên nghiệp |
