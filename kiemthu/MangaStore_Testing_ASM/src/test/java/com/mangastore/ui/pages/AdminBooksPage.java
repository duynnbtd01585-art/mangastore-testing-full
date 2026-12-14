package com.mangastore.ui.pages;

import org.openqa.selenium.Alert;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;
import java.util.List;

/**
 * Page Object Model for Admin Portal (admin.html): Books CRUD & Order Approval/Rejection.
 */
public class AdminBooksPage {

    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By booksSidebarTab = By.cssSelector("li.sidebar-menu-item[onclick*=\"switchTab('books'\"]");
    private final By ordersSidebarTab = By.cssSelector("li.sidebar-menu-item[onclick*=\"switchTab('orders'\"]");
    private final By tabBooksSection = By.id("tab-books");
    private final By tabOrdersSection = By.id("tab-orders");

    private final By btnOpenAddBook = By.cssSelector("button[onclick*='Admin.openAddBookModal()']");
    private final By adminActionModal = By.id("adminActionModal");
    private final By inputBookTitle = By.id("mbTitle");
    private final By inputBookAuthor = By.id("mbAuthor");
    private final By selectBookCategory = By.id("mbCategory");
    private final By inputBookPrice = By.id("mbPrice");
    private final By inputBookStock = By.id("mbStock");
    private final By inputBookDesc = By.id("mbDesc");
    private final By modalSubmitBtn = By.cssSelector("#adminActionModal form button[type='submit']");

    private final By booksTableRows = By.cssSelector("#booksTableBody tr");
    private final By ordersTableRows = By.cssSelector("#adminOrdersTableBody tr");
    private final By firstRejectOrderBtn = By.cssSelector("#adminOrdersTableBody button[onclick*='openRejectOrderModal']");
    private final By rejectReasonInput = By.id("rejectReasonInput");
    private final By toastMessages = By.cssSelector("#toastContainer .toast");

    public AdminBooksPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    public AdminBooksPage open(String baseUrl) {
        driver.get(baseUrl + "/admin.html");
        wait.until(ExpectedConditions.visibilityOfElementLocated(booksSidebarTab));
        return this;
    }

    public AdminBooksPage switchToBooksTab() {
        wait.until(ExpectedConditions.elementToBeClickable(booksSidebarTab)).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(tabBooksSection));
        wait.until(d -> !d.findElements(booksTableRows).isEmpty());
        return this;
    }

    public AdminBooksPage createBook(String title, String author, String categoryValue,
                                     String price, String stock, String description) {
        wait.until(ExpectedConditions.elementToBeClickable(btnOpenAddBook)).click();
        wait.until(ExpectedConditions.attributeContains(adminActionModal, "class", "active"));

        fill(inputBookTitle, title);
        fill(inputBookAuthor, author);
        new Select(driver.findElement(selectBookCategory)).selectByValue(categoryValue);
        fill(inputBookPrice, price);
        fill(inputBookStock, stock);
        fill(inputBookDesc, description);

        WebElement submitBtn = driver.findElement(modalSubmitBtn);
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", submitBtn);
        submitBtn.click();
        wait.until(d -> !d.findElement(adminActionModal).getAttribute("class").contains("active"));
        wait.until(d -> hasBook(title));
        return this;
    }

    public boolean hasBook(String titleSubstring) {
        return driver.findElements(booksTableRows).stream()
                .anyMatch(row -> row.getText().contains(titleSubstring));
    }

    public String getBookRowText(String titleSubstring) {
        return driver.findElements(booksTableRows).stream()
                .filter(row -> row.getText().contains(titleSubstring))
                .map(WebElement::getText)
                .findFirst()
                .orElse("");
    }

    public AdminBooksPage editBookPriceAndStock(String titleSubstring, String newPrice, String newStock) {
        WebElement row = findRowByText(booksTableRows, titleSubstring);
        row.findElement(By.cssSelector("button[onclick*='openEditBookModal']")).click();

        // Admin.openEditBookModal triggers two sequential browser prompt() dialogs
        Alert pricePrompt = wait.until(ExpectedConditions.alertIsPresent());
        pricePrompt.sendKeys(newPrice);
        pricePrompt.accept();

        Alert stockPrompt = wait.until(ExpectedConditions.alertIsPresent());
        stockPrompt.sendKeys(newStock);
        stockPrompt.accept();

        wait.until(d -> getBookRowText(titleSubstring).contains(newStock + " cuốn"));
        return this;
    }

    public AdminBooksPage deleteBook(String titleSubstring) {
        WebElement row = findRowByText(booksTableRows, titleSubstring);
        row.findElement(By.cssSelector("button[onclick*='deleteBook']")).click();

        Alert confirmAlert = wait.until(ExpectedConditions.alertIsPresent());
        confirmAlert.accept();

        wait.until(d -> !hasBook(titleSubstring));
        return this;
    }

    public AdminBooksPage switchToOrdersTab() {
        wait.until(ExpectedConditions.elementToBeClickable(ordersSidebarTab)).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(tabOrdersSection));
        wait.until(d -> !d.findElements(ordersTableRows).isEmpty());
        return this;
    }

    public AdminBooksPage rejectFirstPendingOrder(String reason) {
        List<WebElement> rejectBtns = driver.findElements(firstRejectOrderBtn);
        if (rejectBtns.isEmpty()) {
            throw new IllegalStateException("Không tìm thấy đơn hàng nào có nút Từ Chối / Giao Thất Bại");
        }
        rejectBtns.get(0).click();
        wait.until(ExpectedConditions.attributeContains(adminActionModal, "class", "active"));

        fill(rejectReasonInput, reason);
        WebElement submitBtn = driver.findElement(modalSubmitBtn);
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", submitBtn);
        submitBtn.click();

        wait.until(d -> !d.findElement(adminActionModal).getAttribute("class").contains("active"));
        return this;
    }

    public String waitForLatestToastText() {
        return wait.until(d -> {
            List<WebElement> toasts = d.findElements(toastMessages);
            if (toasts.isEmpty()) {
                return null;
            }
            String text = toasts.get(toasts.size() - 1).getAttribute("textContent");
            if (text == null) {
                return null;
            }
            String trimmed = text.trim();
            return trimmed.isEmpty() ? null : trimmed;
        });
    }

    private WebElement findRowByText(By rowsLocator, String text) {
        return driver.findElements(rowsLocator).stream()
                .filter(r -> r.getText().contains(text))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Không tìm thấy dòng chứa: " + text));
    }

    private void fill(By locator, String value) {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
        el.clear();
        el.sendKeys(value);
    }
}
