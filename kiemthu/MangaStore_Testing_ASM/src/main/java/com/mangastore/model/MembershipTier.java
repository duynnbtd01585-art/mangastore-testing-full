package com.mangastore.model;

/**
 * Hạng thành viên theo điểm tích lũy: Đồng (0-49), Bạc (50-149), Vàng (150+).
 */
public enum MembershipTier {
    DONG("Đồng", 0, null, 0, 0),
    BAC("Bạc", 50, "BAC20K", 20000, 100000),
    VANG("Vàng", 150, "VANG50K", 50000, 200000);

    private final String displayName;
    private final int minPoints;
    private final String voucherPrefix;
    private final int voucherDiscount;
    private final int minOrderAmount;

    MembershipTier(String displayName, int minPoints, String voucherPrefix, int voucherDiscount, int minOrderAmount) {
        this.displayName = displayName;
        this.minPoints = minPoints;
        this.voucherPrefix = voucherPrefix;
        this.voucherDiscount = voucherDiscount;
        this.minOrderAmount = minOrderAmount;
    }

    public String getDisplayName() { return displayName; }
    public int getMinPoints() { return minPoints; }
    public String getVoucherPrefix() { return voucherPrefix; }
    public int getVoucherDiscount() { return voucherDiscount; }
    public int getMinOrderAmount() { return minOrderAmount; }

    public static MembershipTier fromPoints(int points) {
        if (points >= VANG.minPoints) return VANG;
        if (points >= BAC.minPoints) return BAC;
        return DONG;
    }
}
