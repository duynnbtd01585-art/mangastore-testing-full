package com.mangastore.unit;

import com.mangastore.controller.BookController;
import com.mangastore.controller.MembershipController;
import com.mangastore.controller.OrderController;
import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.model.Order;
import com.mangastore.model.OrderItem;
import com.mangastore.model.User;
import com.mangastore.repository.InMemoryStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JUnit 5 Unit Tests for OrderController (Checkout, Stock/FlashSale deduction, Shipping, Order Approve/Reject + Restore).
 * Covers Y2/Y3 test cases: TC_ORD_01 .. TC_ORD_10.
 */
@DisplayName("Unit Test - OrderController (Đặt hàng, Flash Sale, Duyệt & Từ chối đơn)")
class OrderControllerUnitTest {

    private InMemoryStore store;
    private BookController bookController;
    private MembershipController membershipController;
    private OrderController orderController;

    @BeforeEach
    void setUp() {
        store = new InMemoryStore();
        bookController = new BookController(store);
        membershipController = new MembershipController(store);
        orderController = new OrderController(store);
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_ORD_01: Đặt hàng thành công tự trừ tồn kho, tăng lượt Flash Sale và cộng điểm tích lũy ngay")
    void placeOrderShouldDeductStockFlashSaleAndAwardPoints() {
        int initialPoints = store.findUserById(4).orElseThrow().getDiemTichLuy(); // 85
        int initialStockBook1 = bookController.getBookById(1).getSoLuongTon(); // 120
        int initialFlashSold1 = store.findFlashSaleByBookId(1).orElseThrow().getDaBan(); // 32

        // 4 cuốn One Piece (Flash Sale 25.000đ/cuốn -> 100.000đ), áp mã MANGA10K (-10.000đ), ship 15.000đ (<200k)
        Order order = orderController.placeOrder(
                4,
                "Nguyễn Văn An",
                "0901234567",
                "45 Đường Láng, Hà Nội",
                "COD",
                "MANGA10K",
                List.of(new OrderItem(1, "One Piece - Tập 105", 25000, 4, false))
        );

        assertNotNull(order);
        assertEquals("CHO_XAC_NHAN", order.getTrangThaiDon());
        assertEquals(100000, order.getTienHang());
        assertEquals(15000, order.getPhiShip());
        assertEquals(10000, order.getTienGiam());
        assertEquals(105000, order.getTongTien());

        assertEquals(initialStockBook1 - 4, bookController.getBookById(1).getSoLuongTon());
        assertEquals(initialFlashSold1 + 4, store.findFlashSaleByBookId(1).orElseThrow().getDaBan());
        assertEquals(initialPoints + membershipController.calculatePointsFromAmount(105000),
                store.findUserById(4).orElseThrow().getDiemTichLuy());
    }

    @Test
    @DisplayName("TC_ORD_02: Miễn phí vận chuyển khi tạm tính >= 200.000đ hoặc dùng mã FREESHIP")
    void calculateShippingFeeFreeOver200kOrWithFreeshipCode() {
        assertEquals(15000, orderController.calculateShippingFee(199000, null));
        assertEquals(0, orderController.calculateShippingFee(200000, null));
        assertEquals(0, orderController.calculateShippingFee(100000, "FREESHIP"));
    }

    @Test
    @DisplayName("TC_ORD_03: Đặt hàng với giỏ hàng rỗng hoặc vượt tồn kho phải bị từ chối")
    void placeOrderExceedingStockOrEmptyShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> orderController.placeOrder(4, "An", "0901234567", "HN", "COD", null, List.of())
        );

