package com.mangastore.unit;

import com.mangastore.controller.AuthController;
import com.mangastore.model.User;
import com.mangastore.repository.InMemoryStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JUnit 5 Unit Tests for AuthController (Login, Register & FindById).
 * Covers Y2/Y3 test cases: TC_AUTH_01 .. TC_AUTH_12.
 */
@DisplayName("Unit Test - AuthController (Đăng nhập & Đăng ký)")
class AuthControllerUnitTest {

    private InMemoryStore store;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        store = new InMemoryStore();
        authController = new AuthController(store);
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_AUTH_01: Đăng nhập hợp lệ bằng username khách hàng")
    void loginWithValidUsernameShouldSucceed() {
        User user = authController.login("khachhang1", "123456");

        assertNotNull(user);
        assertEquals(4, user.getNguoiDungId());
        assertEquals("KHACH_HANG", user.getVaiTro());
        assertEquals(85, user.getDiemTichLuy());
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_AUTH_02: Đăng nhập hợp lệ bằng email")
    void loginWithValidEmailShouldSucceed() {
        User user = authController.login("an@gmail.com", "123456");

        assertNotNull(user);
        assertEquals("khachhang1", user.getTenDangNhap());
    }

    @Test
    @DisplayName("TC_AUTH_03: Đăng nhập sai mật khẩu phải ném IllegalArgumentException")
    void loginWithWrongPasswordShouldThrow() {
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authController.login("khachhang1", "wrongpass")
        );
        assertTrue(ex.getMessage().contains("không đúng"));
    }

    @Test
    @DisplayName("TC_AUTH_04: Đăng nhập với username rỗng phải báo lỗi")
    void loginWithBlankUsernameShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> authController.login("   ", "123456")
        );
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_AUTH_05: Đăng ký tài khoản mới hợp lệ nhận hạng Đồng (0 điểm)")
    void registerValidCustomerShouldSucceedWithZeroPoints() {
        User created = authController.register(
                "Lê Minh Tâm",
                "tam.le@gmail.com",
                "0912345678",
                "tamle99",
                "secret123",
                "12 Lý Thường Kiệt, Hà Nội"
        );

        assertNotNull(created);
        assertTrue(created.getNguoiDungId() > 5);
        assertEquals("KHACH_HANG", created.getVaiTro());
        assertEquals(0, created.getDiemTichLuy());
        assertEquals("tamle99", authController.login("tamle99", "secret123").getTenDangNhap());
    }

    @Test
    @DisplayName("TC_AUTH_06: Đăng ký trùng tên đăng nhập phải bị từ chối")
    void registerDuplicateUsernameShouldThrow() {
        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> authController.register("Người Dùng Mới", "unique@gmail.com", "0901112233", "khachhang1", "123456", "HN")
        );
        assertTrue(ex.getMessage().contains("Tên đăng nhập"));
    }

    @Test
    @DisplayName("TC_AUTH_07: Đăng ký trùng email phải bị từ chối")
    void registerDuplicateEmailShouldThrow() {
        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> authController.register("Người Dùng Mới", "an@gmail.com", "0901112233", "newuser99", "123456", "HN")
        );
        assertTrue(ex.getMessage().contains("Email"));
    }

    @Test
    @DisplayName("TC_AUTH_08: Đăng ký mật khẩu ngắn hơn 6 ký tự phải bị từ chối")
    void registerShortPasswordShouldThrow() {
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authController.register("Nguyễn Văn C", "c@gmail.com", "0901112233", "userc", "12345", "Đà Nẵng")
        );
        assertTrue(ex.getMessage().contains("6 ký tự"));
    }

    @Test
    @DisplayName("TC_AUTH_09: Đăng nhập tài khoản đang bị khóa (KHOA) phải ném IllegalStateException")
    void loginLockedAccountShouldThrow() {
        User locked = store.findUserById(4).orElseThrow();
        locked.setTrangThai("KHOA");

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> authController.login("khachhang1", "123456")
        );
        assertTrue(ex.getMessage().contains("bị khóa"));
    }

    @Test
    @DisplayName("TC_AUTH_10: Đăng nhập thiếu mật khẩu hoặc tài khoản không tồn tại phải báo lỗi")
    void loginMissingPasswordOrUnknownUserShouldThrow() {
        IllegalArgumentException emptyPass = assertThrows(
                IllegalArgumentException.class,
                () -> authController.login("khachhang1", "")
        );
        assertTrue(emptyPass.getMessage().contains("Mật khẩu"));

        IllegalArgumentException unknownUser = assertThrows(
                IllegalArgumentException.class,
                () -> authController.login("khongtontai_xyz", "123456")
        );
        assertTrue(unknownUser.getMessage().contains("không đúng"));
    }

    @Test
    @DisplayName("TC_AUTH_11: Kiểm tra biên đăng ký (họ tên rỗng, email thiếu @, username < 3 ký tự vs đủ 3 ký tự)")
    void registerValidationAndBoundariesShouldEnforceRules() {
        assertThrows(IllegalArgumentException.class,
                () -> authController.register("   ", "valid@gmail.com", "0901", "abc", "123456", "HN"));
        assertThrows(IllegalArgumentException.class,
                () -> authController.register("Nguyễn D", "invalid-email", "0901", "abcd", "123456", "HN"));
        assertThrows(IllegalArgumentException.class,
                () -> authController.register("Nguyễn D", "d@gmail.com", "0901", "ab", "123456", "HN"));

        User boundaryUser = authController.register("Nguyễn Biên", "bien@gmail.com", null, "abc", "123456", null);
        assertEquals("abc", boundaryUser.getTenDangNhap());
        assertEquals("", boundaryUser.getSoDienThoai());
        assertEquals("", boundaryUser.getDiaChi());
    }

    @Test
    @DisplayName("TC_AUTH_12: findById trả về đúng user tồn tại và ném lỗi khi ID không tồn tại")
    void findByIdShouldReturnUserOrThrowWhenNotFound() {
        User found = authController.findById(4);
        assertEquals("khachhang1", found.getTenDangNhap());

        assertThrows(IllegalArgumentException.class, () -> authController.findById(9999));
    }
}
