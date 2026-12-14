package com.mangastore.controller;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.model.Order;
import com.mangastore.model.OrderItem;
import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;

import java.util.List;
import java.util.Optional;

/**
 * Controller xử lý Đặt hàng, trừ tồn kho/Flash Sale, cộng điểm thành viên, và Duyệt/Từ chối giao hàng.
 */
public class OrderController {

    private static final int DEFAULT_SHIPPING_FEE = 15000;
    private static final int FREE_SHIP_THRESHOLD = 200000;

    private final InMemoryStore store;
    private final VoucherController voucherController;
    private final MembershipController membershipController;

    public OrderController(InMemoryStore store) {
        this.store = store;
        this.voucherController = new VoucherController(store);
        this.membershipController = new MembershipController(store);
    }

    public int calculateShippingFee(int subtotal, String voucherCode) {
        if (subtotal >= FREE_SHIP_THRESHOLD) {
            return 0;
        }
        if (voucherCode != null && "FREESHIP".equalsIgnoreCase(voucherCode.trim())) {
            return 0;
        }
        return DEFAULT_SHIPPING_FEE;
    }

    public Order placeOrder(int userId, String recipientName, String phone, String address,
                            String paymentMethod, String voucherCode, List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Giỏ hàng không được trống");
        }
        if (recipientName == null || recipientName.trim().isEmpty()
                || address == null || address.trim().isEmpty()) {
            throw new IllegalArgumentException("Thông tin người nhận và địa chỉ không được để trống");
        }

        store.findUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách hàng #" + userId));

        int subtotal = 0;
        for (OrderItem item : items) {
            Book book = store.findBookById(item.getTruyenId())
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy truyện #" + item.getTruyenId()));
            if (item.getSoLuong() <= 0 || book.getSoLuongTon() < item.getSoLuong()) {
                throw new IllegalStateException("Truyện '" + book.getTenTruyen() + "' không đủ tồn kho");
            }
            subtotal += item.getDonGia() * item.getSoLuong();
        }

        int discount = 0;
        String appliedCode = null;
        if (voucherCode != null && !voucherCode.trim().isEmpty()) {
            Voucher voucher = voucherController.validateAndApplyVoucher(voucherCode, subtotal, userId);
            discount = "FREESHIP".equalsIgnoreCase(voucher.getMaCode()) ? 0 : voucher.getGiaTriGiam();
            appliedCode = voucher.getMaCode();
            voucherController.consumeVoucher(appliedCode);
        }

        int shipFee = calculateShippingFee(subtotal, appliedCode);
        int finalTotal = Math.max(0, subtotal + shipFee - discount);

        // Trừ tồn kho và cập nhật lượt bán Flash Sale ngay khi đặt
        for (OrderItem item : items) {
            Book book = store.findBookById(item.getTruyenId()).orElseThrow();
            book.setSoLuongTon(book.getSoLuongTon() - item.getSoLuong());

            Optional<FlashSaleItem> fs = store.findFlashSaleByBookId(item.getTruyenId());
            fs.ifPresent(flashSaleItem ->
                    flashSaleItem.setDaBan(flashSaleItem.getDaBan() + item.getSoLuong()));
        }

        int earnedPoints = membershipController.calculatePointsFromAmount(finalTotal);
        membershipController.addRewardPoints(userId, earnedPoints);

        int id = store.generateOrderId();
        Order order = new Order();
        order.setDonHangId(id);
        order.setMaDon("DH" + id);
        order.setNguoiDungId(userId);
        order.setHoTenNguoiNhan(recipientName.trim());
        order.setSoDienThoai(phone == null ? "" : phone.trim());
        order.setDiaChiGiao(address.trim());
        order.setVoucherCode(appliedCode);
        order.setTienHang(subtotal);
        order.setTienGiam(discount);
        order.setPhiShip(shipFee);
        order.setTongTien(finalTotal);
        order.setDiemTichLuyNhan(earnedPoints);
        order.setPhuongThucThanhToan(paymentMethod == null ? "COD" : paymentMethod);
        order.setTrangThaiThanhToan("COD".equalsIgnoreCase(order.getPhuongThucThanhToan()) ? "CHUA_THANH_TOAN" : "DA_THANH_TOAN");
        order.setTrangThaiDon("CHO_XAC_NHAN");
        order.setSanPham(items);

        store.getOrders().add(0, order);
        return order;
    }

    public Order approveOrder(int orderId, int staffId, String nextStatus) {
        Order order = store.findOrderById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng #" + orderId));
        order.setTrangThaiDon(nextStatus);
        order.setNhanVienXacNhanId(staffId);
        return order;
    }

    public Order rejectOrder(int orderId, int staffId, String reason) {
        if (reason == null || reason.trim().isEmpty()) {
            throw new IllegalArgumentException("Bắt buộc phải nhập lý do từ chối duyệt đơn / giao hàng");
        }

        Order order = store.findOrderById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng #" + orderId));

        if ("DA_HUY".equals(order.getTrangThaiDon()) || "HOAN_THANH".equals(order.getTrangThaiDon())) {
            throw new IllegalStateException("Không thể từ chối đơn hàng đã ở trạng thái " + order.getTrangThaiDon());
        }

        // Hoàn tồn kho & lượt Flash Sale
        for (OrderItem item : order.getSanPham()) {
            store.findBookById(item.getTruyenId())
                    .ifPresent(b -> b.setSoLuongTon(b.getSoLuongTon() + item.getSoLuong()));
            store.findFlashSaleByBookId(item.getTruyenId())
                    .ifPresent(fs -> fs.setDaBan(fs.getDaBan() - item.getSoLuong()));
        }

        // Thu hồi điểm tích lũy đã cộng
        if (order.getDiemTichLuyNhan() > 0) {
            membershipController.addRewardPoints(order.getNguoiDungId(), -order.getDiemTichLuyNhan());
        }

        order.setTrangThaiDon("DA_HUY");
        order.setNhanVienXacNhanId(staffId);
        order.setGhiChu(reason.trim());
        return order;
    }
}