        assertThrows(
                IllegalStateException.class,
                () -> orderController.placeOrder(
                        4, "An", "0901234567", "HN", "COD", null,
                        List.of(new OrderItem(2, "Conan 100", 30000, 999, false))
                )
        );
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_ORD_04: Duyệt đơn chuyển trạng thái sang DANG_GIAO -> HOAN_THANH")
    void approveOrderShouldAdvanceStatus() {
        Order order = orderController.placeOrder(
                4, "Nguyễn Văn An", "0901234567", "HN", "BANK", null,
                List.of(new OrderItem(2, "Conan 100", 30000, 2, false))
        );

        Order shipping = orderController.approveOrder(order.getDonHangId(), 3, "DANG_GIAO");
        assertEquals("DANG_GIAO", shipping.getTrangThaiDon());

        Order done = orderController.approveOrder(order.getDonHangId(), 3, "HOAN_THANH");
        assertEquals("HOAN_THANH", done.getTrangThaiDon());
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_ORD_05: Từ chối duyệt giao hàng bắt buộc nhập lý do và hoàn tồn kho + hoàn lượt Flash Sale + thu hồi điểm")
    void rejectOrderWithReasonShouldRestoreInventoryAndFlashSale() {
        int pointsBefore = store.findUserById(4).orElseThrow().getDiemTichLuy();
        Book bookBefore = bookController.getBookById(1);
        int stockBefore = bookBefore.getSoLuongTon();
        FlashSaleItem fsBefore = store.findFlashSaleByBookId(1).orElseThrow();
        int fsSoldBefore = fsBefore.getDaBan();

        Order order = orderController.placeOrder(
                4, "Nguyễn Văn An", "0901234567", "HN", "COD", null,
                List.of(new OrderItem(1, "One Piece 105", 25000, 3, false))
        );
        assertEquals(stockBefore - 3, bookController.getBookById(1).getSoLuongTon());
        assertEquals(fsSoldBefore + 3, store.findFlashSaleByBookId(1).orElseThrow().getDaBan());
        assertTrue(store.findUserById(4).orElseThrow().getDiemTichLuy() > pointsBefore);

        Order rejected = orderController.rejectOrder(order.getDonHangId(), 3, "Khách hàng không nghe máy xác nhận");

        assertEquals("DA_HUY", rejected.getTrangThaiDon());
        assertEquals("Khách hàng không nghe máy xác nhận", rejected.getGhiChu());
        assertEquals(Integer.valueOf(3), rejected.getNhanVienXacNhanId());
        assertEquals(stockBefore, bookController.getBookById(1).getSoLuongTon());
        assertEquals(fsSoldBefore, store.findFlashSaleByBookId(1).orElseThrow().getDaBan());
        assertEquals(pointsBefore, store.findUserById(4).orElseThrow().getDiemTichLuy());
    }

    @Test
    @DisplayName("TC_ORD_06: Từ chối duyệt giao hàng với lý do trống phải báo lỗi")
    void rejectOrderWithoutReasonShouldThrow() {
        Order order = orderController.placeOrder(
                4, "An", "0901234567", "HN", "COD", null,
                List.of(new OrderItem(2, "Conan 100", 30000, 1, false))
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> orderController.rejectOrder(order.getDonHangId(), 3, "   ")
        );
    }

    @Test
    @DisplayName("TC_ORD_07: Không được phép từ chối lại đơn hàng đã ở trạng thái DA_HUY hoặc HOAN_THANH")
    void rejectCompletedOrAlreadyCancelledOrderShouldThrow() {
        Order order = orderController.placeOrder(
                4, "An", "0901234567", "HN", "COD", null,
                List.of(new OrderItem(2, "Conan 100", 30000, 1, false))
        );
        orderController.approveOrder(order.getDonHangId(), 3, "HOAN_THANH");

        assertThrows(
                IllegalStateException.class,
                () -> orderController.rejectOrder(order.getDonHangId(), 3, "Lý do không hợp lệ")
        );
    }

    @Test
    @DisplayName("TC_ORD_08: Đặt hàng thiếu thông tin nhận, user/truyện không tồn tại hoặc số lượng <= 0 phải báo lỗi")
    void placeOrderInvalidInputShouldThrow() {
        List<OrderItem> validItems = List.of(new OrderItem(2, "Conan 100", 30000, 1, false));

        assertThrows(IllegalArgumentException.class,
                () -> orderController.placeOrder(4, "  ", "0901", "HN", "COD", null, validItems));
        assertThrows(IllegalArgumentException.class,
                () -> orderController.placeOrder(4, "An", "0901", "", "COD", null, validItems));
        assertThrows(IllegalArgumentException.class,
                () -> orderController.placeOrder(9999, "An", "0901", "HN", "COD", null, validItems));
        assertThrows(IllegalArgumentException.class,
                () -> orderController.placeOrder(4, "An", "0901", "HN", "COD", null,
                        List.of(new OrderItem(9999, "Không tồn tại", 30000, 1, false))));
        assertThrows(IllegalStateException.class,
                () -> orderController.placeOrder(4, "An", "0901", "HN", "COD", null,
                        List.of(new OrderItem(2, "Conan 100", 30000, 0, false))));
    }

    @Test
    @DisplayName("TC_ORD_09: Thanh toán VIETQR đánh dấu DA_THANH_TOAN và áp mã FREESHIP miễn phí ship (discount = 0)")
    void placeOrderVietQrWithFreeshipShouldMarkPaidAndZeroShip() {
        Order order = orderController.placeOrder(
                4, "Nguyễn Văn An", "0901234567", "HN", "VIETQR", "FREESHIP",
                List.of(new OrderItem(2, "Conan 100", 30000, 4, false))
        );

        assertEquals("DA_THANH_TOAN", order.getTrangThaiThanhToan());
        assertEquals("FREESHIP", order.getVoucherCode());
        assertEquals(120000, order.getTienHang());
        assertEquals(0, order.getPhiShip());
        assertEquals(0, order.getTienGiam());
        assertEquals(120000, order.getTongTien());
    }

    @Test
    @DisplayName("TC_ORD_10: Đặt hàng vượt mốc điểm giúp khách Đồng tự động lên hạng Bạc và approveOrder ID sai phải báo lỗi")
    void placeOrderLevelUpAndApproveUnknownOrderShouldWork() {
        User bronze = new User(20, "bronze20", "b20@gmail.com", "123456",
                "Khách Hàng Bạc", "0912345678", "HN", "KHACH_HANG", 45);
        store.getUsers().add(bronze);

        int voucherCountBefore = store.getVouchers().size();
        Order order = orderController.placeOrder(
                20, "Khách Hàng Bạc", "0912345678", "HN", "COD", null,
                List.of(new OrderItem(2, "Conan 100", 30000, 2, false)) // 60k + 15k ship = 75k -> +7 điểm -> 52 điểm
        );

        assertEquals(52, store.findUserById(20).orElseThrow().getDiemTichLuy());
        assertEquals(voucherCountBefore + 1, store.getVouchers().size());

        assertThrows(IllegalArgumentException.class,
                () -> orderController.approveOrder(99999, 3, "DANG_GIAO"));
        assertNotNull(order);
    }
}
