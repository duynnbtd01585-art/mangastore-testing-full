package com.mangastore.controller;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.model.Order;
import com.mangastore.model.OrderItem;
import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;

import java.util.List;

/**
 * Controller xử lý Đặt hàng, Cập nhật Flash Sale, Duyệt đơn và Từ chối duyệt đơn.
 */
public class OrderController {
    private final InMemoryStore store;
    private final VoucherController voucherController;
    private final MembershipController membershipController;

    public OrderController(InMemoryStore store) {
        this.store = store;
        this.voucherController = new VoucherController(store);
        this.membershipController = new MembershipController(store);
    }

    public int calculateShippingFee(int subtotal, String voucherCode) {
        if (subtotal <= 0) return 0;
        if ("FREESHIP".equalsIgnoreCase(voucherCode)) return 0;
        return subtotal >= 200000 ? 0 : 20000;
    }

    public Order placeOrder(int userId, String recipientName, String phone, String address,
                            String paymentMethod, String voucherCode, List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Giỏ hàng trống, không thể đặt hàng");
        }
        if (recipientName == null || recipientName.isBlank() || phone == null || phone.isBlank() || address == null || address.isBlank()) {
            throw new IllegalArgumentException("Thiếu thông tin người nhận hàng");
        }

        int subtotal = items.stream().mapToInt(i -> i.getDonGia() * i.getSoLuong()).sum();
        int discount = 0;
        String appliedCode = null;
        if (voucherCode != null && !voucherCode.isBlank()) {
            Voucher voucher = voucherController.validateAndApplyVoucher(voucherCode, subtotal, userId);
            discount = voucher.getGiaTriGiam();
            appliedCode = voucher.getMaCode();
        }

        int shipping = calculateShippingFee(subtotal, appliedCode);
        int total = Math.max(0, subtotal - discount + shipping);
        int pointsEarned = membershipController.calculatePointsFromAmount(total);

        // Trừ tồn kho và tăng lượt bán Flash Sale
        for (OrderItem item : items) {
            if (!item.isCombo()) {
                Book book = store.getBooks().stream()
                        .filter(b -> b.getTruyenId() == item.getTruyenId())
                        .findFirst()
                        .orElse(null);
                if (book != null) {
                    if (book.getSoLuongTon() < item.getSoLuong()) {
                        throw new IllegalStateException("Sách '" + book.getTenTruyen() + "' không đủ tồn kho");
                    }
                    book.setSoLuongTon(book.getSoLuongTon() - item.getSoLuong());
                }

                for (FlashSaleItem fs : store.getFlashSaleItems()) {
                    if (fs.getTruyenId() == item.getTruyenId() && fs.isAvailable()) {
                        fs.setDaBan(fs.getDaBan() + item.getSoLuong());
                    }
                }
            }
        }

        if (appliedCode != null) {
            voucherController.consumeVoucher(appliedCode);
        }

        int newOrderId = store.nextOrderId();
        Order order = new Order();
        order.setDonHangId(newOrderId);
        order.setMaDon("DH-202612-" + newOrderId);
        order.setNguoiDungId(userId);
        order.setHoTenNguoiNhan(recipientName.trim());
        order.setSoDienThoai(phone.trim());
        order.setDiaChiGiao(address.trim());
        order.setVoucherCode(appliedCode);
        order.setTienHang(subtotal);
        order.setTienGiam(discount);
        order.setPhiShip(shipping);
        order.setTongTien(total);
        order.setDiemTichLuyNhan(pointsEarned);
        order.setPhuongThucThanhToan(paymentMethod);
        order.setTrangThaiThanhToan("CHUYEN_KHOAN_QR".equals(paymentMethod) ? "DA_THANH_TOAN" : "CHUA_THANH_TOAN");
        order.setTrangThaiDon("CHO_XAC_NHAN");
        order.setSanPham(items);

        store.getOrders().add(0, order);
        membershipController.addRewardPoints(userId, pointsEarned);
        return order;
    }

    public Order approveOrder(int orderId, int staffId, String nextStatus) {
        Order order = store.getOrders().stream()
                .filter(o -> o.getDonHangId() == orderId)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng #" + orderId));

        order.setTrangThaiDon(nextStatus);
        if ("DA_XAC_NHAN".equals(nextStatus)) {
            order.setNhanVienXacNhanId(staffId);
        } else if ("DA_GIAO".equals(nextStatus)) {
            order.setTrangThaiThanhToan("DA_THANH_TOAN");
        }
        return order;
    }

    public Order rejectOrder(int orderId, int staffId, String reason) {
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập lý do từ chối duyệt đơn");
        }
        Order order = store.getOrders().stream()
                .filter(o -> o.getDonHangId() == orderId)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng #" + orderId));

        order.setTrangThaiDon("TU_CHOI");
        order.setNhanVienXacNhanId(staffId);
        order.setGhiChu("[Từ chối duyệt: " + reason.trim() + "]");

        // Hoàn tồn kho & Flash Sale
        for (OrderItem item : order.getSanPham()) {
            if (!item.isCombo()) {
                store.getBooks().stream()
                        .filter(b -> b.getTruyenId() == item.getTruyenId())
                        .findFirst()
                        .ifPresent(b -> b.setSoLuongTon(b.getSoLuongTon() + item.getSoLuong()));
                store.getFlashSaleItems().stream()
                        .filter(fs -> fs.getTruyenId() == item.getTruyenId())
                        .findFirst()
                        .ifPresent(fs -> fs.setDaBan(fs.getDaBan() - item.getSoLuong()));
            }
        }

        // Hoàn lại điểm đã cộng
        if (order.getDiemTichLuyNhan() > 0) {
            membershipController.addRewardPoints(order.getNguoiDungId(), -order.getDiemTichLuyNhan());
        }
        return order;
    }
}
