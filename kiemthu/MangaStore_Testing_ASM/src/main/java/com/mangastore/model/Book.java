package com.mangastore.model;

/**
 * Thực thể Truyện giấy (bảng TRUYEN trong ERD).
 */
public class Book {
    private int truyenId;
    private String tenTruyen;
    private String tacGia;
    private int danhMucId;
    private int giaHienTai;
    private int giaGoc;
    private int soLuongTon;
    private String trangThai;
    private String moTa;

    public Book() {}

    public Book(int truyenId, String tenTruyen, String tacGia, int danhMucId,
                int giaHienTai, int giaGoc, int soLuongTon, String moTa) {
        this.truyenId = truyenId;
        this.tenTruyen = tenTruyen;
        this.tacGia = tacGia;
        this.danhMucId = danhMucId;
        this.giaHienTai = giaHienTai;
        this.giaGoc = giaGoc;
        this.soLuongTon = soLuongTon;
        this.trangThai = soLuongTon > 0 ? "DANG_BAN" : "HET_HANG";
        this.moTa = moTa;
    }

    public int getTruyenId() { return truyenId; }
    public void setTruyenId(int truyenId) { this.truyenId = truyenId; }
    public String getTenTruyen() { return tenTruyen; }
    public void setTenTruyen(String tenTruyen) { this.tenTruyen = tenTruyen; }
    public String getTacGia() { return tacGia; }
    public void setTacGia(String tacGia) { this.tacGia = tacGia; }
    public int getDanhMucId() { return danhMucId; }
    public void setDanhMucId(int danhMucId) { this.danhMucId = danhMucId; }
    public int getGiaHienTai() { return giaHienTai; }
    public void setGiaHienTai(int giaHienTai) { this.giaHienTai = giaHienTai; }
    public int getGiaGoc() { return giaGoc; }
    public void setGiaGoc(int giaGoc) { this.giaGoc = giaGoc; }
    public int getSoLuongTon() { return soLuongTon; }
    public void setSoLuongTon(int soLuongTon) {
        this.soLuongTon = Math.max(0, soLuongTon);
        this.trangThai = this.soLuongTon > 0 ? "DANG_BAN" : "HET_HANG";
    }
    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }
    public String getMoTa() { return moTa; }
    public void setMoTa(String moTa) { this.moTa = moTa; }
}
