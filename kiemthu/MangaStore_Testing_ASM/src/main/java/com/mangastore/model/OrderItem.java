package com.mangastore.model;

/**
 * Chi tiết sản phẩm trong đơn hàng (DON_HANG_CHITIET).
 */
public class OrderItem {
    private int truyenId;
    private String tenTruyen;
    private int donGia;
    private int soLuong;
    private boolean isCombo;

    public OrderItem(int truyenId, String tenTruyen, int donGia, int soLuong, boolean isCombo) {
        this.truyenId = truyenId;
        this.tenTruyen = tenTruyen;
        this.donGia = donGia;
        this.soLuong = soLuong;
        this.isCombo = isCombo;
    }

    public int getTruyenId() { return truyenId; }
    public String getTenTruyen() { return tenTruyen; }
    public int getDonGia() { return donGia; }
    public int getSoLuong() { return soLuong; }
    public boolean isCombo() { return isCombo; }
}
