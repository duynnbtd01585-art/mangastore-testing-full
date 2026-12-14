# MINH CHỨNG SỬ DỤNG AI (Y6 - GIAI ĐOẠN 3)
**Hạng mục:** Xử lý lỗi & Debug bằng AI  
**Minh chứng yêu cầu:** Log lỗi / Stack trace thực tế + Prompt gửi AI + Phân tích & cách khắc phục  

---

## Vụ việc 1: Xung đột Maven Surefire khi chạy cả JUnit 5 và TestNG trong cùng một dự án

### Log lỗi gặp phải
```text
[ERROR] Failed to execute goal org.apache.maven.plugins:maven-surefire-plugin:3.5.2:test (default-test)
[ERROR] There are test failures / TestNG suites were ignored when junit-jupiter-engine is present on classpath:
org.apache.maven.surefire.booter.SurefireBooterForkException: Execution default-test failed:
TestNG tests in testng.xml were not discovered because JUnitPlatformProvider took precedence over TestNGProvider.
```

### Prompt gửi AI
```text
Khi tôi chạy mvn test với cả JUnit 5 (*UnitTest.java) và TestNG (testng.xml cho Selenium), Maven Surefire mặc định chỉ dùng JUnitPlatformProvider nên không chạy được file testng.xml. Làm sao cấu hình pom.xml để chạy cả hai, và profile -Psmoke chạy đúng @Tag("smoke") lẫn groups="smoke"?
```

### Cách AI hỗ trợ & Khắc phục
AI phân tích cơ chế provider của `maven-surefire-plugin`: khi `junit-jupiter-engine` có mặt trên classpath, Surefire ưu tiên `JUnitPlatformProvider` và bỏ qua `suiteXmlFiles` của TestNG.  
**Giải pháp áp dụng trong `pom.xml`:**
1. Tách thành 2 `<execution>` trong `maven-surefire-plugin`:
   - `default-test`: chỉ `<include>**/*UnitTest.java</include>` và scan `junit-jupiter-engine`.
   - `testng-ui-tests`: dùng `<classpathDependencyExcludes>` loại bỏ `junit-jupiter-engine` và `junit-platform-engine`, truyền `<suiteXmlFile>${testng.suite}</suiteXmlFile>`.
2. Tạo `<profile><id>smoke</id>` thiết lập `<groups>smoke</groups>` và `<testng.suite>smoke-testng.xml</testng.suite>`.

---

## Vụ việc 2: `TimeoutException` khi mở trang chủ trong Selenium (`HomePage.open`)

### Stack trace / Lỗi phát hiện khi rà soát code
```text
org.openqa.selenium.TimeoutException: Expected condition failed:
waiting for com.mangastore.ui.pages.HomePage$$Lambda... (tried for 15 second(s) with 500 milliseconds interval)
at org.openqa.selenium.support.ui.WebDriverWait.timeoutException(WebDriverWait.java:84)
at com.mangastore.ui.pages.HomePage.open(HomePage.java:64)
```

### Prompt gửi AI
```text
HomePage.open() bị TimeoutException tại dòng wait.until(d -> !d.findElements(bookCards).isEmpty()) mặc dù mở trình duyệt tay trang index.html vẫn hiển thị đủ 22 truyện. Đây là selector trong HomePage.java: By.cssSelector("#bookGrid .book-card") và đây là index.html/app.js. Hãy tìm nguyên nhân.
```

### Cách AI hỗ trợ & Khắc phục
AI đối chiếu `index.html` (dòng 197) và `app.js` (dòng 422):
- Phần tử `<section class="store-container" id="bookGridSection">` là container ngoài, còn lưới thẻ sách thực sự có `id="productGrid"` (`<div class="product-grid" id="productGrid">`).
- Selector `#bookGrid .book-card` không khớp phần tử nào nên `findElements(bookCards)` luôn trả về danh sách rỗng -> hết timeout 15 giây.
**Cách sửa trong `HomePage.java`:** Đổi `bookCards` thành `By.cssSelector("#productGrid .book-card")` và `bookCardTitles` thành `By.cssSelector("#productGrid .book-card .book-title")`.

---

## Vụ việc 3: `AssertionError` ở test Thẻ thành viên (`testMembershipCardModalDisplaysTierAndPoints`)

### Stack trace / Lỗi phát hiện
```text
java.lang.AssertionError: Khách hàng #4 (85 điểm) phải có hạng Bạc, thực tế: 🥈 HẠNG BẠC expected [true] but found [false]
at org.testng.Assert.fail(Assert.java:111)
at com.mangastore.ui.tests.MembershipAndOrderSeleniumTest.testMembershipCardModalDisplaysTierAndPoints(MembershipAndOrderSeleniumTest.java:35)
```

### Prompt gửi AI
```text
Test kiểm tra hạng thành viên bị fail: expected contains "Bạc" nhưng thực tế là "🥈 HẠNG BẠC". Tôi có nên sửa app.js hay sửa assertion?
```

### Cách AI hỗ trợ & Khắc phục
AI kiểm tra `webapp/js/app.js` dòng 1597: giao diện cố ý viết `${currentTier.icon} HẠNG ${currentTier.name.toUpperCase()}` để hiển thị huy hiệu in hoa trên thẻ thành viên. Đây là hành vi đúng thiết kế UI, không phải lỗi ứng dụng.  
**Cách sửa trong `MembershipAndOrderSeleniumTest.java`:** Sửa assertion thành `badge.toUpperCase().contains("BẠC")` để kiểm tra không phân biệt chữ hoa/thường.

---

## Vụ việc 4: Hỗ trợ trình duyệt chạy Headless trên cả CI Linux (Chrome) và Windows (Edge Fallback)

### Lỗi gốc khi chạy trên máy không cài Chrome
```text
org.openqa.selenium.remote.NoSuchDriverException: Unable to obtain chromedriver / cannot find Chrome binary
```

### Cách AI hỗ trợ & Khắc phục
Thiết kế `WebDriverFactory.java` với `-Dbrowser=auto`:
- Nếu truyền `-Dbrowser=chrome` (như trong GitHub Actions Ubuntu sau bước `browser-actions/setup-chrome@v1`), chạy `ChromeDriver` với `--headless=new --no-sandbox --disable-dev-shm-usage`.
- Nếu `-Dbrowser=auto` trên Windows không tìm thấy `chrome.exe` nhưng có `msedge.exe`, tự động chuyển sang `EdgeDriver` headless để sinh viên chạy local thuận tiện.
