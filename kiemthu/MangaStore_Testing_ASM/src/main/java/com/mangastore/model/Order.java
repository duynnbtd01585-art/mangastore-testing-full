package com.mangastore.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Thực thể Đơn Hàng (bảng DON_HANG trong ERD).
 */
public class Order {
    private int donHangId;
    private String maDon;
    private int nguoiDungId;
    private String hoTenNguoiNhan;
    private String soDienThoai;
    private String diaChiGiao;
    private String voucherCode;
    private int tienHang;
    private int tienGiam;
    private int phiShip;
    private int tongTien;
    private int diemTichLuyNhan;
    private String phuongThucThanhToan;
    private String trangThaiThanhToan;
    private String trangThaiDon;
    private String ghiChu;
    private Integer nhanVienXacNhanId;
    private List<OrderItem> sanPham = new ArrayList<>();

    public int getDonHangId() { return donHangId; }
    public void setDonHangId(int donHangId) { this.donHangId = donHangId; }
    public String getMaDon() { return maDon; }
    public void setMaDon(String maDon) { this.maDon = maDon; }
    public int getNguoiDungId() { return nguoiDungId; }
    public void setNguoiDungId(int nguoiDungId) { this.nguoiDungId = nguoiDungId; }
    public String getHoTenNguoiNhan() { return hoTenNguoiNhan; }
    public void setHoTenNguoiNhan(String hoTenNguoiNhan) { this.hoTenNguoiNhan = hoTenNguoiNhan; }
    public String getSoDienThoai() { return soDienThoai; }
    public void setSoDienThoai(String soDienThoai) { this.soDienThoai = soDienThoai; }
    public String getDiaChiGiao() { return diaChiGiao; }
    public void setDiaChiGiao(String diaChiGiao) { this.diaChiGiao = diaChiGiao; }
    public String getVoucherCode() { return voucherCode; }
    public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }
    public int getTienHang() { return tienHang; }
    public void setTienHang(int tienHang) { this.tienHang = tienHang; }
    public int getTienGiam() { return tienGiam; }
    public void setTienGiam(int tienGiam) { this.tienGiam = tienGiam; }
    public int getPhiShip() { return phiShip; }
    public void setPhiShip(int phiShip) { this.phiShip = phiShip; }
    public int getTongTien() { return tongTien; }
    public void setTongTien(int tongTien) { this.tongTien = tongTien; }
    public int getDiemTichLuyNhan() { return diemTichLuyNhan; }
    public void setDiemTichLuyNhan(int diemTichLuyNhan) { this.diemTichLuyNhan = diemTichLuyNhan; }
    public String getPhuongThucThanhToan() { return phuongThucThanhToan; }
    public void setPhuongThucThanhToan(String phuongThucThanhToan) { this.phuongThucThanhToan = phuongThucThanhToan; }
    public String getTrangThaiThanhToan() { return trangThaiThanhToan; }
    public void setTrangThaiThanhToan(String trangThaiThanhToan) { this.trangThaiThanhToan = trangThaiThanhToan; }
    public String getTrangThaiDon() { return trangThaiDon; }
    public void setTrangThaiDon(String trangThaiDon) { this.trangThaiDon = trangThaiDon; }
    public String getGhiChu() { return ghiChu; }
    public void setGhiChu(String ghiChu) { this.ghiChu = ghiChu; }
    public Integer getNhanVienXacNhanId() { return nhanVienXacNhanId; }
    public void setNhanVienXacNhanId(Integer nhanVienXacNhanId) { this.nhanVienXacNhanId = nhanVienXacNhanId; }
    public List<OrderItem> getSanPham() { return sanPham; }
    public void setSanPham(List<OrderItem> sanPham) { this.sanPham = sanPham; }
}
