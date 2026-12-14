package com.mangastore.ui.tests;

import com.mangastore.ui.base.BaseUiTest;
import com.mangastore.ui.pages.AdminBooksPage;
import com.mangastore.ui.pages.HomePage;
import org.testng.Assert;
import org.testng.annotations.Test;

import java.util.List;

/**
 * Selenium UI Regression Tests for Book Search, Membership Card Display, and Admin Order Rejection.
 */
public class MembershipAndOrderSeleniumTest extends BaseUiTest {

    @Test(groups = {"regression"}, description = "TC_UI_REG_01: Tìm kiếm truyện trên trang chủ hiển thị đúng kết quả khớp từ khóa")
    public void testSearchBooksOnStorefront() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.searchBook("Conan");

        List<String> titles = home.getVisibleBookTitles();
        Assert.assertFalse(titles.isEmpty(), "Kết quả tìm kiếm 'Conan' không được rỗng");
        Assert.assertTrue(titles.stream().anyMatch(t -> t.contains("Conan")),
                "Danh sách tìm kiếm phải chứa truyện Conan: " + titles);
    }

    @Test(groups = {"regression"}, description = "TC_UI_REG_02: Hiển thị Thẻ thành viên & Điểm tích lũy của khách hàng mặc định (Hạng Bạc - 85 điểm)")
    public void testMembershipCardModalDisplaysTierAndPoints() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.openMembershipModal();

        String badge = home.getMembershipTierBadgeText();
        String points = home.getMembershipPointsText();

        Assert.assertTrue(badge.toUpperCase().contains("BẠC"),
                "Khách hàng #4 (85 điểm) phải có hạng Bạc, thực tế: " + badge);
        Assert.assertTrue(points.contains("85"), "Điểm tích lũy hiển thị phải là 85 điểm, thực tế: " + points);
    }

    @Test(groups = {"regression"}, description = "TC_UI_REG_03: Nhân viên Admin từ chối duyệt đơn hàng và nhập lý do thành công")
    public void testAdminRejectOrderWithReason() {
        AdminBooksPage admin = new AdminBooksPage(getDriver())
                .open(baseUrl)
                .switchToOrdersTab();

        admin.rejectFirstPendingOrder("Khách hàng yêu cầu hủy đơn qua điện thoại");
        String toast = admin.waitForLatestToastText();

        Assert.assertTrue(toast.toLowerCase().contains("từ chối") || toast.toLowerCase().contains("đã hủy"),
                "Toast phải xác nhận đã từ chối đơn và hoàn tồn kho: " + toast);
    }

    @Test(groups = {"regression"}, description = "TC_UI_REG_04: Tìm kiếm với từ khóa không tồn tại hiển thị trạng thái trống phù hợp")
    public void testSearchBooksNoResultShowsEmptyState() {
        HomePage home = new HomePage(getDriver()).open(baseUrl);
        home.searchBook("KhongTonTaiXYZ999");

        Assert.assertTrue(home.getVisibleBookTitles().isEmpty(), "Không được hiển thị thẻ truyện nào khi không khớp");
        Assert.assertTrue(home.getResultCountText().contains("0 truyện"),
                "Số lượng kết quả phải là 0 truyện, thực tế: " + home.getResultCountText());
        Assert.assertTrue(home.getEmptySearchMessage().contains("Không tìm thấy"),
                "Phải hiển thị thông báo không tìm thấy truyện, thực tế: " + home.getEmptySearchMessage());
    }
}
