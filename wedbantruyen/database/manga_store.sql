-- ============================================================================
-- HỆ THỐNG CƠ SỞ DỮ LIỆU WEBSITE BÁN TRUYỆN GIẤY (MANGA STORE - NHÓM 11)
-- Hệ quản trị: Microsoft SQL Server (T-SQL)
-- Chạy toàn bộ script này trong SQL Server Management Studio (SSMS) hoặc sqlcmd
-- ============================================================================

IF DB_ID(N'MangaStoreDB') IS NULL
BEGIN
    CREATE DATABASE MangaStoreDB;
END
GO

USE MangaStoreDB;
GO

-- Xóa bảng cũ theo thứ tự khóa ngoại (nếu chạy lại từ đầu)
DROP TABLE IF EXISTS DANH_GIA_HIEU_SUAT;
DROP TABLE IF EXISTS BANG_GIA;
DROP TABLE IF EXISTS KE_HOACH_NHAP_KHO_CHITIET;
DROP TABLE IF EXISTS KE_HOACH_NHAP_KHO;
DROP TABLE IF EXISTS DOI_TRA;
DROP TABLE IF EXISTS YEU_CAU_HUY_DON;
DROP TABLE IF EXISTS KHIEU_NAI;
DROP TABLE IF EXISTS TIN_NHAN_HO_TRO;
DROP TABLE IF EXISTS DANH_GIA;
DROP TABLE IF EXISTS LICH_SU_TRANG_THAI_DON;
DROP TABLE IF EXISTS DON_HANG_CHITIET;
DROP TABLE IF EXISTS DON_HANG;
DROP TABLE IF EXISTS VOUCHER;
DROP TABLE IF EXISTS FLASH_SALE_SANPHAM;
DROP TABLE IF EXISTS FLASH_SALE;
DROP TABLE IF EXISTS COMBO_CHITIET;
DROP TABLE IF EXISTS COMBO;
DROP TABLE IF EXISTS TRUYEN;
DROP TABLE IF EXISTS DANH_MUC;
DROP TABLE IF EXISTS NGUOI_DUNG;
GO

-- 1. BẢNG NGƯỜI DÙNG (Đã bổ sung cột diem_tich_luy)
CREATE TABLE NGUOI_DUNG (
    nguoi_dung_id INT IDENTITY(1,1) PRIMARY KEY,
    ten_dang_nhap NVARCHAR(100) NOT NULL UNIQUE,
    email NVARCHAR(150) NOT NULL,
    mat_khau_hash NVARCHAR(255) NOT NULL,
    ho_ten NVARCHAR(150) NOT NULL,
    so_dien_thoai NVARCHAR(20) NULL,
    dia_chi NVARCHAR(500) NULL,
    vai_tro NVARCHAR(30) NOT NULL DEFAULT 'KHACH_HANG',
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'HOAT_DONG',
    da_xac_thuc BIT NOT NULL DEFAULT 1,
    diem_tich_luy INT NOT NULL DEFAULT 0,
    ngay_tao NVARCHAR(30) NOT NULL
);

-- 2. BẢNG DANH MỤC
CREATE TABLE DANH_MUC (
    danh_muc_id INT IDENTITY(1,1) PRIMARY KEY,
    ten_danh_muc NVARCHAR(200) NOT NULL,
    mo_ta NVARCHAR(500) NULL,
    danh_muc_cha_id INT NULL
);

-- 3. BẢNG TRUYỆN
CREATE TABLE TRUYEN (
    truyen_id INT IDENTITY(1,1) PRIMARY KEY,
    ten_truyen NVARCHAR(255) NOT NULL,
    tac_gia NVARCHAR(150) NOT NULL,
    danh_muc_id INT NULL FOREIGN KEY REFERENCES DANH_MUC(danh_muc_id) ON DELETE SET NULL,
    mo_ta NVARCHAR(MAX) NULL,
    anh_bia NVARCHAR(500) NULL,
    gia_hien_tai INT NOT NULL DEFAULT 0,
    gia_goc INT NOT NULL DEFAULT 0,
    so_luong_ton INT NOT NULL DEFAULT 0,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'DANG_BAN',
    so_sao_tb DECIMAL(3,2) NOT NULL DEFAULT 5.0,
    so_danh_gia INT NOT NULL DEFAULT 0,
    nguoi_tao_id INT NULL,
    ngay_tao NVARCHAR(30) NULL
);

-- 4. BẢNG COMBO & CHI TIẾT COMBO
CREATE TABLE COMBO (
    combo_id INT IDENTITY(1,1) PRIMARY KEY,
    ten_combo NVARCHAR(255) NOT NULL,
    mo_ta NVARCHAR(MAX) NULL,
    gia_combo INT NOT NULL DEFAULT 0,
    gia_goc_tong INT NOT NULL DEFAULT 0,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'DANG_BAN',
    nguoi_tao_id INT NULL,
    anh_bia NVARCHAR(500) NULL
);
CREATE TABLE COMBO_CHITIET (
    id INT IDENTITY(1,1) PRIMARY KEY,
    combo_id INT NOT NULL FOREIGN KEY REFERENCES COMBO(combo_id) ON DELETE CASCADE,
    truyen_id INT NOT NULL
);

-- 5. BẢNG FLASH SALE & SẢN PHẨM FLASH SALE
CREATE TABLE FLASH_SALE (
    flash_sale_id INT IDENTITY(1,1) PRIMARY KEY,
    ten_chuong_trinh NVARCHAR(255) NOT NULL,
    ngay_bat_dau NVARCHAR(30) NOT NULL,
    ngay_ket_thuc NVARCHAR(30) NOT NULL,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'DANG_DIEN_RA',
    nguoi_tao_id INT NULL
);
CREATE TABLE FLASH_SALE_SANPHAM (
    id INT IDENTITY(1,1) PRIMARY KEY,
    flash_sale_id INT NOT NULL FOREIGN KEY REFERENCES FLASH_SALE(flash_sale_id) ON DELETE CASCADE,
    truyen_id INT NOT NULL,
    gia_sale INT NOT NULL,
    so_luong_gioi_han INT NOT NULL DEFAULT 0,
    da_ban INT NOT NULL DEFAULT 0
);

-- 6. BẢNG VOUCHER
CREATE TABLE VOUCHER (
    voucher_id INT IDENTITY(1,1) PRIMARY KEY,
    ma_code NVARCHAR(80) NOT NULL UNIQUE,
    loai_giam NVARCHAR(20) NOT NULL DEFAULT 'TIEN',
    gia_tri_giam INT NOT NULL DEFAULT 0,
    don_toi_thieu INT NOT NULL DEFAULT 0,
    so_luot_su_dung INT NOT NULL DEFAULT 1,
    da_dung INT NOT NULL DEFAULT 0,
    ngay_bat_dau NVARCHAR(30) NULL,
    ngay_het_han NVARCHAR(30) NULL,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'HOAT_DONG',
    mo_ta NVARCHAR(500) NULL,
    nguoi_nhan_id INT NULL
);

