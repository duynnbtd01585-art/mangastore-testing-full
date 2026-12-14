package com.mangastore.controller;

import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;

/**
 * Controller kiểm tra điều kiện và sử dụng mã giảm giá (Voucher).
 */
public class VoucherController {

    private final InMemoryStore store;

    public VoucherController(InMemoryStore store) {
        this.store = store;
    }

    public Voucher validateAndApplyVoucher(String code, int subtotal, Integer currentUserId) {
        if (code == null || code.trim().isEmpty()) {
            throw new IllegalArgumentException("Mã voucher không được để trống");
        }

        Voucher voucher = store.findVoucherByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá '" + code + "' không tồn tại"));

        if (!"HOAT_DONG".equalsIgnoreCase(voucher.getTrangThai())
                || voucher.getDaDung() >= voucher.getSoLuotSuDung()) {
            throw new IllegalStateException("Mã giảm giá đã hết lượt sử dụng hoặc hết hạn");
        }

        if (voucher.getNguoiNhanId() != null) {
            if (currentUserId == null || !voucher.getNguoiNhanId().equals(currentUserId)) {
                throw new IllegalStateException("Voucher này dành riêng cho thành viên khác");
            }
        }

        if (subtotal < voucher.getDonToiThieu()) {
            throw new IllegalStateException("Đơn hàng chưa đạt mức tối thiểu " + voucher.getDonToiThieu() + "đ");
        }

        return voucher;
    }

    public void consumeVoucher(String code) {
        if (code == null || code.trim().isEmpty()) {
            return;
        }
        Voucher voucher = store.findVoucherByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá không tồn tại: " + code));

        int used = voucher.getDaDung() + 1;
        voucher.setDaDung(used);
        if (used >= voucher.getSoLuotSuDung()) {
            voucher.setTrangThai("DA_DUNG_HET");
        }
    }
}
