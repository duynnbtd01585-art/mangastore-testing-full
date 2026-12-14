package com.mangastore.model;

/**
 * Sản phẩm trong chương trình Flash Sale (FLASH_SALE_SANPHAM).
 */
public class FlashSaleItem {
    private int truyenId;
    private int giaSale;
    private int soLuongGioiHan;
    private int daBan;

    public FlashSaleItem(int truyenId, int giaSale, int soLuongGioiHan, int daBan) {
        this.truyenId = truyenId;
        this.giaSale = giaSale;
        this.soLuongGioiHan = soLuongGioiHan;
        this.daBan = daBan;
    }

    public int getTruyenId() { return truyenId; }
    public int getGiaSale() { return giaSale; }
    public int getSoLuongGioiHan() { return soLuongGioiHan; }
    public int getDaBan() { return daBan; }
    public void setDaBan(int daBan) {
        this.daBan = Math.max(0, Math.min(this.soLuongGioiHan, daBan));
    }

    public boolean isAvailable() {
        return daBan < soLuongGioiHan;
    }
}
