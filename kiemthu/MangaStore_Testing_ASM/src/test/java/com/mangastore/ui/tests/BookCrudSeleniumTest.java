package com.mangastore.ui.tests;

import com.mangastore.ui.base.BaseUiTest;
import com.mangastore.ui.pages.AdminBooksPage;
import org.testng.Assert;
import org.testng.annotations.Test;

/**
 * Selenium UI Tests for Admin Book Management CRUD (Create, Read, Update, Delete) on admin.html.
 * Covers Y4 requirement: Automate full CRUD on a selected web page using Page Object Model.
 */
public class BookCrudSeleniumTest extends BaseUiTest {

    @Test(groups = {"smoke", "crud"}, description = "TC_UI_CRUD_01: Thực hiện trọn vẹn Create - Read - Update - Delete đầu truyện trên Admin")
    public void testBookFullCrudFlow() {
        AdminBooksPage admin = new AdminBooksPage(getDriver())
                .open(baseUrl)
                .switchToBooksTab();

        String uniqueTitle = "Spy x Family - Tap Selenium " + (System.currentTimeMillis() % 10000);

        // 1. CREATE + READ
        admin.createBook(uniqueTitle, "Tatsuya Endo", "1", "42000", "60", "Truyện kiểm thử tự động Selenium POM");
        Assert.assertTrue(admin.hasBook(uniqueTitle), "Đầu truyện mới tạo phải hiển thị trong bảng Quản Lý Truyện");

        // 2. UPDATE (cập nhật giá -> 48000, tồn kho -> 88)
        admin.editBookPriceAndStock(uniqueTitle, "48000", "88");
        String updatedRow = admin.getBookRowText(uniqueTitle);
        Assert.assertTrue(updatedRow.contains("48.000"), "Giá bán mới phải được cập nhật: " + updatedRow);
        Assert.assertTrue(updatedRow.contains("88 cuốn"), "Tồn kho mới phải được cập nhật: " + updatedRow);

        // 3. DELETE
        admin.deleteBook(uniqueTitle);
        Assert.assertFalse(admin.hasBook(uniqueTitle), "Đầu truyện sau khi xóa không còn xuất hiện trong bảng");
    }

    @Test(groups = {"crud", "regression"}, description = "TC_UI_CRUD_02: Thêm đầu truyện mới và kiểm tra toast thông báo thành công")
    public void testCreateBookShowsSuccessToast() {
        AdminBooksPage admin = new AdminBooksPage(getDriver())
                .open(baseUrl)
                .switchToBooksTab();

        String title = "Doraemon Tuyen Tap AutoTest " + (System.currentTimeMillis() % 1000);
        admin.createBook(title, "Fujiko F. Fujio", "2", "30000", "120", "Mô tả kiểm thử");

        String toast = admin.waitForLatestToastText();
        Assert.assertTrue(toast.contains(title), "Toast phải xác nhận tên truyện vừa thêm: " + toast);
        Assert.assertTrue(admin.hasBook(title));
    }

    @Test(groups = {"crud", "regression"}, description = "TC_UI_CRUD_03: Cập nhật giá bán, tồn kho và kiểm tra toast xác nhận trên Admin")
    public void testUpdateBookPriceAndStockShowsToast() {
        AdminBooksPage admin = new AdminBooksPage(getDriver())
                .open(baseUrl)
                .switchToBooksTab();

        String title = "Jujutsu Kaisen UpdateTest " + (System.currentTimeMillis() % 1000);
        admin.createBook(title, "Gege Akutami", "1", "38000", "40", "Mô tả cập nhật");
        admin.editBookPriceAndStock(title, "45000", "75");

        String toast = admin.waitForLatestToastText();
        Assert.assertTrue(toast.contains("Đã cập nhật thông tin truyện"),
                "Toast phải xác nhận cập nhật thành công: " + toast);
        String rowText = admin.getBookRowText(title);
        Assert.assertTrue(rowText.contains("45.000"), "Giá mới phải hiển thị trong bảng: " + rowText);
        Assert.assertTrue(rowText.contains("75 cuốn"), "Tồn kho mới phải hiển thị trong bảng: " + rowText);
    }
}