-- 7. BẢNG ĐƠN HÀNG & CHI TIẾT ĐƠN HÀNG
CREATE TABLE DON_HANG (
    don_hang_id INT IDENTITY(1,1) PRIMARY KEY,
    ma_don NVARCHAR(50) NOT NULL UNIQUE,
    nguoi_dung_id INT NULL FOREIGN KEY REFERENCES NGUOI_DUNG(nguoi_dung_id) ON DELETE SET NULL,
    ho_ten_nguoi_nhan NVARCHAR(150) NOT NULL,
    so_dien_thoai NVARCHAR(20) NOT NULL,
    dia_chi_giao NVARCHAR(500) NOT NULL,
    voucher_code NVARCHAR(80) NULL,
    tien_hang INT NOT NULL DEFAULT 0,
    tien_giam INT NOT NULL DEFAULT 0,
    phi_ship INT NOT NULL DEFAULT 0,
    tong_tien INT NOT NULL DEFAULT 0,
    diem_tich_luy_nhan INT NOT NULL DEFAULT 0,
    phuong_thuc_thanh_toan NVARCHAR(30) NOT NULL,
    trang_thai_thanh_toan NVARCHAR(30) NOT NULL,
    trang_thai_don NVARCHAR(30) NOT NULL,
    ngay_dat NVARCHAR(30) NOT NULL,
    ghi_chu NVARCHAR(MAX) NULL,
    nhan_vien_xac_nhan_id INT NULL
);
CREATE TABLE DON_HANG_CHITIET (
    ct_id INT IDENTITY(1,1) PRIMARY KEY,
    don_hang_id INT NOT NULL FOREIGN KEY REFERENCES DON_HANG(don_hang_id) ON DELETE CASCADE,
    truyen_id INT NULL,
    combo_id INT NULL,
    ten_truyen NVARCHAR(255) NOT NULL,
    don_gia INT NOT NULL,
    so_luong INT NOT NULL,
    is_combo BIT NOT NULL DEFAULT 0
);

-- 8. BẢNG LỊCH SỬ TRẠNG THÁI ĐƠN
CREATE TABLE LICH_SU_TRANG_THAI_DON (
    ls_id INT IDENTITY(1,1) PRIMARY KEY,
    don_hang_id INT NOT NULL FOREIGN KEY REFERENCES DON_HANG(don_hang_id) ON DELETE CASCADE,
    nhan_vien_id INT NULL,
    trang_thai NVARCHAR(30) NOT NULL,
    ghi_chu NVARCHAR(500) NULL,
    thoi_gian NVARCHAR(30) NOT NULL
);

-- 9. BẢNG ĐÁNH GIÁ
CREATE TABLE DANH_GIA (
    danh_gia_id INT IDENTITY(1,1) PRIMARY KEY,
    truyen_id INT NOT NULL,
    nguoi_dung_id INT NOT NULL,
    ten_nguoi_dung NVARCHAR(150) NOT NULL,
    so_sao INT NOT NULL,
    noi_dung NVARCHAR(MAX) NOT NULL,
    trang_thai_duyet NVARCHAR(30) NOT NULL DEFAULT 'CHO_DUYET',
    nguoi_duyet_id INT NULL,
    ngay_tao NVARCHAR(30) NOT NULL
);

-- 10. BẢNG TIN NHẮN HỖ TRỢ
CREATE TABLE TIN_NHAN_HO_TRO (
    tin_nhan_id INT IDENTITY(1,1) PRIMARY KEY,
    khach_hang_id INT NOT NULL,
    nhan_vien_id INT NULL,
    nguoi_gui NVARCHAR(30) NOT NULL,
    noi_dung NVARCHAR(MAX) NOT NULL,
    thoi_gian NVARCHAR(30) NOT NULL
);

-- 11. BẢNG KHIẾU NẠI
CREATE TABLE KHIEU_NAI (
    khieu_nai_id INT IDENTITY(1,1) PRIMARY KEY,
    nguoi_dung_id INT NOT NULL,
    ho_ten NVARCHAR(150) NOT NULL,
    don_hang_id INT NOT NULL,
    noi_dung NVARCHAR(MAX) NOT NULL,
    phan_hoi NVARCHAR(MAX) NULL,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'CHO_XU_LY',
    nhan_vien_xu_ly_id INT NULL,
    ngay_tao NVARCHAR(30) NOT NULL
);

-- 12. BẢNG YÊU CẦU HỦY ĐƠN
CREATE TABLE YEU_CAU_HUY_DON (
    yc_huy_id INT IDENTITY(1,1) PRIMARY KEY,
    don_hang_id INT NOT NULL,
    ly_do NVARCHAR(MAX) NOT NULL,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'CHO_DUYET',
    nguoi_duyet_id INT NULL,
    ngay_tao NVARCHAR(30) NOT NULL
);

-- 13. BẢNG ĐỔI TRẢ
CREATE TABLE DOI_TRA (
    doi_tra_id INT IDENTITY(1,1) PRIMARY KEY,
    don_hang_id INT NOT NULL,
    loai_yeu_cau NVARCHAR(30) NOT NULL,
    ly_do NVARCHAR(MAX) NOT NULL,
    tien_den_bu INT NOT NULL DEFAULT 0,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'CHO_DUYET',
    nguoi_duyet_id INT NULL,
    ngay_tao NVARCHAR(30) NOT NULL
);

-- 14. BẢNG KẾ HOẠCH NHẬP KHO & CHI TIẾT
CREATE TABLE KE_HOACH_NHAP_KHO (
    ke_hoach_id INT IDENTITY(1,1) PRIMARY KEY,
    tieu_de NVARCHAR(255) NOT NULL,
    nguoi_lap_id INT NOT NULL,
    nguoi_lap_ten NVARCHAR(150) NOT NULL,
    nguoi_duyet_id INT NULL,
    ngay_lap NVARCHAR(30) NOT NULL,
    trang_thai NVARCHAR(30) NOT NULL DEFAULT 'CHO_DUYET',
    ghi_chu NVARCHAR(MAX) NULL
);
CREATE TABLE KE_HOACH_NHAP_KHO_CHITIET (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ke_hoach_id INT NOT NULL FOREIGN KEY REFERENCES KE_HOACH_NHAP_KHO(ke_hoach_id) ON DELETE CASCADE,
    truyen_id INT NOT NULL,
    ten_truyen NVARCHAR(255) NOT NULL,
    so_luong_nhap INT NOT NULL,
    gia_nhap_du_kien INT NOT NULL DEFAULT 0
);

-- 15. BẢNG GIÁ
CREATE TABLE BANG_GIA (
    bang_gia_id INT IDENTITY(1,1) PRIMARY KEY,
    truyen_id INT NOT NULL,
    gia_nhap INT NOT NULL,
    gia_ban INT NOT NULL,
    ngay_ap_dung NVARCHAR(30) NOT NULL,
    ngay_ket_thuc NVARCHAR(30) NULL,
    nguoi_cau_hinh NVARCHAR(150) NULL
);

-- 16. BẢNG ĐÁNH GIÁ HIỆU SUẤT NHÂN VIÊN
CREATE TABLE DANH_GIA_HIEU_SUAT (
    dg_hieu_suat_id INT IDENTITY(1,1) PRIMARY KEY,
    nhan_vien_id INT NOT NULL,
    ten_nhan_vien NVARCHAR(150) NOT NULL,
    quan_ly_id INT NOT NULL,
    ky_danh_gia NVARCHAR(100) NOT NULL,
    diem DECIMAL(4,2) NOT NULL,
    nhan_xet NVARCHAR(MAX) NOT NULL
);
GO

-- ============================================================================
-- DỮ LIỆU MẪU (SEED DATA)
-- ============================================================================

