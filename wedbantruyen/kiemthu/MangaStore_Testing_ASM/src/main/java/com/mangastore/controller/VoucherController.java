package com.mangastore.controller;

import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;

/**
 * Controller kiểm tra, áp dụng và tiêu thụ Voucher giảm giá.
 */
public class VoucherController {
    private final InMemoryStore store;

    public VoucherController(InMemoryStore store) {
        this.store = store;
    }

    public Voucher validateAndApplyVoucher(String code, int subtotal, Integer currentUserId) {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập mã giảm giá");
        }
        String normalized = code.trim().toUpperCase();
        Voucher voucher = store.getVouchers().stream()
                .filter(v -> v.getMaCode().equalsIgnoreCase(normalized) && "HOAT_DONG".equals(v.getTrangThai()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Mã voucher không tồn tại hoặc đã hết hạn"));

        if (voucher.getNguoiNhanId() != null
                && (currentUserId == null || !voucher.getNguoiNhanId().equals(currentUserId))) {
            throw new IllegalStateException("Voucher thăng hạng này là quà tặng riêng cho tài khoản khác");
        }

        if (subtotal < voucher.getDonToiThieu()) {
            throw new IllegalArgumentException("Đơn hàng chưa đạt giá trị tối thiểu " + voucher.getDonToiThieu());
        }
        return voucher;
    }

    public void consumeVoucher(String code) {
        if (code == null || code.isBlank()) return;
        store.getVouchers().stream()
                .filter(v -> v.getMaCode().equalsIgnoreCase(code.trim()))
                .findFirst()
                .ifPresent(v -> {
                    v.setDaDung(v.getDaDung() + 1);
                    if (v.getDaDung() >= v.getSoLuotSuDung()) {
                        v.setTrangThai("DA_DUNG_HET");
                    }
                });
    }
}
