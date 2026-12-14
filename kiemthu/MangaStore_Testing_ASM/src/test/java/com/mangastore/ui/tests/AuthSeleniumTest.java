package com.mangastore.ui.tests;

import com.mangastore.ui.base.BaseUiTest;
import com.mangastore.ui.pages.HomePage;
import org.testng.Assert;
import org.testng.annotations.Test;

/**
 * Selenium UI Tests for User Registration and Login on Storefront (index.html).
 * Covers Y4 requirement: Automate Register & Login using Page Object Model + TestNG.
 */
public class AuthSeleniumTest extends BaseUiTest {

    @Test(groups = {"smoke", "auth"}, description = "TC_UI_AUTH_01: Đăng ký tài khoản mới thành công và tự động đăng nhập")
    public void testUserRegistrationSuccess() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        String uniqueUsername = "qauser" + System.currentTimeMillis();
        String uniqueEmail = uniqueUsername + "@mangastore.vn";

        home.openRegisterModal();
        home.registerAccount(
                "Trần Kiểm Thử",
                uniqueEmail,
                "0911223344",
                uniqueUsername,
                "Pass@12345",
                "Pass@12345",
                "108 Cầu Giấy, Hà Nội"
        );

        String toast = home.waitForLatestToastText();
        Assert.assertTrue(toast.contains("Đăng ký thành công") || home.isUserLoggedIn(),
                "Mong đợi đăng ký thành công nhưng toast là: " + toast);
        Assert.assertTrue(home.isUserLoggedIn(), "Người dùng mới phải được tự động đăng nhập sau khi đăng ký");
        Assert.assertTrue(home.getLoggedInDisplayName().contains("Trần Kiểm Thử"),
                "Tên hiển thị trên header phải khớp với tài khoản vừa đăng ký");
    }

    @Test(groups = {"auth", "regression"}, description = "TC_UI_AUTH_02: Đăng ký thất bại khi mật khẩu xác nhận không khớp")
    public void testUserRegistrationPasswordMismatch() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.openRegisterModal();
        home.registerAccount(
                "Nguyễn Test Lỗi",
                "mismatch@mangastore.vn",
                "0911000999",
                "mismatchuser",
                "Pass@123",
                "WrongPass@999",
                "Hà Nội"
        );

        String toast = home.waitForLatestToastText();
        Assert.assertTrue(toast.contains("không khớp") || home.isAuthModalOpen(),
                "Phải báo lỗi mật khẩu xác nhận không khớp, thực tế: " + toast);
        Assert.assertFalse(home.isUserLoggedIn(), "Không được đăng nhập khi đăng ký thất bại");
    }

    @Test(groups = {"smoke", "auth"}, description = "TC_UI_AUTH_03: Đăng nhập thành công với tài khoản khách hàng khachhang2")
    public void testUserLoginSuccess() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.openLoginModal();
        home.submitLogin("khachhang2", "123456");

        String toast = home.waitForLatestToastText();
        Assert.assertTrue(toast.contains("Đăng nhập thành công"), "Toast sai kỳ vọng: " + toast);
        Assert.assertTrue(home.isUserLoggedIn(), "Header phải hiển thị user đã đăng nhập");
        Assert.assertTrue(home.getLoggedInDisplayName().contains("Bình"),
                "Tài khoản khachhang2 (Trần Thị Bình) phải hiển thị tên đúng");
    }

    @Test(groups = {"auth", "regression"}, description = "TC_UI_AUTH_04: Đăng nhập thất bại khi sai mật khẩu")
    public void testUserLoginInvalidPassword() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.openLoginModal();
        home.submitLogin("khachhang1", "matkhausai999");

        String toast = home.waitForLatestToastText();
        Assert.assertTrue(toast.contains("không chính xác"), "Phải hiển thị thông báo sai mật khẩu: " + toast);
        Assert.assertTrue(home.isAuthModalOpen(), "Modal đăng nhập phải giữ nguyên khi đăng nhập thất bại");
        Assert.assertFalse(home.isUserLoggedIn(), "Không được phép đăng nhập khi sai mật khẩu");
    }

    @Test(groups = {"auth", "regression"}, description = "TC_UI_AUTH_05: Đăng ký thất bại khi trùng tên đăng nhập đã tồn tại")
    public void testUserRegistrationDuplicateUsername() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.openRegisterModal();
        home.registerAccount(
                "Nguyễn Trùng Tên",
                "unique_dup_" + System.currentTimeMillis() + "@mangastore.vn",
                "0911223399",
                "khachhang1",
                "Pass@12345",
                "Pass@12345",
                "Đà Nẵng"
        );

        String toast = home.waitForLatestToastText();
        Assert.assertTrue(toast.toLowerCase().contains("đã có người sử dụng"),
                "Phải báo lỗi tên đăng nhập đã tồn tại, thực tế: " + toast);
        Assert.assertTrue(home.isAuthModalOpen(), "Modal đăng ký phải giữ nguyên khi trùng username");
        Assert.assertFalse(home.isUserLoggedIn(), "Không được tự động đăng nhập khi đăng ký thất bại");
    }
}
