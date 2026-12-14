package com.mangastore.unit;

import com.mangastore.controller.VoucherController;
import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JUnit 5 Unit Tests for VoucherController (Discount rules, min-order boundary, personal vouchers & single-use).
 * Covers Y2/Y3 test cases: TC_VOUCH_01 .. TC_VOUCH_08.
 */
@DisplayName("Unit Test - VoucherController (Mã giảm giá & điều kiện sử dụng)")
class VoucherControllerUnitTest {

    private InMemoryStore store;
    private VoucherController voucherController;

    @BeforeEach
    void setUp() {
        store = new InMemoryStore();
        voucherController = new VoucherController(store);
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_VOUCH_01: Áp dụng mã công khai MANGA10K hợp lệ tại giá trị biên 80.000đ")
    void applyPublicVoucherAtExactBoundaryShouldSucceed() {
        Voucher voucher = voucherController.validateAndApplyVoucher("manga10k", 80000, 4);

        assertNotNull(voucher);
        assertEquals("MANGA10K", voucher.getMaCode());
        assertEquals(10000, voucher.getGiaTriGiam());
    }

    @Test
    @DisplayName("TC_VOUCH_02: Áp dụng mã MANGA10K khi tổng tiền 79.000đ (< đơn tối thiểu) bị từ chối")
    void applyVoucherBelowMinimumSubtotalShouldThrow() {
        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> voucherController.validateAndApplyVoucher("MANGA10K", 79000, 4)
        );
        assertTrue(ex.getMessage().contains("80000"));
    }

    @Test
    @DisplayName("TC_VOUCH_03: Mã voucher không tồn tại trong hệ thống phải báo lỗi")
    void applyNonExistentVoucherShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> voucherController.validateAndApplyVoucher("KHONGTONTAI", 200000, 4)
        );
    }

    @Test
    @DisplayName("TC_VOUCH_04: Khách hàng khác không thể dùng voucher cá nhân thăng hạng của user #4")
    void applyPersonalVoucherByWrongUserShouldThrow() {
        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> voucherController.validateAndApplyVoucher("BAC20K-AN", 150000, 5)
        );
        assertTrue(ex.getMessage().contains("dành riêng"));
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_VOUCH_05: Khách hàng #4 dùng voucher BAC20K-AN 1 lần thành công và không thể dùng lại lần 2")
    void consumePersonalSingleUseVoucherShouldBlockSecondUse() {
        Voucher firstUse = voucherController.validateAndApplyVoucher("BAC20K-AN", 120000, 4);
        assertEquals(20000, firstUse.getGiaTriGiam());

        voucherController.consumeVoucher("BAC20K-AN");

        IllegalStateException secondAttempt = assertThrows(
                IllegalStateException.class,
                () -> voucherController.validateAndApplyVoucher("BAC20K-AN", 120000, 4)
        );
        assertTrue(secondAttempt.getMessage().contains("hết lượt"));
    }

    @Test
    @DisplayName("TC_VOUCH_06: Voucher hết hạn hoặc không còn hiệu lực sẽ bị từ chối")
    void applyExpiredVoucherShouldThrow() {
        Voucher expired = new Voucher(99, "OLD50K", 50000, 50000, 10, 0, null);
        expired.setTrangThai("HET_HAN");
        store.getVouchers().add(expired);

        assertThrows(
                IllegalStateException.class,
                () -> voucherController.validateAndApplyVoucher("OLD50K", 100000, 4)
        );
    }

    @Test
    @DisplayName("TC_VOUCH_07: Mã rỗng hoặc voucher cá nhân khi chưa đăng nhập (userId = null) phải bị từ chối")
    void validateBlankCodeOrPersonalVoucherWithoutUserShouldThrow() {
        assertThrows(IllegalArgumentException.class,
                () -> voucherController.validateAndApplyVoucher("   ", 200000, 4));
        assertThrows(IllegalStateException.class,
                () -> voucherController.validateAndApplyVoucher("BAC20K-AN", 150000, null));
    }

    @Test
    @DisplayName("TC_VOUCH_08: consumeVoucher giữ HOAT_DONG khi còn lượt, bỏ qua mã rỗng và báo lỗi mã không tồn tại")
    void consumeVoucherMultiUseAndEdgeCasesShouldWork() {
        Voucher publicVoucher = store.findVoucherByCode("MANGA10K").orElseThrow();
        int usedBefore = publicVoucher.getDaDung();

        voucherController.consumeVoucher("MANGA10K");
        assertEquals(usedBefore + 1, publicVoucher.getDaDung());
        assertEquals("HOAT_DONG", publicVoucher.getTrangThai());

        assertDoesNotThrow(() -> voucherController.consumeVoucher("  "));
        assertThrows(IllegalArgumentException.class, () -> voucherController.consumeVoucher("NO_SUCH_CODE"));
    }
}
