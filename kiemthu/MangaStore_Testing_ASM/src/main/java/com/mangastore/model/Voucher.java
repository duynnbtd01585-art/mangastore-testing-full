package com.mangastore.model;

/**
 * Thực thể Voucher / Mã giảm giá (bảng VOUCHER trong ERD).
 */
public class Voucher {
    private int voucherId;
    private String maCode;
    private int giaTriGiam;
    private int donToiThieu;
    private int soLuotSuDung;
    private int daDung;
    private String trangThai;
    private Integer nguoiNhanId;

    public Voucher() {}

    public Voucher(int voucherId, String maCode, int giaTriGiam, int donToiThieu,
                   int soLuotSuDung, int daDung, Integer nguoiNhanId) {
        this.voucherId = voucherId;
        this.maCode = maCode;
        this.giaTriGiam = giaTriGiam;
        this.donToiThieu = donToiThieu;
        this.soLuotSuDung = soLuotSuDung;
        this.daDung = daDung;
        this.trangThai = daDung >= soLuotSuDung ? "DA_DUNG_HET" : "HOAT_DONG";
        this.nguoiNhanId = nguoiNhanId;
    }

    public int getVoucherId() { return voucherId; }
    public void setVoucherId(int voucherId) { this.voucherId = voucherId; }
    public String getMaCode() { return maCode; }
    public void setMaCode(String maCode) { this.maCode = maCode; }
    public int getGiaTriGiam() { return giaTriGiam; }
    public void setGiaTriGiam(int giaTriGiam) { this.giaTriGiam = giaTriGiam; }
    public int getDonToiThieu() { return donToiThieu; }
    public void setDonToiThieu(int donToiThieu) { this.donToiThieu = donToiThieu; }
    public int getSoLuotSuDung() { return soLuotSuDung; }
    public void setSoLuotSuDung(int soLuotSuDung) { this.soLuotSuDung = soLuotSuDung; }
    public int getDaDung() { return daDung; }
    public void setDaDung(int daDung) { this.daDung = daDung; }
    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }
    public Integer getNguoiNhanId() { return nguoiNhanId; }
    public void setNguoiNhanId(Integer nguoiNhanId) { this.nguoiNhanId = nguoiNhanId; }
}
