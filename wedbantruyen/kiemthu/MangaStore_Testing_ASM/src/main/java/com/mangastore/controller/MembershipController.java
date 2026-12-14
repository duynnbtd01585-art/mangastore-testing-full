package com.mangastore.controller;

import com.mangastore.model.MembershipTier;
import com.mangastore.model.User;
import com.mangastore.model.Voucher;
import com.mangastore.repository.InMemoryStore;

/**
 * Controller quản lý Điểm tích lũy, phân hạng (Đồng/Bạc/Vàng) và phát Voucher tự động khi thăng hạng.
 */
public class MembershipController {
    private final InMemoryStore store;

    public static class RewardResult {
        private final int oldPoints;
        private final int newPoints;
        private final MembershipTier oldTier;
        private final MembershipTier newTier;
        private final boolean leveledUp;
        private final Voucher issuedVoucher;

        public RewardResult(int oldPoints, int newPoints, MembershipTier oldTier,
                            MembershipTier newTier, boolean leveledUp, Voucher issuedVoucher) {
            this.oldPoints = oldPoints;
            this.newPoints = newPoints;
            this.oldTier = oldTier;
            this.newTier = newTier;
            this.leveledUp = leveledUp;
            this.issuedVoucher = issuedVoucher;
        }

        public int getOldPoints() { return oldPoints; }
        public int getNewPoints() { return newPoints; }
        public MembershipTier getOldTier() { return oldTier; }
        public MembershipTier getNewTier() { return newTier; }
        public boolean isLeveledUp() { return leveledUp; }
        public Voucher getIssuedVoucher() { return issuedVoucher; }
    }

    public MembershipController(InMemoryStore store) {
        this.store = store;
    }

    public int calculatePointsFromAmount(int totalAmount) {
        if (totalAmount <= 0) return 1;
        return Math.max(1, totalAmount / 10000);
    }

    public MembershipTier getTierByPoints(int points) {
        return MembershipTier.fromPoints(points);
    }

    public RewardResult addRewardPoints(int userId, int deltaPoints) {
        User user = store.getUsers().stream()
                .filter(u -> u.getNguoiDungId() == userId)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng #" + userId));

        int oldPoints = user.getDiemTichLuy();
        MembershipTier oldTier = MembershipTier.fromPoints(oldPoints);
        int newPoints = Math.max(0, oldPoints + deltaPoints);
        user.setDiemTichLuy(newPoints);
        MembershipTier newTier = MembershipTier.fromPoints(newPoints);

        boolean leveledUp = newTier.getMinPoints() > oldTier.getMinPoints();
        Voucher issuedVoucher = null;

        if (leveledUp && newTier.getVoucherPrefix() != null) {
            String code = newTier.getVoucherPrefix() + "-" + user.getTenDangNhap().toUpperCase()
                    + "-" + (1000 + (int) (Math.random() * 9000));
            issuedVoucher = new Voucher(
                    store.nextVoucherId(),
                    code,
                    newTier.getVoucherDiscount(),
                    newTier.getMinOrderAmount(),
                    1,
                    0,
                    user.getNguoiDungId()
            );
            store.getVouchers().add(0, issuedVoucher);
        }

        return new RewardResult(oldPoints, newPoints, oldTier, newTier, leveledUp, issuedVoucher);
    }
}