SET IDENTITY_INSERT NGUOI_DUNG ON;
INSERT INTO NGUOI_DUNG (nguoi_dung_id, ten_dang_nhap, email, mat_khau_hash, ho_ten, so_dien_thoai, dia_chi, vai_tro, trang_thai, da_xac_thuc, diem_tich_luy, ngay_tao) VALUES (1, N'admin', N'baoduy.admin@mangastore.vn', N'admin123', N'Nguyễn Ngọc Bảo Duy', N'0935465457', N'Đà Nẵng', N'QUAN_LY', N'HOAT_DONG', 1, 0, N'2026-01-01 08:00:00');
INSERT INTO NGUOI_DUNG (nguoi_dung_id, ten_dang_nhap, email, mat_khau_hash, ho_ten, so_dien_thoai, dia_chi, vai_tro, trang_thai, da_xac_thuc, diem_tich_luy, ngay_tao) VALUES (2, N'noidung', N'baoduy.noidung@mangastore.vn', N'123456', N'Nguyễn Ngọc Bảo Duy (NV Nội dung)', N'0912345678', N'Quận Cầu Giấy, Hà Nội', N'NV_NOI_DUNG', N'HOAT_DONG', 1, 0, N'2026-01-10 09:30:00');
INSERT INTO NGUOI_DUNG (nguoi_dung_id, ten_dang_nhap, email, mat_khau_hash, ho_ten, so_dien_thoai, dia_chi, vai_tro, trang_thai, da_xac_thuc, diem_tich_luy, ngay_tao) VALUES (3, N'cskh', N'duy.nguyen@mangastore.vn', N'123456', N'Nguyễn Ngọc Bảo Duy (NV CSKH & Đơn hàng)', N'0923456789', N'Quận Hải Châu, Đà Nẵng', N'NV_CSKH', N'HOAT_DONG', 1, 0, N'2026-01-15 10:00:00');
INSERT INTO NGUOI_DUNG (nguoi_dung_id, ten_dang_nhap, email, mat_khau_hash, ho_ten, so_dien_thoai, dia_chi, vai_tro, trang_thai, da_xac_thuc, diem_tich_luy, ngay_tao) VALUES (4, N'khachhang1', N'an.nguyen@gmail.com', N'123456', N'Nguyễn Văn An', N'0987654321', N'123 Đường Nguyễn Huệ, Quận 1, TP.HCM', N'KHACH_HANG', N'HOAT_DONG', 1, 85, N'2026-02-01 14:20:00');
INSERT INTO NGUOI_DUNG (nguoi_dung_id, ten_dang_nhap, email, mat_khau_hash, ho_ten, so_dien_thoai, dia_chi, vai_tro, trang_thai, da_xac_thuc, diem_tich_luy, ngay_tao) VALUES (5, N'khachhang2', N'binh.tran@gmail.com', N'123456', N'Trần Thị Bình', N'0978112233', N'456 Phố Huế, Quận Hai Bà Trưng, Hà Nội', N'KHACH_HANG', N'HOAT_DONG', 1, 190, N'2026-02-05 16:45:00');
SET IDENTITY_INSERT NGUOI_DUNG OFF;

SET IDENTITY_INSERT DANH_MUC ON;
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (1, N'Shonen - Hành động / Phiêu lưu', N'Truyện tranh phiêu lưu, chiến đấu, tình bạn nhiệt huyết', NULL);
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (2, N'Trinh thám & Ly kỳ (Mystery)', N'Phá án, suy luận, đấu trí kịch tính', NULL);
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (3, N'Hài hước - Gia đình (Comedy)', N'Tiếng cười sảng khoái, tình cảm gia đình ấm áp', NULL);
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (4, N'Học đường - Tình cảm (Slice of Life)', N'Tuổi thanh xuân, đời sống thường nhật', NULL);
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (5, N'Siêu nhiên & Dark Fantasy', N'Thế giới huyền bí, ma thuật, bóng tối', NULL);
INSERT INTO DANH_MUC (danh_muc_id, ten_danh_muc, mo_ta, danh_muc_cha_id) VALUES (6, N'Light Novel & Truyện chữ có tranh', N'Tiểu thuyết minh họa phong cách Nhật Bản', NULL);
SET IDENTITY_INSERT DANH_MUC OFF;

