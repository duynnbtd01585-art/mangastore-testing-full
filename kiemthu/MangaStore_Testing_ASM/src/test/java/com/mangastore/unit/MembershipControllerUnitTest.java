package com.mangastore.unit;

import com.mangastore.controller.MembershipController;
import com.mangastore.model.MembershipTier;
import com.mangastore.model.User;
import com.mangastore.repository.InMemoryStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JUnit 5 Unit Tests for MembershipController (Reward points, Bronze/Silver/Gold tier upgrades & auto voucher).
 * Covers Y2/Y3 test cases: TC_MEM_01 .. TC_MEM_09.
 */
@DisplayName("Unit Test - MembershipController (Điểm tích lũy & Thăng hạng thành viên)")
class MembershipControllerUnitTest {

    private InMemoryStore store;
    private MembershipController membershipController;

    @BeforeEach
    void setUp() {
        store = new InMemoryStore();
        membershipController = new MembershipController(store);
    }

    @Test
    @DisplayName("TC_MEM_01: Tính điểm thưởng từ giá trị đơn hàng (10.000đ = 1 điểm, tối thiểu 1 điểm)")
    void calculatePointsFromAmountShouldFollowBusinessRule() {
        assertEquals(1, membershipController.calculatePointsFromAmount(5000));
        assertEquals(8, membershipController.calculatePointsFromAmount(85000));
        assertEquals(15, membershipController.calculatePointsFromAmount(150000));
    }

    @Test
    @DisplayName("TC_MEM_02: Xác định đúng hạng thành viên tại các mốc biên 0, 49, 50, 149, 150")
    void getTierByPointsBoundaryCheck() {
        assertEquals(MembershipTier.DONG, membershipController.getTierByPoints(0));
        assertEquals(MembershipTier.DONG, membershipController.getTierByPoints(49));
        assertEquals(MembershipTier.BAC, membershipController.getTierByPoints(50));
        assertEquals(MembershipTier.BAC, membershipController.getTierByPoints(149));
        assertEquals(MembershipTier.VANG, membershipController.getTierByPoints(150));
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_MEM_03: Cộng điểm giúp user Đồng đạt 50 điểm -> lên hạng Bạc và nhận voucher BAC20K tự động")
    void addPointsCrossingSilverShouldLevelUpAndIssueVoucher() {
        User bronzeUser = new User(10, "bronze10", "new@gmail.com", "123456",
                "Khách Mới", "0999888777", "HN", "KHACH_HANG", 42);
        store.getUsers().add(bronzeUser);

        MembershipController.RewardResult result = membershipController.addRewardPoints(10, 10);

        assertEquals(MembershipTier.DONG, result.getOldTier());
        assertEquals(MembershipTier.BAC, result.getNewTier());
        assertEquals(52, result.getNewPoints());
        assertTrue(result.isLeveledUp());
        assertNotNull(result.getIssuedVoucher());
        assertTrue(result.getIssuedVoucher().getMaCode().startsWith("BAC20K-"));
        assertEquals(20000, result.getIssuedVoucher().getGiaTriGiam());
        assertEquals(Integer.valueOf(10), result.getIssuedVoucher().getNguoiNhanId());
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_MEM_04: Cộng điểm giúp user Bạc (#4, 85đ) đạt >= 150đ -> lên hạng Vàng & nhận voucher VANG50K")
    void addPointsCrossingGoldShouldLevelUpAndIssueGoldVoucher() {
        MembershipController.RewardResult result = membershipController.addRewardPoints(4, 70);

        assertEquals(MembershipTier.BAC, result.getOldTier());
        assertEquals(MembershipTier.VANG, result.getNewTier());
        assertEquals(155, result.getNewPoints());
        assertTrue(result.isLeveledUp());
        assertNotNull(result.getIssuedVoucher());
        assertTrue(result.getIssuedVoucher().getMaCode().startsWith("VANG50K-"));
        assertEquals(50000, result.getIssuedVoucher().getGiaTriGiam());
    }

    @Test
    @DisplayName("TC_MEM_05: Cộng điểm nhưng chưa vượt mốc hạng mới không phát sinh thêm voucher")
    void addPointsWithoutCrossingThresholdShouldNotIssueVoucher() {
        MembershipController.RewardResult result = membershipController.addRewardPoints(4, 5); // 85 -> 90 (vẫn Bạc)

        assertEquals(MembershipTier.BAC, result.getOldTier());
        assertEquals(MembershipTier.BAC, result.getNewTier());
        assertEquals(90, result.getNewPoints());
        assertFalse(result.isLeveledUp());
        assertNull(result.getIssuedVoucher());
    }

    @Test
    @DisplayName("TC_MEM_06: Cộng điểm cho user không tồn tại phải báo lỗi")
    void addPointsToUnknownUserShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> membershipController.addRewardPoints(9999, 20)
        );
    }

    @Test
    @DisplayName("TC_MEM_07: Số tiền <= 0 trả về 0 điểm; đơn nhỏ 1đ..9.999đ nhận tối thiểu 1 điểm")
    void calculatePointsBoundaryValuesShouldWork() {
        assertEquals(0, membershipController.calculatePointsFromAmount(0));
        assertEquals(0, membershipController.calculatePointsFromAmount(-50000));
        assertEquals(1, membershipController.calculatePointsFromAmount(1));
        assertEquals(1, membershipController.calculatePointsFromAmount(10000));
        assertEquals(2, membershipController.calculatePointsFromAmount(20000));
    }

    @Test
    @DisplayName("TC_MEM_08: Khách hàng hạng Đồng nhảy vọt lên hạng Vàng nhận trực tiếp voucher VANG50K")
    void addPointsJumpingFromBronzeToGoldShouldIssueGoldVoucher() {
        User bronzeUser = new User(11, "jump11", "jump11@gmail.com", "123456",
                "Khách Nhảy Bậc", "0999888111", "Đà Nẵng", "KHACH_HANG", 10);
        store.getUsers().add(bronzeUser);

        MembershipController.RewardResult result = membershipController.addRewardPoints(11, 150);

        assertEquals(MembershipTier.DONG, result.getOldTier());
        assertEquals(MembershipTier.VANG, result.getNewTier());
        assertEquals(160, result.getNewPoints());
        assertTrue(result.isLeveledUp());
        assertNotNull(result.getIssuedVoucher());
        assertTrue(result.getIssuedVoucher().getMaCode().startsWith("VANG50K-"));
    }

    @Test
    @DisplayName("TC_MEM_09: Trừ điểm lớn hơn số điểm hiện có không làm điểm tích lũy bị âm (kẹp biên 0)")
    void deductMorePointsThanAvailableShouldClampAtZero() {
        MembershipController.RewardResult result = membershipController.addRewardPoints(4, -500);

        assertEquals(85, result.getOldPoints());
        assertEquals(0, result.getNewPoints());
        assertEquals(MembershipTier.DONG, result.getNewTier());
        assertFalse(result.isLeveledUp());
        assertNull(result.getIssuedVoucher());
    }
}
