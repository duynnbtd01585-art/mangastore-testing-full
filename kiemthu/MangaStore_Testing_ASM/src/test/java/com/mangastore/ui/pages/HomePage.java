package com.mangastore.ui.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;
import java.util.List;

/**
 * Page Object Model for the Customer Storefront (index.html).
 * Encapsulates Registration, Login, Logout, Search, and Membership Card interactions.
 */
public class HomePage {

    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By headerAuthArea = By.id("headerAuthArea");
    private final By userMenuTrigger = By.id("userMenuTrigger");
    private final By userDropdownMenu = By.id("userDropdownMenu");
    private final By userMenuName = By.cssSelector("#headerAuthArea .user-menu-name");
    private final By btnLoginHeader = By.cssSelector("#headerAuthArea .btn-auth-login");
    private final By btnRegisterHeader = By.cssSelector("#headerAuthArea .btn-auth-register");
    private final By btnLogoutDropdown = By.cssSelector("#userDropdownMenu button[onclick*='App.logout']");

    private final By authModal = By.id("authModal");
    private final By tabLoginBtn = By.id("tabLoginBtn");
    private final By tabRegisterBtn = By.id("tabRegisterBtn");

    private final By loginUsernameInput = By.id("loginUsername");
    private final By loginPasswordInput = By.id("loginPassword");
    private final By loginSubmitBtn = By.cssSelector("#loginForm button[type='submit']");

    private final By regFullNameInput = By.id("regFullName");
    private final By regEmailInput = By.id("regEmail");
    private final By regPhoneInput = By.id("regPhone");
    private final By regUsernameInput = By.id("regUsername");
    private final By regPasswordInput = By.id("regPassword");
    private final By regPasswordConfirmInput = By.id("regPasswordConfirm");
    private final By regAddressInput = By.id("regAddress");
    private final By regSubmitBtn = By.cssSelector("#registerForm button[type='submit']");

    private final By searchInput = By.id("searchInput");
    private final By resultCountText = By.id("resultCountText");
    private final By bookCards = By.cssSelector("#productGrid .book-card");
    private final By bookCardTitles = By.cssSelector("#productGrid .book-card .book-title");
    private final By emptySearchHeading = By.cssSelector("#productGrid h3");
    private final By toastMessages = By.cssSelector("#toastContainer .toast");

    private final By membershipNavLink = By.cssSelector(".nav-link[onclick*='openMembershipModal']");
    private final By membershipModal = By.id("membershipModal");
    private final By membershipCardBadge = By.cssSelector("#membershipModalContent .member-card-badge");
    private final By membershipCardPoints = By.cssSelector("#membershipModalContent .member-card-points-value");

    public HomePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    public HomePage open(String baseUrl) {
        driver.get(baseUrl + "/index.html");
        wait.until(d -> !d.findElements(bookCards).isEmpty());
        wait.until(d -> !d.findElement(headerAuthArea).getAttribute("innerHTML").trim().isEmpty());
        return this;
    }

    public HomePage logoutIfLoggedIn() {
        List<WebElement> triggers = driver.findElements(userMenuTrigger);
        if (!triggers.isEmpty()) {
            triggers.get(0).click();
            wait.until(ExpectedConditions.visibilityOfElementLocated(userDropdownMenu));
            driver.findElement(btnLogoutDropdown).click();
            wait.until(ExpectedConditions.visibilityOfElementLocated(btnLoginHeader));
            // Clear logout toast so subsequent auth assertions only read the action's own toast
            ((JavascriptExecutor) driver).executeScript(
                    "var c = document.getElementById('toastContainer'); if (c) c.innerHTML = '';");
        }
        return this;
    }

    public HomePage openLoginModal() {
        logoutIfLoggedIn();
        wait.until(ExpectedConditions.elementToBeClickable(btnLoginHeader)).click();
        wait.until(ExpectedConditions.attributeContains(authModal, "class", "active"));
        driver.findElement(tabLoginBtn).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(loginUsernameInput));
        return this;
    }

    public HomePage openRegisterModal() {
        logoutIfLoggedIn();
        wait.until(ExpectedConditions.elementToBeClickable(btnRegisterHeader)).click();
        wait.until(ExpectedConditions.attributeContains(authModal, "class", "active"));
        driver.findElement(tabRegisterBtn).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(regFullNameInput));
        return this;
    }

    public void submitLogin(String usernameOrEmail, String password) {
        WebElement userEl = wait.until(ExpectedConditions.visibilityOfElementLocated(loginUsernameInput));
        userEl.clear();
        userEl.sendKeys(usernameOrEmail);

        WebElement passEl = driver.findElement(loginPasswordInput);
        passEl.clear();
        passEl.sendKeys(password);

        driver.findElement(loginSubmitBtn).click();
    }

    public void registerAccount(String fullName, String email, String phone,
                                String username, String password, String confirmPassword, String address) {
        fill(regFullNameInput, fullName);
        fill(regEmailInput, email);
        fill(regPhoneInput, phone);
        fill(regUsernameInput, username);
        fill(regPasswordInput, password);
        fill(regPasswordConfirmInput, confirmPassword);
        fill(regAddressInput, address);

        WebElement btn = driver.findElement(regSubmitBtn);
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", btn);
        btn.click();
    }

    public boolean isUserLoggedIn() {
        return !driver.findElements(userMenuTrigger).isEmpty();
    }

    public boolean isAuthModalOpen() {
        String cls = driver.findElement(authModal).getAttribute("class");
        return cls != null && cls.contains("active");
    }

    public String getLoggedInDisplayName() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(userMenuName)).getText().trim();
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

    public void searchBook(String keyword) {
        WebElement input = wait.until(ExpectedConditions.visibilityOfElementLocated(searchInput));
        input.clear();
        input.sendKeys(keyword);
        // App.handleSearch filters immediately on oninput event
        wait.until(d -> !d.findElements(bookCards).isEmpty() || !d.findElements(emptySearchHeading).isEmpty());
    }

    public String getResultCountText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(resultCountText)).getText().trim();
    }

    public String getEmptySearchMessage() {
        List<WebElement> headings = driver.findElements(emptySearchHeading);
        return headings.isEmpty() ? "" : headings.get(0).getText().trim();
    }

    public List<String> getVisibleBookTitles() {
        return driver.findElements(bookCardTitles).stream()
                .map(WebElement::getText)
                .map(String::trim)
                .toList();
    }

    public void openMembershipModal() {
        WebElement navBtn = wait.until(ExpectedConditions.elementToBeClickable(membershipNavLink));
        navBtn.click();
        wait.until(ExpectedConditions.attributeContains(membershipModal, "class", "active"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(membershipCardBadge));
    }

    public String getMembershipTierBadgeText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(membershipCardBadge)).getText().trim();
    }

    public String getMembershipPointsText() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(membershipCardPoints)).getText().trim();
    }

    private void fill(By locator, String value) {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
        el.clear();
        el.sendKeys(value);
    }
}
