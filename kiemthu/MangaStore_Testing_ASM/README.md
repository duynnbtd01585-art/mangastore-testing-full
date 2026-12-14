# MangaStore Testing Assignment - Kiểm Thử Nâng Cao Cùng AI (Java)

**Sinh viên:** Nguyễn Ngọc Bảo Duy  
**Dự án:** Website Bán Truyện Giấy MangaStore (Nhóm 11)  

---

## 1. Cấu trúc dự án & Tài liệu nộp bài (Y1 - Y6)

```text
MangaStore_Testing_ASM/
├── pom.xml                                  # Maven: JUnit 5.11.4, TestNG 7.10.2, Selenium 4.27.0, ExtentReports 5.1.2
├── testng.xml                               # Suite chạy toàn bộ Selenium UI Tests
├── smoke-testng.xml                         # Suite chạy nhóm smoke UI Tests
├── .github/workflows/ci-test.yml            # Y5: CI/CD GitHub Actions (smoke + full regression + upload Artifacts)
├── webapp/                                  # Y1: Ứng dụng web tĩnh MangaStore phục vụ qua MangaStoreApp
├── src/main/java/com/mangastore/
│   ├── model/                               # Book, User, Order, OrderItem, Voucher, FlashSaleItem, MembershipTier
│   ├── repository/InMemoryStore.java        # Kho dữ liệu mô phỏng đồng bộ dữ liệu mẫu
│   ├── controller/                          # AuthController, BookController, MembershipController, OrderController, VoucherController
│   └── server/MangaStoreApp.java            # Embedded HTTP Server (Y1)
├── src/test/java/com/mangastore/
│   ├── unit/                                # Y3: 50 JUnit 5 Unit Tests cho 5 Controllers
│   └── ui/                                  # Y4: 12 Selenium + TestNG + Page Object Model Tests
└── docs/
    ├── 01_Test_Plan.md                      # Y2: Kế hoạch kiểm thử (Test Plan)
    ├── 02_Test_Cases_Detailed.md            # Y2: 62 Test Cases chi tiết + Ma trận truy vết
    ├── 02_Test_Cases_Detailed.csv           # Y2: File CSV (UTF-8 BOM) mở trực tiếp bằng Microsoft Excel
    └── AI_Evidence/                         # Y6: Đầy đủ 5 minh chứng sử dụng AI
        ├── 01_Y2_GenAI_RAG_TestPlan_TestCases.md
        ├── 02_Y4_PageObject_TestScript_AI.md
        ├── 03_Y6_Debug_StackTrace_AI.md
        ├── 04_Y5_GitHub_Actions_AI.md
        └── 05_Y6_CodeReview_Optimization_AI.md
```

---

## 2. Hướng dẫn chạy kiểm thử (Y1, Y3, Y4, Y5)

Yêu cầu môi trường: **JDK 17+** và **Apache Maven 3.8+** (cài sẵn Chrome hoặc Microsoft Edge trên Windows).

- **Chạy ứng dụng Web (Y1):**
  Chạy hàm `main` trong `com.mangastore.server.MangaStoreApp` (mặc định cổng `8080`, mở `http://localhost:8080/index.html` và `http://localhost:8080/admin.html`).
- **Chạy riêng Smoke Suite (JUnit `@Tag("smoke")` + TestNG `groups="smoke"`):**
  ```bash
  mvn -B test -Psmoke -Dbrowser=auto -Dheadless=true
  ```
- **Chạy toàn bộ Test Suite (50 Unit Tests + 12 Selenium UI Tests):**
  ```bash
  mvn -B test -Dbrowser=auto -Dheadless=true
  ```
- **Xem báo cáo sau khi chạy:**
  - JUnit & Surefire: `target/surefire-reports/`
  - Selenium ExtentReport HTML: `target/reports/ExtentReport.html`

---

## 3. Hướng dẫn đẩy lên GitHub để kích hoạt GitHub Actions (Y5)
1. Tạo repository mới trên GitHub và khởi tạo git **tại thư mục `MangaStore_Testing_ASM/`** (để `.github/workflows/ci-test.yml` nằm đúng tại gốc repository):
   ```bash
   cd MangaStore_Testing_ASM
   git init
   git add .
   git commit -m "Complete MangaStore Testing Assignment (Y1-Y6)"
   git branch -M main
   git remote add origin <URL_REPO_CUA_BAN>
   git push -u origin main
   ```
2. Vào tab **Actions** trên GitHub để xem workflow `MangaStore CI - JUnit 5 & Selenium TestNG` tự động chạy `smoke-tests` và `full-regression-tests`, sau đó tải Artifact `mangastore-smoke-reports` / `mangastore-full-reports`.
