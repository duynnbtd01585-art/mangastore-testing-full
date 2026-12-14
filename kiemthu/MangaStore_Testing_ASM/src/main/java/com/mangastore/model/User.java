package com.mangastore.model;

/**
 * Thực thể Người Dùng (bảng NGUOI_DUNG trong ERD, bao gồm cột diem_tich_luy).
 */
public class User {
    private int nguoiDungId;
    private String tenDangNhap;
    private String email;
    private String matKhauHash;
    private String hoTen;
    private String soDienThoai;
    private String diaChi;
    private String vaiTro;
    private String trangThai;
    private boolean daXacThuc;
    private int diemTichLuy;

    public User() {}

    public User(int nguoiDungId, String tenDangNhap, String email, String matKhauHash,
                String hoTen, String soDienThoai, String diaChi, String vaiTro, int diemTichLuy) {
        this.nguoiDungId = nguoiDungId;
        this.tenDangNhap = tenDangNhap;
        this.email = email;
        this.matKhauHash = matKhauHash;
        this.hoTen = hoTen;
        this.soDienThoai = soDienThoai;
        this.diaChi = diaChi;
        this.vaiTro = vaiTro;
        this.trangThai = "HOAT_DONG";
        this.daXacThuc = true;
        this.diemTichLuy = diemTichLuy;
    }

    public int getNguoiDungId() { return nguoiDungId; }
    public void setNguoiDungId(int nguoiDungId) { this.nguoiDungId = nguoiDungId; }
    public String getTenDangNhap() { return tenDangNhap; }
    public void setTenDangNhap(String tenDangNhap) { this.tenDangNhap = tenDangNhap; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMatKhauHash() { return matKhauHash; }
    public void setMatKhauHash(String matKhauHash) { this.matKhauHash = matKhauHash; }
    public String getHoTen() { return hoTen; }
    public void setHoTen(String hoTen) { this.hoTen = hoTen; }
    public String getSoDienThoai() { return soDienThoai; }
    public void setSoDienThoai(String soDienThoai) { this.soDienThoai = soDienThoai; }
    public String getDiaChi() { return diaChi; }
    public void setDiaChi(String diaChi) { this.diaChi = diaChi; }
    public String getVaiTro() { return vaiTro; }
    public void setVaiTro(String vaiTro) { this.vaiTro = vaiTro; }
    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }
    public boolean isDaXacThuc() { return daXacThuc; }
    public void setDaXacThuc(boolean daXacThuc) { this.daXacThuc = daXacThuc; }
    public int getDiemTichLuy() { return diemTichLuy; }
    public void setDiemTichLuy(int diemTichLuy) { this.diemTichLuy = Math.max(0, diemTichLuy); }
}
