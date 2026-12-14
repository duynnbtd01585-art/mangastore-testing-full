# MINH CHỨNG SỬ DỤNG AI (Y5 & Y6 - GIAI ĐOẠN 4)
**Hạng mục:** Viết GitHub Actions Workflow (CI/CD) + Giải thích  
**Minh chứng yêu cầu:** Prompt + File YAML (`.github/workflows/ci-test.yml`) + Giải thích chi tiết  

---

## 1. Prompt gửi cho AI
```text
Hãy viết file GitHub Actions workflow (.github/workflows/ci-test.yml) cho dự án Java Maven (pom.xml) gồm JUnit 5 và Selenium TestNG đáp ứng các yêu cầu sau:
1. Tự động chạy khi push hoặc pull_request vào nhánh main, master, develop, và hỗ trợ chạy thủ công qua workflow_dispatch với tùy chọn suite (smoke / all).
2. Có job chạy group smoke trước bằng Maven profile -Psmoke.
3. Có job chạy full regression tests.
4. Cài đặt JDK 17 và Google Chrome headless trên ubuntu-latest.
5. Upload báo cáo Surefire (target/surefire-reports/) và ExtentReport (target/reports/) lên GitHub Artifacts kể cả khi test có bước bị fail.
```

---

## 2. File YAML hoàn chỉnh (`.github/workflows/ci-test.yml`)
```yaml
name: MangaStore CI - JUnit 5 & Selenium TestNG

on:
  push:
    branches: [ main, master, develop ]
  pull_request:
    branches: [ main, master, develop ]
  workflow_dispatch:
    inputs:
      suite:
        description: "Test suite to run (smoke or all)"
        required: true
        default: "smoke"
        type: choice
        options:
          - smoke
          - all

jobs:
  smoke-tests:
    name: Smoke Suite (JUnit 5 + Selenium TestNG)
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: "17"
          distribution: "temurin"
          cache: "maven"

      - name: Set up Google Chrome for Headless Selenium
        uses: browser-actions/setup-chrome@v1
        with:
          chrome-version: stable

      - name: Run Smoke Tests (JUnit 5 @Tag smoke + TestNG group smoke)
        run: mvn -B test -Psmoke -Dbrowser=chrome -Dheadless=true

      - name: Upload Smoke Test Reports (Surefire + ExtentReport)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: mangastore-smoke-reports
          path: |
            target/surefire-reports/
            target/reports/
          retention-days: 14

  full-regression-tests:
    name: Full Regression Suite (All Unit + UI Tests)
    needs: smoke-tests
    if: github.event_name == 'push' || github.event.inputs.suite == 'all'
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: "17"
          distribution: "temurin"
          cache: "maven"

      - name: Set up Google Chrome for Headless Selenium
        uses: browser-actions/setup-chrome@v1
        with:
          chrome-version: stable

      - name: Run Full Test Suite (50 Unit + 12 Selenium UI Tests)
        run: mvn -B test -Dbrowser=chrome -Dheadless=true

      - name: Upload Full Test Reports (Surefire + ExtentReport)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: mangastore-full-reports
          path: |
            target/surefire-reports/
            target/reports/
          retention-days: 14
```

---

## 3. Giải thích từng phần trong file YAML
1. **Trigger (`on:`):**
   - `push` và `pull_request` trên các nhánh `main`, `master`, `develop` đảm bảo mọi commit/PR đều được kiểm thử tự động.
   - `workflow_dispatch` cho phép bấm nút chạy thủ công trên giao diện GitHub Actions và chọn chạy riêng `smoke` hoặc `all`.
2. **Job `smoke-tests`:**
   - Cài JDK 17 (`temurin`) kèm `cache: maven` để rút ngắn thời gian tải dependency.
   - `browser-actions/setup-chrome@v1` cài Google Chrome bản `stable` để Selenium Manager tự tải `chromedriver` tương thích.
   - Lệnh `mvn -B test -Psmoke -Dbrowser=chrome -Dheadless=true` kích hoạt profile `smoke` trong `pom.xml`, chỉ chạy các Unit test gắn `@Tag("smoke")` và UI test thuộc `groups="smoke"` (trong `smoke-testng.xml`).
3. **Job `full-regression-tests`:**
   - `needs: smoke-tests`: chỉ chạy full regression khi smoke suite đã pass (Fail-Fast tiết kiệm thời gian CI).
   - `if: github.event_name == 'push' || github.event.inputs.suite == 'all'`: PR chỉ chạy nhanh Smoke để phản hồi sớm; khi push lên nhánh chính hoặc chọn `all` thủ công sẽ chạy toàn bộ 50 Unit + 12 UI tests.
4. **Upload Artifacts (`actions/upload-artifact@v4`):**
   - `if: always()` đảm bảo báo cáo vẫn được tải lên ngay cả khi có test case FAIL (kèm ảnh chụp màn hình lỗi trong `target/reports/screenshots/`).
   - Lưu trữ 14 ngày cả `target/surefire-reports/` (XML/TXT của Maven Surefire) và `target/reports/` (`ExtentReport.html`).

> **Lưu ý khi đẩy lên GitHub:** GitHub Actions chỉ nhận diện file workflow nằm tại `<thư_mục_gốc_repo>/.github/workflows/ci-test.yml`. Vì vậy cần đẩy thư mục `MangaStore_Testing_ASM` làm root của repository GitHub (hoặc copy `.github/workflows/ci-test.yml` ra root repo kèm `working-directory`).