SET IDENTITY_INSERT TRUYEN ON;
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (1, N'One Piece - Tập 105: Giấc Mơ Của Luffy', N'Eiichiro Oda', 1, N'Trận chiến nghẹt thở tại đảo Wano khép lại mở ra một kỷ nguyên mới. Luffy Thức tỉnh trái Zoan thần thoại Nika và chính thức trở thành Tứ Hoàng! Cùng khám phá giấc mơ vĩ đại của cậu bé mũ rơm trong tập truyện đặc biệt này.', N'images/one_piece.jpg', 35000, 45000, 120, N'DANG_BAN', 4.9, 258, 2, N'2026-01-10 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (2, N'Thám Tử Lừng Danh Conan - Tập 103', N'Gosho Aoyama', 2, N'Bí ẩn về thành viên cốt cán RUM của Tổ chức Áo Đen dần lộ diện. Những cuộc chạm trán đầy kịch tính giữa Conan, Amuro Toru và Akai Shuichi tại khách sạn bí ẩn cùng vụ án mạng hóc búa chưa từng có.', N'images/conan.jpg', 30000, 35000, 85, N'DANG_BAN', 4.8, 194, 2, N'2026-01-12 11:20:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (3, N'Thanh Gươm Diệt Quỷ (Kimetsu no Yaiba) - Tập 1: Tàn Khốc', N'Koyoharu Gotouge', 1, N'Thời kỳ Taisho, cậu bé bán than Tanjiro hiền lành phải chứng kiến cả gia đình bị quỷ sát hại dã man, người em gái Nezuko hóa thành quỷ. Khởi đầu hành trình cầm kiếm gia nhập Sát Quỷ Đoàn để tìm thuốc giải cứu em gái.', N'images/kimetsu.jpg', 35000, 45000, 95, N'DANG_BAN', 5, 520, 2, N'2026-01-15 14:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (4, N'Jujutsu Kaisen - Chú Thuật Hồi Chiến - Tập 20', N'Gege Akutami', 5, N'Tử Diệt Hồi Du bước vào giai đoạn đẫm máu. Yuji Itadori và Megumi Fushiguro dốc toàn lực thâm nhập vào các kết giới nhằm giải cứu thầy Gojo Satoru và ngăn chặn âm mưu thâm hiểm của Kenjaku.', N'images/jujutsu_kaisen.jpg', 38000, 45000, 65, N'DANG_BAN', 4.7, 167, 2, N'2026-01-18 16:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (5, N'Spy x Family - Gia Đình Điệp Viên - Tập 1', N'Tatsuya Endo', 3, N'Điệp viên huyền thoại Twilight nhận nhiệm vụ tối mật Chiến dịch Strix. Để thâm nhập vào giới thượng lưu, anh lập một gia đình giả với người vợ sát thủ Yor và cô con gái nuôi Anya có năng lực ngoại cảm đọc suy nghĩ!', N'images/spy_family.jpg', 35000, 40000, 150, N'DANG_BAN', 5, 420, 2, N'2026-01-20 09:15:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (6, N'Doraemon - Chú Mèo Máy Đến Từ Tương Lai - Tập 1', N'Fujiko F. Fujio', 3, N'Bản in màu bìa xanh kinh điển của NXB Kim Đồng. Chú mèo máy thông minh Doraemon chui ra từ ngăn kéo bàn học của cậu bé Nobita hậu đậu cùng chiếc túi thần kỳ chứa hàng ngàn bảo bối của thế kỷ 22 mở ra thế giới tuổi thơ kỳ diệu.', N'images/doraemon_classic.jpg', 30000, 35000, 180, N'DANG_BAN', 5, 520, 2, N'2026-01-22 13:40:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (7, N'Attack on Titan - Đại Chiến Titan - Tập 1', N'Hajime Isayama', 5, N'Trăm năm sống sau ba bức tường kiên cố, nhân loại bàng hoàng khi Titan Khổng Lồ cao 60m phá tan thành Maria. Cậu bé Eren Yeager thề sẽ quét sạch toàn bộ loài Titan khỏi mặt đất để giành lại tự do.', N'images/attack_on_titan.jpg', 38000, 45000, 85, N'DANG_BAN', 4.9, 395, 2, N'2026-01-25 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (8, N'Dragon Ball Super - 7 Viên Ngọc Rồng Siêu Cấp - Tập 1', N'Akira Toriyama & Toyotarou', 1, N'Sau trận đại chiến với Ma Nhân Buu, Thần Hủy Diệt Beerus thức tỉnh khỏi giấc ngủ dài đi tìm Siêu Saiyan Thần. Son Goku và các chiến binh Z tiếp tục vượt qua giới hạn của vũ trụ!', N'images/dragon_ball_super.jpg', 35000, 42000, 110, N'DANG_BAN', 4.8, 290, 2, N'2026-02-01 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (9, N'Blue Lock - Tiền Đạo Số 1 - Tập 15', N'Muneyuki Kaneshiro', 4, N'Dự án đào tạo tiền đạo ích kỷ bậc nhất Nhật Bản. Isagi Yoichi tiếp tục tiến hóa nhãn quan không gian để đối đầu với các tuyển thủ quốc tế trong trận chiến nảy lửa.', N'images/blue_lock.jpg', 36000, 42000, 90, N'DANG_BAN', 4.8, 135, 2, N'2026-02-02 14:10:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (10, N'Chainsaw Man - Người Cưa - Tập 12', N'Tatsuki Fujimoto', 5, N'Phần 2 mở đầu với nữ sinh trung học Asa Mitaka và Quỷ Chiến Tranh Yoru. Những diễn biến điên rồ, bất ngờ và phong cách kể chuyện độc nhất vô nhị của Fujimoto.', N'images/chainsaw_man.jpg', 38000, 45000, 60, N'DANG_BAN', 4.9, 215, 2, N'2026-02-03 15:40:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (11, N'Tokyo Revengers - Tập 28: Trận Chiến Cuối Cùng', N'Ken Wakui', 1, N'Takemichi quay về quá khứ một lần nữa để đối mặt với bản ngã bóng tối của Mikey. Liệu cậu có thể viết lại tương lai và cứu vãn tất cả những người đồng đội thân yêu?', N'images/tokyo_revengers.jpg', 35000, 40000, 8, N'DANG_BAN', 4.6, 98, 2, N'2026-02-05 09:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (12, N'Sword Art Online - Light Novel - Tập 25: Unital Ring IV', N'Reki Kawahara', 6, N'Tất cả các thế giới VRMMO bị sáp nhập vào một thế giới sinh tồn tàn khốc Unital Ring. Kirito, Asuna cùng bạn bè phải bắt đầu lại từ con số 0 để bảo vệ Log House.', N'images/sword_art_online.jpg', 85000, 105000, 40, N'DANG_BAN', 4.9, 180, 2, N'2026-02-06 11:20:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (13, N'Naruto - Cửu Vĩ Hồ Ly - Tập 1', N'Masashi Kishimoto', 1, N'Cậu bé mồ côi mang trong mình phong ấn Cửu Vĩ Hồ Ly bị dân làng Konoha xa lánh. Với ý chí sắt đá không bao giờ bỏ cuộc, Uzumaki Naruto quyết tâm rèn luyện để trở thành Hokage vĩ đại nhất.', N'images/naruto.jpg', 32000, 40000, 140, N'DANG_BAN', 5, 620, 2, N'2026-02-08 08:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (14, N'Death Note - Cuốn Sổ Tử Thần - Tập 1', N'Tsugumi Ohba & Takeshi Obata', 2, N'Thiên tài trung học Yagami Raito tình cờ nhặt được cuốn sổ của Tử thần Ryuk. Bất cứ ai bị viết tên vào cuốn sổ đều sẽ chết. Cuộc đấu trí lịch sử giữa Kira và thám tử huyền thoại L chính thức bùng nổ.', N'images/death_note.jpg', 42000, 50000, 80, N'DANG_BAN', 4.9, 440, 2, N'2026-02-08 09:15:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (15, N'Shin - Cậu Bé Bút Chì - Tuyển Tập Vui Nhộn', N'Yoshito Usui', 3, N'Những mẩu chuyện thường nhật hài hước, dí dỏm và nghịch ngợm của cậu bé 5 tuổi Nohara Shinnosuke cùng gia đình, bạn bè lớp Hoa Hướng Dương và chú cún Bạch Tuyết.', N'images/shin.jpg', 28000, 35000, 130, N'DANG_BAN', 4.8, 310, 2, N'2026-02-08 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (16, N'Học Viện Siêu Anh Hùng (My Hero Academia) - Tập 1', N'Kohei Horikoshi', 1, N'Trong một thế giới mà 80% dân số sở hữu siêu năng lực Kosei, cậu bé Midoriya Izuku sinh ra hoàn toàn vô năng. Nhưng cuộc gặp gỡ định mệnh với Biểu tượng Hòa bình All Might đã trao cho cậu cơ hội trở thành anh hùng.', N'images/my_hero_academia.jpg', 35000, 42000, 95, N'DANG_BAN', 4.8, 275, 2, N'2026-02-08 11:20:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (17, N'Slam Dunk - Cao Thủ Bóng Rổ - Tập 1', N'Takehiko Inoue', 4, N'Bộ truyện thể thao huyền thoại bậc nhất mọi thời đại. Chàng đầu gấu tóc đỏ Sakuragi Hanamichi vì muốn cưa cẩm cô bạn Haruko mà gia nhập đội bóng rổ trường trung học Shohoku.', N'images/slam_dunk.jpg', 40000, 48000, 110, N'DANG_BAN', 5, 540, 2, N'2026-02-08 13:40:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (18, N'Hunter x Hunter - Thợ Săn Tí Hon - Tập 1', N'Yoshihiro Togashi', 1, N'Cậu bé Gon Freecss rời đảo Cá Voi tham gia kỳ thi Thợ Săn khắc nghiệt để tìm kiếm người cha Ging Freecss huyền thoại. Cùng với Killua, Kurapika và Leorio đối đầu với muôn vàn cạm bẫy.', N'images/hunter_x_hunter.jpg', 35000, 42000, 85, N'DANG_BAN', 4.9, 380, 2, N'2026-02-08 14:15:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (19, N'Oshi no Ko - Dưới Ánh Hào Quang - Tập 1', N'Aka Akasaka & Mengo Yokoyari', 5, N'Mặt tối đằng sau ánh đèn sân khấu hào nhoáng của giới giải trí showbiz Nhật Bản. Bác sĩ sản khoa Goro tái sinh thành con trai của nữ thần tượng idol Hoshino Ai và hành trình tìm ra bí mật đen tối.', N'images/oshi_no_ko.jpg', 45000, 55000, 70, N'DANG_BAN', 4.9, 320, 2, N'2026-02-08 15:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (20, N'Bleach - Sứ Mạng Thần Chết - Tập 1', N'Tite Kubo', 1, N'Kurosaki Ichigo nam sinh trung học có khả năng nhìn thấy linh hồn. Định mệnh đưa cậu gặp Shinigami Kuchiki Rukia và tiếp nhận sức mạnh Thần Chết để bảo vệ người thân khỏi những ác linh Hollow.', N'images/bleach.jpg', 35000, 42000, 90, N'DANG_BAN', 4.8, 295, 2, N'2026-02-08 15:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (21, N'Haikyuu!! - Vua Bóng Chuyền - Tập 1', N'Haruichi Furudate', 4, N'Cậu học sinh có vóc dáng nhỏ bé Hinata Shoyo đam mê bóng chuyền mãnh liệt gia nhập đội Karasuno, bất ngờ chung đội với kỳ phùng địch thủ Kageyama Tobio tạo nên cặp đôi đòn nhanh kỳ tài.', N'images/haikyuu.jpg', 36000, 42000, 105, N'DANG_BAN', 4.9, 360, 2, N'2026-02-08 16:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (22, N'Solo Leveling - Tôi Thăng Cấp Một Mình - Tập 1 (Bản Màu)', N'Chugong & DUBU', 5, N'Siêu phẩm Manhwa làm chao đảo thế giới. Thợ săn hạng E yếu nhất loài người Sung Jin-Woo bước vào hầm ngục kép sinh tử và nhận được hệ thống nhiệm vụ bí ẩn, từng bước thăng cấp thành Chúa Tể Bóng Tối vô địch.', N'images/solo_leveling.jpg', 95000, 120000, 60, N'DANG_BAN', 5, 680, 2, N'2026-02-08 16:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (23, N'Fullmetal Alchemist - Cang Giả Kim Thuật Sư - Tập 1', N'Hiromu Arakawa', 1, N'Hai anh em Edward và Alphonse Elric trải qua nghi lễ giả kim sai lầm, bắt đầu hành trình tìm Đá Triết Học để lấy lại thân thể đã mất. Siêu phẩm không thể bỏ qua.', N'images/fullmetal_alchemist.jpg', 48000, 65000, 85, N'DANG_BAN', 4.9, 920, 2, N'2026-02-10 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (24, N'Vinland Saga - Vùng Đất Hứa - Tập 1', N'Makoto Yukimura', 1, N'Hành trình của Thorfinn - chiến binh Viking trên con đường báo thù và tìm kiếm miền đất hoà bình Vinland. Manga lịch sử sử thi đỉnh cao.', N'images/vinland_saga.jpg', 55000, 70000, 40, N'DANG_BAN', 4.9, 756, 2, N'2026-02-11 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (25, N'Berserk - Gã Lính Đánh Thuê - Tập 1', N'Kentaro Miura', 5, N'Guts - chiến binh đơn độc mang thanh kiếm khổng lồ, chiến đấu giữa thế giới đen tối đầy quái vật và số phận tàn khốc. Kiệt tác manga dark fantasy.', N'images/berserk.jpg', 65000, 80000, 30, N'DANG_BAN', 5, 1240, 2, N'2026-02-12 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (26, N'Mob Psycho 100 - Nhân Vật Thứ 100 - Tập 1', N'ONE', 1, N'Kageyama Shigeo - cậu bé ngoại hình bình thường nhưng sở hữu sức mạnh tâm linh cực mạnh. Từ tác giả One Punch Man - siêu hài hước và cảm động.', N'images/mob_psycho.jpg', 42000, 55000, 70, N'DANG_BAN', 4.8, 834, 2, N'2026-02-13 09:30:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (27, N'One Punch Man - Anh Hùng Một Đấm - Tập 1', N'ONE & Yusuke Murata', 1, N'Saitama - anh hùng có thể tiêu diệt mọi kẻ thù chỉ bằng một cú đấm, nhưng lại cảm thấy cuộc sống thiếu ý nghĩa. Hài hước và hành động mãn nhãn.', N'images/one_punch_man.jpg', 45000, 60000, 100, N'DANG_BAN', 4.9, 1560, 2, N'2026-02-14 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (28, N'Initial D - Vua Đường Đèo - Tập 1', N'Shuichi Shigeno', 2, N'Takumi Fujiwara - cậu giao hàng tofu bằng AE86 trở thành huyền thoại đường đèo. Manga đua xe kinh điển thập niên 90 không thể thiếu trong tủ sách.', N'images/initial_d.jpg', 38000, 50000, 55, N'DANG_BAN', 4.7, 678, 2, N'2026-02-15 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (29, N'Monster - Quái Nhân - Tập 1', N'Naoki Urasawa', 2, N'Bác sĩ Tenma cứu sống một đứa trẻ, nhưng đứa trẻ đó lớn lên trở thành kẻ sát nhân hàng loạt. Thriller tâm lý đỉnh cao của Naoki Urasawa.', N'images/monster.jpg', 55000, 70000, 35, N'DANG_BAN', 4.9, 890, 2, N'2026-02-16 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (30, N'Yu Yu Hakusho - Linh Hồn Chiến Binh - Tập 1', N'Yoshihiro Togashi', 1, N'Yusuke Urameshi - tên du côn chết bất ngờ rồi trở thành thám tử thế giới tâm linh. Manga kinh điển thập niên 90 đầy chiến đấu và tình cảm.', N'images/yu_yu_hakusho.jpg', 38000, 48000, 65, N'DANG_BAN', 4.8, 756, 2, N'2026-02-17 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (31, N'Fairy Tail - Hội Pháp Sư - Tập 1', N'Hiro Mashima', 1, N'Natsu Dragneel cùng các đồng đội trong hội pháp sư Fairy Tail phiêu lưu khắp vương quốc Fiore. Manga fantasy hành động sôi động và cảm động.', N'images/fairy_tail.jpg', 40000, 52000, 90, N'DANG_BAN', 4.6, 1024, 2, N'2026-02-18 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (32, N'Black Clover - Pháp Sư Không Phép - Tập 1', N'Yuki Tabata', 1, N'Asta - cậu bé không có ma pháp nhưng quyết tâm trở thành Pháp Hoàng vĩ đại nhất. Manga đầy năng lượng và tinh thần không bỏ cuộc.', N'images/black_clover.jpg', 38000, 48000, 75, N'DANG_BAN', 4.5, 867, 2, N'2026-02-19 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (33, N'Kingdom - Vương Giả Thiên Hạ - Tập 1', N'Yasuhisa Hara', 1, N'Shin - cậu bé nô lệ mơ ước trở thành Đại Tướng Quân vĩ đại nhất thiên hạ trong thời Chiến Quốc Trung Hoa. Manga chiến thuật sử thi hào hùng.', N'images/kingdom.jpg', 50000, 65000, 45, N'DANG_BAN', 4.9, 945, 2, N'2026-02-20 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (34, N'Vagabond - Lãng Nhân - Tập 1', N'Takehiko Inoue', 1, N'Hành trình của Miyamoto Musashi - kiếm sĩ huyền thoại Nhật Bản trên con đường tìm kiếm sức mạnh tối thượng và ý nghĩa của cuộc đời.', N'images/vagabond.jpg', 65000, 80000, 25, N'DANG_BAN', 5, 1120, 2, N'2026-02-21 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (35, N'Kaguya-sama: Love Is War - Thần Chú Tình Yêu - Tập 1', N'Aka Akasaka', 3, N'Hai thiên tài học sinh hội đồng sinh viên - Miyuki và Kaguya - đều thích nhau nhưng không ai chịu tỏ tình trước. Cuộc chiến tâm lý hài hước và dễ thương.', N'images/kaguya_sama.jpg', 38000, 50000, 80, N'DANG_BAN', 4.9, 1340, 2, N'2026-02-22 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (36, N'Quintessential Quintuplets - Vợ Tôi Là Ngũ Linh - Tập 1', N'Negi Haruba', 3, N'Fuutarou được thuê dạy kèm cho năm cô gái sinh đôi đều ghét học. Manga harem lãng mạn với twist kết thúc bất ngờ làm lay động hàng triệu trái tim.', N'images/quintessential.jpg', 40000, 52000, 70, N'DANG_BAN', 4.8, 1180, 2, N'2026-02-23 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (37, N'Rent-a-Girlfriend - Thuê Bạn Gái - Tập 1', N'Reiji Miyajima', 3, N'Kazuya thuê Chizuru làm bạn gái qua app, nhưng mọi chuyện trở nên phức tạp hơn khi họ thực sự bắt đầu có cảm xúc. Manga tình cảm học đường ngọt ngào.', N'images/rent_girlfriend.jpg', 38000, 48000, 85, N'DANG_BAN', 4.4, 876, 2, N'2026-02-24 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (38, N'Mashle: Magic and Muscles - Pháp Lực Cơ Bắp - Tập 1', N'Hajime Kōmoto', 1, N'Mash Burnedead - không có ma pháp nhưng bù lại cơ bắp trâu bò - quyết tâm vào học viện pháp thuật và thống trị bằng sức mạnh thể chất. Hài hước cực mạnh!', N'images/mashle.jpg', 38000, 48000, 90, N'DANG_BAN', 4.7, 756, 2, N'2026-02-25 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (39, N'Dandadan - Siêu Nhiên Và Tình Yêu - Tập 1', N'Yukinobu Tatsu', 5, N'Momo và Ken - hai học sinh kéo nhau vào thế giới UFO và ma quái, vừa chiến đấu với siêu nhiên vừa vô tình nảy sinh tình cảm. Manga hot nhất hiện tại!', N'images/dandadan.jpg', 42000, 55000, 60, N'DANG_BAN', 4.9, 987, 2, N'2026-02-26 10:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (40, N'Wind Breaker - Phong Trào Đường Phố - Tập 1', N'Nii Satoru', 1, N'Haruka Sakura chuyển đến trường toàn những tên đầu gấu bảo vệ thị trấn. Manga đường phố hành động sôi động với tình nghĩa huynh đệ ấm lòng.', N'images/wind_breaker.jpg', 38000, 48000, 75, N'DANG_BAN', 4.8, 654, 2, N'2026-02-27 11:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (41, N'Kaiju No. 8 - Quái Thú Số 8 - Tập 1', N'Naoya Matsumoto', 1, N'Kafka Hibino biến thành Kaiju (quái thú) nhưng vẫn ước mơ gia nhập lực lượng phòng thủ tiêu diệt Kaiju. Manga hành động bùng nổ được chuyển thể anime hot.', N'images/kaiju_no_8.jpg', 40000, 52000, 80, N'DANG_BAN', 4.8, 889, 2, N'2026-02-28 09:00:00');
INSERT INTO TRUYEN (truyen_id, ten_truyen, tac_gia, danh_muc_id, mo_ta, anh_bia, gia_hien_tai, gia_goc, so_luong_ton, trang_thai, so_sao_tb, so_danh_gia, nguoi_tao_id, ngay_tao) VALUES (42, N'Vagabond - Lãng Nhân Nước Việt - Tập Đặc Biệt (Phiên Bản Màu)', N'Takehiko Inoue', 1, N'Phiên bản màu đặc biệt của Vagabond - hành trình của Miyamoto Musashi với tranh vẽ màu cực kỳ tinh tế. Món quà hoàn hảo cho người yêu manga nghệ thuật.', N'images/vagabond.jpg', 120000, 150000, 10, N'DANG_BAN', 5, 234, 2, N'2026-03-01 10:00:00');
SET IDENTITY_INSERT TRUYEN OFF;

SET IDENTITY_INSERT COMBO ON;
INSERT INTO COMBO (combo_id, ten_combo, mo_ta, gia_combo, gia_goc_tong, trang_thai, nguoi_tao_id, anh_bia) VALUES (1, N'Boxset Trọn Bộ Thanh Gươm Diệt Quỷ (23 Tập + Ngoại Truyện)', N'Trọn bộ 23 tập kinh điển đựng trong hộp cứng phủ màng kim tuyến sang trọng, tặng kèm 10 postcard kim loại & tập ngoại truyện đặc biệt Rengoku Gaiden.', 750000, 920000, N'DANG_BAN', 1, N'images/combo_kimetsu.jpg');
INSERT INTO COMBO (combo_id, ten_combo, mo_ta, gia_combo, gia_goc_tong, trang_thai, nguoi_tao_id, anh_bia) VALUES (2, N'Combo Gia Đình Spy x Family (Tập 1 đến 11 Full Color)', N'Tập 1 đến tập 11 phiên bản bìa gập cao cấp, tặng kèm huy hiệu độc quyền Anya waku waku và sổ tay điệp viên Forger.', 340000, 440000, N'DANG_BAN', 1, N'images/combo_spy.jpg');
INSERT INTO COMBO (combo_id, ten_combo, mo_ta, gia_combo, gia_goc_tong, trang_thai, nguoi_tao_id, anh_bia) VALUES (3, N'Combo Bộ Ba Siêu Phẩm Shonen (One Piece 105 + Conan 103 + JJK 20)', N'Bộ 3 tập truyện hot nhất tháng, giảm sốc 30%, tặng kèm Bookmark bọc PVC cao cấp chống ướt.', 85000, 125000, N'DANG_BAN', 1, N'images/combo_shonen.jpg');
SET IDENTITY_INSERT COMBO OFF;
INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (1, 3);
INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (2, 5);
INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (3, 1);
INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (3, 2);
INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (3, 4);

SET IDENTITY_INSERT FLASH_SALE ON;
INSERT INTO FLASH_SALE (flash_sale_id, ten_chuong_trinh, ngay_bat_dau, ngay_ket_thuc, trang_thai, nguoi_tao_id) VALUES (1, N'LỄ HỘI MANGA FLASH SALE - ĐẾM NGƯỢC GIỜ VÀNG', N'2026-11-13 00:00:00', N'2026-11-15 23:59:59', N'DANG_DIEN_RA', 1);
SET IDENTITY_INSERT FLASH_SALE OFF;
INSERT INTO FLASH_SALE_SANPHAM (flash_sale_id, truyen_id, gia_sale, so_luong_gioi_han, da_ban) VALUES (1, 1, 25000, 50, 32);
INSERT INTO FLASH_SALE_SANPHAM (flash_sale_id, truyen_id, gia_sale, so_luong_gioi_han, da_ban) VALUES (1, 4, 27000, 40, 21);
INSERT INTO FLASH_SALE_SANPHAM (flash_sale_id, truyen_id, gia_sale, so_luong_gioi_han, da_ban) VALUES (1, 8, 22000, 30, 19);

SET IDENTITY_INSERT VOUCHER ON;
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (1, N'MANGA10K', N'TIEN', 10000, 80000, 100, 14, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', NULL, NULL);
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (2, N'SALE20K', N'TIEN', 20000, 150000, 50, 28, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', NULL, NULL);
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (3, N'VIP50K', N'TIEN', 50000, 350000, 30, 8, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', NULL, NULL);
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (4, N'FREESHIP', N'TIEN', 25000, 100000, 200, 65, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', NULL, NULL);
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (5, N'BAC20K-AN', N'TIEN', 20000, 100000, 1, 0, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', N'Voucher độc quyền thăng hạng Bạc cho Nguyễn Văn An', 4);
INSERT INTO VOUCHER (voucher_id, ma_code, loai_giam, gia_tri_giam, don_toi_thieu, so_luot_su_dung, da_dung, ngay_bat_dau, ngay_het_han, trang_thai, mo_ta, nguoi_nhan_id) VALUES (6, N'VANG50K-BINH', N'TIEN', 50000, 200000, 1, 0, N'2026-01-01', N'2026-12-31', N'HOAT_DONG', N'Voucher VIP thăng hạng Vàng cho Trần Thị Bình', 5);
SET IDENTITY_INSERT VOUCHER OFF;

SET IDENTITY_INSERT DON_HANG ON;
INSERT INTO DON_HANG (don_hang_id, ma_don, nguoi_dung_id, ho_ten_nguoi_nhan, so_dien_thoai, dia_chi_giao, voucher_code, tien_hang, tien_giam, phi_ship, tong_tien, diem_tich_luy_nhan, phuong_thuc_thanh_toan, trang_thai_thanh_toan, trang_thai_don, ngay_dat, ghi_chu, nhan_vien_xac_nhan_id) VALUES (1001, N'DH-202611-1001', 4, N'Nguyễn Văn An', N'0987654321', N'123 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM', N'MANGA10K', 105000, 10000, 20000, 115000, 11, N'COD', N'CHUA_THANH_TOAN', N'CHO_XAC_NHAN', N'2026-11-13 14:30:00', N'Giao giờ hành chính, bọc kỹ màng co chống gãy góc sách giúp mình', NULL);
INSERT INTO DON_HANG (don_hang_id, ma_don, nguoi_dung_id, ho_ten_nguoi_nhan, so_dien_thoai, dia_chi_giao, voucher_code, tien_hang, tien_giam, phi_ship, tong_tien, diem_tich_luy_nhan, phuong_thuc_thanh_toan, trang_thai_thanh_toan, trang_thai_don, ngay_dat, ghi_chu, nhan_vien_xac_nhan_id) VALUES (1002, N'DH-202611-1002', 4, N'Nguyễn Văn An', N'0987654321', N'123 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM', N'VIP50K', 750000, 50000, 0, 700000, 70, N'CHUYEN_KHOAN_QR', N'DA_THANH_TOAN', N'DANG_GIAO', N'2026-11-12 09:15:00', N'Đã thanh toán qua QR VietQR Momo', 3);
INSERT INTO DON_HANG (don_hang_id, ma_don, nguoi_dung_id, ho_ten_nguoi_nhan, so_dien_thoai, dia_chi_giao, voucher_code, tien_hang, tien_giam, phi_ship, tong_tien, diem_tich_luy_nhan, phuong_thuc_thanh_toan, trang_thai_thanh_toan, trang_thai_don, ngay_dat, ghi_chu, nhan_vien_xac_nhan_id) VALUES (1003, N'DH-202611-1003', 5, N'Trần Thị Bình', N'0978112233', N'456 Phố Huế, Quận Hai Bà Trưng, Hà Nội', NULL, 65000, 0, 25000, 90000, 9, N'COD', N'DA_THANH_TOAN', N'DA_GIAO', N'2026-11-08 10:20:00', N'Gọi trước khi giao', 3);
SET IDENTITY_INSERT DON_HANG OFF;
INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (1001, 1, NULL, N'One Piece - Tập 105', 35000, 2, 0);
INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (1001, 5, NULL, N'Spy x Family - Tập 11', 35000, 1, 0);
INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (1002, NULL, 1, N'Boxset Trọn Bộ Thanh Gươm Diệt Quỷ (23 Tập)', 750000, 1, 1);
INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (1003, 2, NULL, N'Thám Tử Lừng Danh Conan - Tập 103', 30000, 1, 0);
INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (1003, 1, NULL, N'One Piece - Tập 105', 35000, 1, 0);

SET IDENTITY_INSERT LICH_SU_TRANG_THAI_DON ON;
INSERT INTO LICH_SU_TRANG_THAI_DON (ls_id, don_hang_id, nhan_vien_id, trang_thai, ghi_chu, thoi_gian) VALUES (1, 1001, NULL, N'CHO_XAC_NHAN', N'Khách hàng tạo đơn hàng qua website', N'2026-11-13 14:30:00');
INSERT INTO LICH_SU_TRANG_THAI_DON (ls_id, don_hang_id, nhan_vien_id, trang_thai, ghi_chu, thoi_gian) VALUES (2, 1002, NULL, N'CHO_XAC_NHAN', N'Khách hàng tạo đơn & thanh toán VietQR', N'2026-11-12 09:15:00');
INSERT INTO LICH_SU_TRANG_THAI_DON (ls_id, don_hang_id, nhan_vien_id, trang_thai, ghi_chu, thoi_gian) VALUES (3, 1002, 3, N'DA_XAC_NHAN', N'NV CSKH kiểm tra thanh toán & duyệt xuất kho', N'2026-11-12 10:00:00');
INSERT INTO LICH_SU_TRANG_THAI_DON (ls_id, don_hang_id, nhan_vien_id, trang_thai, ghi_chu, thoi_gian) VALUES (4, 1002, 3, N'DANG_GIAO', N'Bàn giao cho đơn vị vận chuyển Giao Hàng Tiết Kiệm (Mã vận đơn: GHTK88291)', N'2026-11-12 14:20:00');
INSERT INTO LICH_SU_TRANG_THAI_DON (ls_id, don_hang_id, nhan_vien_id, trang_thai, ghi_chu, thoi_gian) VALUES (5, 1003, 3, N'DA_GIAO', N'Giao hàng thành công đến khách hàng', N'2026-11-10 16:30:00');
SET IDENTITY_INSERT LICH_SU_TRANG_THAI_DON OFF;

SET IDENTITY_INSERT DANH_GIA ON;
INSERT INTO DANH_GIA (danh_gia_id, truyen_id, nguoi_dung_id, ten_nguoi_dung, so_sao, noi_dung, trang_thai_duyet, nguoi_duyet_id, ngay_tao) VALUES (1, 1, 4, N'Nguyễn Văn An', 5, N'Sách mới cứng nguyên seal màng co, in màu trang đôi rất đẹp, giao hàng siêu nhanh chỉ trong 1 ngày! Fan One Piece nhất định phải mua tập này!', N'DA_DUYET', 3, N'2026-11-09 20:15:00');
INSERT INTO DANH_GIA (danh_gia_id, truyen_id, nguoi_dung_id, ten_nguoi_dung, so_sao, noi_dung, trang_thai_duyet, nguoi_duyet_id, ngay_tao) VALUES (2, 3, 5, N'Trần Thị Bình', 5, N'Tập cuối xúc động phát khóc luôn mọi người ạ. Giấy in dày dặn, bản dịch mượt mà không bị lỗi chính tả.', N'DA_DUYET', 3, N'2026-11-10 18:40:00');
INSERT INTO DANH_GIA (danh_gia_id, truyen_id, nguoi_dung_id, ten_nguoi_dung, so_sao, noi_dung, trang_thai_duyet, nguoi_duyet_id, ngay_tao) VALUES (3, 5, 4, N'Nguyễn Văn An', 5, N'Anya cute xỉu, đóng gói cẩn thận có cả xốp chống sốc 4 góc.', N'CHO_DUYET', NULL, N'2026-11-13 15:10:00');
SET IDENTITY_INSERT DANH_GIA OFF;

SET IDENTITY_INSERT TIN_NHAN_HO_TRO ON;
INSERT INTO TIN_NHAN_HO_TRO (tin_nhan_id, khach_hang_id, nhan_vien_id, nguoi_gui, noi_dung, thoi_gian) VALUES (1, 4, NULL, N'KHACH_HANG', N'Chào shop, cho mình hỏi bộ One Piece 105 còn bản tặng kèm bìa áo không ạ?', N'2026-11-13 14:00:00');
INSERT INTO TIN_NHAN_HO_TRO (tin_nhan_id, khach_hang_id, nhan_vien_id, nguoi_gui, noi_dung, thoi_gian) VALUES (2, 4, 3, N'NV_CSKH', N'Dạ chào bạn An! Bản One Piece tập 105 bên shop hiện tại vẫn còn nguyên seal kèm bìa áo và bookmark kẹp sách bạn nhé! Bạn có thể đặt hàng ngay để shop đóng gói sớm ạ.', N'2026-11-13 14:05:00');
SET IDENTITY_INSERT TIN_NHAN_HO_TRO OFF;

SET IDENTITY_INSERT KHIEU_NAI ON;
INSERT INTO KHIEU_NAI (khieu_nai_id, nguoi_dung_id, ho_ten, don_hang_id, noi_dung, phan_hoi, trang_thai, nhan_vien_xu_ly_id, ngay_tao) VALUES (1, 5, N'Trần Thị Bình', 1003, N'Gáy sách tập 103 Conan có vết xước nhẹ ở mép dưới do vận chuyển va đập.', N'Dạ shop rất xin lỗi bạn Bình về sự bất tiện này. Shop xin gửi tặng bạn voucher giảm giá 20k và hỗ trợ đổi tập mới nếu bạn có nhu cầu ạ!', N'DA_XU_LY', 3, N'2026-11-11 10:00:00');
SET IDENTITY_INSERT KHIEU_NAI OFF;

SET IDENTITY_INSERT YEU_CAU_HUY_DON ON;
INSERT INTO YEU_CAU_HUY_DON (yc_huy_id, don_hang_id, ly_do, trang_thai, nguoi_duyet_id, ngay_tao) VALUES (1, 1001, N'Mình muốn đổi địa chỉ nhận hàng và thêm 1 cuốn Conan tập 103 vào cùng đơn.', N'CHO_DUYET', NULL, N'2026-11-13 15:30:00');
SET IDENTITY_INSERT YEU_CAU_HUY_DON OFF;

SET IDENTITY_INSERT DOI_TRA ON;
INSERT INTO DOI_TRA (doi_tra_id, don_hang_id, loai_yeu_cau, ly_do, tien_den_bu, trang_thai, nguoi_duyet_id, ngay_tao) VALUES (1, 1003, N'DEN_BU', N'Sách bị cong mép do shipper làm rơi', 20000, N'CHO_DUYET', NULL, N'2026-11-12 11:20:00');
SET IDENTITY_INSERT DOI_TRA OFF;

SET IDENTITY_INSERT KE_HOACH_NHAP_KHO ON;
INSERT INTO KE_HOACH_NHAP_KHO (ke_hoach_id, tieu_de, nguoi_lap_id, nguoi_lap_ten, nguoi_duyet_id, ngay_lap, trang_thai, ghi_chu) VALUES (1, N'Kế hoạch nhập đợt 1 tháng 11: Bổ sung Manga Hot NXB Kim Đồng', 2, N'Nguyễn Ngọc Bảo Duy (NV Nội dung)', 1, N'2026-11-10 09:00:00', N'DA_DUYET', N'Nhập bổ sung khẩn cấp do Thanh Gươm Diệt Quỷ và Tokyo Revengers sắp hết tồn kho.');
INSERT INTO KE_HOACH_NHAP_KHO (ke_hoach_id, tieu_de, nguoi_lap_id, nguoi_lap_ten, nguoi_duyet_id, ngay_lap, trang_thai, ghi_chu) VALUES (2, N'Kế hoạch nhập đợt 2: Nhập mới Chainsaw Man & Blue Lock đợt tái bản', 2, N'Nguyễn Ngọc Bảo Duy (NV Nội dung)', NULL, N'2026-11-13 11:00:00', N'CHO_DUYET', N'Dự kiến số lượng bán dịp giáng sinh tăng cao.');
SET IDENTITY_INSERT KE_HOACH_NHAP_KHO OFF;
INSERT INTO KE_HOACH_NHAP_KHO_CHITIET (ke_hoach_id, truyen_id, ten_truyen, so_luong_nhap, gia_nhap_du_kien) VALUES (1, 3, N'Thanh Gươm Diệt Quỷ - Tập 23', 200, 28000);
INSERT INTO KE_HOACH_NHAP_KHO_CHITIET (ke_hoach_id, truyen_id, ten_truyen, so_luong_nhap, gia_nhap_du_kien) VALUES (1, 11, N'Tokyo Revengers - Tập 28', 150, 24000);
INSERT INTO KE_HOACH_NHAP_KHO_CHITIET (ke_hoach_id, truyen_id, ten_truyen, so_luong_nhap, gia_nhap_du_kien) VALUES (2, 10, N'Chainsaw Man - Tập 12', 100, 26000);
INSERT INTO KE_HOACH_NHAP_KHO_CHITIET (ke_hoach_id, truyen_id, ten_truyen, so_luong_nhap, gia_nhap_du_kien) VALUES (2, 9, N'Blue Lock - Tập 15', 120, 25000);

SET IDENTITY_INSERT BANG_GIA ON;
INSERT INTO BANG_GIA (bang_gia_id, truyen_id, gia_nhap, gia_ban, ngay_ap_dung, ngay_ket_thuc, nguoi_cau_hinh) VALUES (1, 1, 22000, 35000, N'2026-01-01', NULL, N'Nguyễn Ngọc Bảo Duy');
INSERT INTO BANG_GIA (bang_gia_id, truyen_id, gia_nhap, gia_ban, ngay_ap_dung, ngay_ket_thuc, nguoi_cau_hinh) VALUES (2, 2, 18000, 30000, N'2026-01-01', NULL, N'Nguyễn Ngọc Bảo Duy');
INSERT INTO BANG_GIA (bang_gia_id, truyen_id, gia_nhap, gia_ban, ngay_ap_dung, ngay_ket_thuc, nguoi_cau_hinh) VALUES (3, 3, 28000, 40000, N'2026-01-01', NULL, N'Nguyễn Ngọc Bảo Duy');
INSERT INTO BANG_GIA (bang_gia_id, truyen_id, gia_nhap, gia_ban, ngay_ap_dung, ngay_ket_thuc, nguoi_cau_hinh) VALUES (4, 4, 26000, 38000, N'2026-01-01', NULL, N'Nguyễn Ngọc Bảo Duy');
INSERT INTO BANG_GIA (bang_gia_id, truyen_id, gia_nhap, gia_ban, ngay_ap_dung, ngay_ket_thuc, nguoi_cau_hinh) VALUES (5, 5, 24000, 35000, N'2026-01-01', NULL, N'Nguyễn Ngọc Bảo Duy');
SET IDENTITY_INSERT BANG_GIA OFF;

SET IDENTITY_INSERT DANH_GIA_HIEU_SUAT ON;
INSERT INTO DANH_GIA_HIEU_SUAT (dg_hieu_suat_id, nhan_vien_id, ten_nhan_vien, quan_ly_id, ky_danh_gia, diem, nhan_xet) VALUES (1, 2, N'Nguyễn Ngọc Bảo Duy (NV Nội dung)', 1, N'Tháng 10/2026', 9.5, N'Cập nhật truyện và chương mới kịp thời, biên tập bản dịch đọc thử mượt mà, lập kế hoạch nhập kho chính xác.');
INSERT INTO DANH_GIA_HIEU_SUAT (dg_hieu_suat_id, nhan_vien_id, ten_nhan_vien, quan_ly_id, ky_danh_gia, diem, nhan_xet) VALUES (2, 3, N'Nguyễn Ngọc Bảo Duy (NV CSKH)', 1, N'Tháng 10/2026', 9, N'Phản hồi tin nhắn hỗ trợ nhiệt tình, giải quyết khiếu nại thỏa đáng và xử lý xác nhận đơn hàng nhanh chóng.');
SET IDENTITY_INSERT DANH_GIA_HIEU_SUAT OFF;
GO