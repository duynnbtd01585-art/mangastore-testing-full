/**
 * SERVER.JS - BACKEND NODE.JS (EXPRESS + SQL SERVER)
 * MANGA STORE - DỰ ÁN WEBSITE BÁN TRUYỆN GIẤY NHÓM 11
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const sql = require('mssql');

const app = express();
const PORT = Number(process.env.PORT || 8080);

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

// ================= CẤU HÌNH KẾT NỐI SQL SERVER =================
function buildSqlConfig(databaseName, forceDirectPort = false) {
    let rawServer = (process.env.DB_SERVER || 'localhost').trim();
    let instanceName = (process.env.DB_INSTANCE || '').trim();

    if (rawServer.includes('\\') && !instanceName) {
        const parts = rawServer.split('\\');
        rawServer = parts[0] || 'localhost';
        instanceName = parts[1] || '';
    }

    const config = {
        server: forceDirectPort ? 'localhost' : rawServer,
        database: databaseName || process.env.DB_NAME || 'MangaStoreDB',
        user: process.env.DB_USER || 'sa',
        password: process.env.DB_PASSWORD || '',
        connectionTimeout: 4000,
        requestTimeout: 15000,
        options: {
            encrypt: process.env.DB_ENCRYPT === 'true',
            trustServerCertificate: process.env.DB_TRUST_CERT !== 'false'
        },
        pool: {
            max: 10,
            min: 0,
            idleTimeoutMillis: 30000
        }
    };

    if (instanceName && !forceDirectPort) {
        config.options.instanceName = instanceName;
    } else {
        config.port = Number(process.env.DB_PORT || 1433);
    }

    return config;
}

async function connectWithFallback(databaseName) {
    try {
        return await new sql.ConnectionPool(buildSqlConfig(databaseName, false)).connect();
    } catch (err) {
        const hasInstance = Boolean((process.env.DB_INSTANCE || '').trim() || (process.env.DB_SERVER || '').includes('\\'));
        // Nếu lỗi không phải sai mật khẩu (18456) hay thiếu DB (4060), thử lại kết nối trực tiếp cổng 1433
        if (hasInstance && err.number !== 18456 && err.number !== 4060 && !/Login failed/i.test(err.message || '')) {
            return await new sql.ConnectionPool(buildSqlConfig(databaseName, true)).connect();
        }
        throw err;
    }
}

let dbPool = null;
let dbStatus = {
    connected: false,
    error: 'Đang khởi tạo kết nối SQL Server...',
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME || 'MangaStoreDB'
};

// Thực thi script database/manga_store.sql (tự tách các lệnh GO)
async function executeSqlScript(pool, skipCreateDb = false) {
    const sqlPath = path.join(__dirname, 'database', 'manga_store.sql');
    if (!fs.existsSync(sqlPath)) {
        throw new Error('Không tìm thấy file database/manga_store.sql');
    }
    const raw = fs.readFileSync(sqlPath, 'utf8').replace(/^\uFEFF/, '');
    const batches = raw
        .split(/^\s*GO\s*$/gim)
        .map(b => b.trim())
        .filter(Boolean);

    for (const batch of batches) {
        if (skipCreateDb && (/CREATE\s+DATABASE/i.test(batch) || /^USE\s+/i.test(batch))) {
            continue;
        }
        await pool.request().batch(batch);
    }
}

async function initSqlServer() {
    const targetDb = process.env.DB_NAME || 'MangaStoreDB';
    try {
        // Thử kết nối trực tiếp tới MangaStoreDB
        const pool = await connectWithFallback(targetDb);
        // Kiểm tra bảng NGUOI_DUNG đã tồn tại chưa
        const checkTable = await pool.request().query("SELECT OBJECT_ID(N'NGUOI_DUNG', N'U') AS obj_id");
        if (!checkTable.recordset[0].obj_id) {
            console.log(`⚠️ Database "${targetDb}" chưa có bảng. Đang tự động tạo bảng và nạp dữ liệu mẫu...`);
            await executeSqlScript(pool, true);
            console.log(`✅ Đã khởi tạo bảng & dữ liệu mẫu cho "${targetDb}" thành công!`);
        }
        dbPool = pool;
        dbStatus = { connected: true, error: null, server: dbStatus.server, database: targetDb };
        console.log(`✅ Đã kết nối SQL Server thành công! (Database: ${targetDb})`);
    } catch (err) {
        // Nếu lỗi vì database chưa tồn tại (mã 4060), kết nối vào master để tự động tạo
        const msg = String(err.message || '');
        if (err.number === 4060 || /Cannot open database/i.test(msg)) {
            try {
                console.log(`⚠️ Database "${targetDb}" chưa tồn tại. Đang kết nối master để tự động tạo...`);
                const masterPool = await connectWithFallback('master');
                await masterPool.request().batch(`IF DB_ID(N'${targetDb.replace(/'/g, "''")}') IS NULL CREATE DATABASE [${targetDb.replace(/\]/g, '')}];`);
                await masterPool.close();

                const newPool = await connectWithFallback(targetDb);
                await executeSqlScript(newPool, true);
                dbPool = newPool;
                dbStatus = { connected: true, error: null, server: dbStatus.server, database: targetDb };
                console.log(`✅ Đã tự động tạo database "${targetDb}" và nạp dữ liệu mẫu thành công!`);
                return;
            } catch (createErr) {
                dbPool = null;
                dbStatus = { connected: false, error: createErr.message, server: dbStatus.server, database: targetDb };
                console.error('❌ Không thể tự động tạo database SQL Server:', createErr.message);
                return;
            }
        }

        dbPool = null;
        dbStatus = { connected: false, error: msg, server: dbStatus.server, database: targetDb };
        console.error('❌ Kết nối SQL Server thất bại:', msg);
        console.error('👉 Kiểm tra lại thông tin DB_SERVER, DB_USER, DB_PASSWORD trong file .env và đảm bảo SQL Server đang bật TCP/IP + SQL Authentication.');
    }
}

// ================= ĐỊNH NGHĨA LƯỢC ĐỒ BẢNG ĐỒNG BỘ =================
const TABLE_DEFS = {
    NGUOI_DUNG: {
        pk: 'nguoi_dung_id',
        columns: [
            { name: 'ten_dang_nhap', type: sql.NVarChar(100), default: '' },
            { name: 'email', type: sql.NVarChar(150), default: '' },
            { name: 'mat_khau_hash', type: sql.NVarChar(255), default: '123456' },
            { name: 'ho_ten', type: sql.NVarChar(150), default: '' },
            { name: 'so_dien_thoai', type: sql.NVarChar(20), default: null },
            { name: 'dia_chi', type: sql.NVarChar(500), default: null },
            { name: 'vai_tro', type: sql.NVarChar(30), default: 'KHACH_HANG' },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'HOAT_DONG' },
            { name: 'da_xac_thuc', type: sql.Bit, default: true },
            { name: 'diem_tich_luy', type: sql.Int, default: 0 },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: '' }
        ]
    },
    DANH_MUC: {
        pk: 'danh_muc_id',
        columns: [
            { name: 'ten_danh_muc', type: sql.NVarChar(200), default: '' },
            { name: 'mo_ta', type: sql.NVarChar(500), default: null },
            { name: 'danh_muc_cha_id', type: sql.Int, default: null }
        ]
    },
    TRUYEN: {
        pk: 'truyen_id',
        columns: [
            { name: 'ten_truyen', type: sql.NVarChar(255), default: '' },
            { name: 'tac_gia', type: sql.NVarChar(150), default: '' },
            { name: 'danh_muc_id', type: sql.Int, default: null },
            { name: 'mo_ta', type: sql.NVarChar(sql.MAX), default: null },
            { name: 'anh_bia', type: sql.NVarChar(500), default: null },
            { name: 'gia_hien_tai', type: sql.Int, default: 0 },
            { name: 'gia_goc', type: sql.Int, default: 0 },
            { name: 'so_luong_ton', type: sql.Int, default: 0 },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'DANG_BAN' },
            { name: 'so_sao_tb', type: sql.Decimal(3, 2), default: 5.0 },
            { name: 'so_danh_gia', type: sql.Int, default: 0 },
            { name: 'nguoi_tao_id', type: sql.Int, default: null },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: null }
        ]
    },
    COMBO: {
        pk: 'combo_id',
        columns: [
            { name: 'ten_combo', type: sql.NVarChar(255), default: '' },
            { name: 'mo_ta', type: sql.NVarChar(sql.MAX), default: null },
            { name: 'gia_combo', type: sql.Int, default: 0 },
            { name: 'gia_goc_tong', type: sql.Int, default: 0 },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'DANG_BAN' },
            { name: 'nguoi_tao_id', type: sql.Int, default: null },
            { name: 'anh_bia', type: sql.NVarChar(500), default: null }
        ],
        syncChildren: async (tx, row) => {
            await new sql.Request(tx)
                .input('combo_id', sql.Int, row.combo_id)
                .query('DELETE FROM COMBO_CHITIET WHERE combo_id = @combo_id');
            for (const tid of row.danh_sach_truyen || []) {
                await new sql.Request(tx)
                    .input('combo_id', sql.Int, row.combo_id)
                    .input('truyen_id', sql.Int, Number(tid))
                    .query('INSERT INTO COMBO_CHITIET (combo_id, truyen_id) VALUES (@combo_id, @truyen_id)');
            }
        }
    },
    FLASH_SALE: {
        pk: 'flash_sale_id',
        columns: [
            { name: 'ten_chuong_trinh', type: sql.NVarChar(255), default: '' },
            { name: 'ngay_bat_dau', type: sql.NVarChar(30), default: '' },
            { name: 'ngay_ket_thuc', type: sql.NVarChar(30), default: '' },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'DANG_DIEN_RA' },
            { name: 'nguoi_tao_id', type: sql.Int, default: null }
        ],
        syncChildren: async (tx, row) => {
            await new sql.Request(tx)
                .input('flash_sale_id', sql.Int, row.flash_sale_id)
                .query('DELETE FROM FLASH_SALE_SANPHAM WHERE flash_sale_id = @flash_sale_id');
            for (const sp of row.san_pham || []) {
                await new sql.Request(tx)
                    .input('flash_sale_id', sql.Int, row.flash_sale_id)
                    .input('truyen_id', sql.Int, Number(sp.truyen_id))
                    .input('gia_sale', sql.Int, Number(sp.gia_sale || 0))
                    .input('so_luong_gioi_han', sql.Int, Number(sp.so_luong_gioi_han || 0))
                    .input('da_ban', sql.Int, Number(sp.da_ban || 0))
                    .query('INSERT INTO FLASH_SALE_SANPHAM (flash_sale_id, truyen_id, gia_sale, so_luong_gioi_han, da_ban) VALUES (@flash_sale_id, @truyen_id, @gia_sale, @so_luong_gioi_han, @da_ban)');
            }
        }
    },
    VOUCHER: {
        pk: 'voucher_id',
        columns: [
            { name: 'ma_code', type: sql.NVarChar(80), default: '' },
            { name: 'loai_giam', type: sql.NVarChar(20), default: 'TIEN' },
            { name: 'gia_tri_giam', type: sql.Int, default: 0 },
            { name: 'don_toi_thieu', type: sql.Int, default: 0 },
            { name: 'so_luot_su_dung', type: sql.Int, default: 1 },
            { name: 'da_dung', type: sql.Int, default: 0 },
            { name: 'ngay_bat_dau', type: sql.NVarChar(30), default: null },
            { name: 'ngay_het_han', type: sql.NVarChar(30), default: null },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'HOAT_DONG' },
            { name: 'mo_ta', type: sql.NVarChar(500), default: null },
            { name: 'nguoi_nhan_id', type: sql.Int, default: null }
        ]
    },
    DON_HANG: {
        pk: 'don_hang_id',
        columns: [
            { name: 'ma_don', type: sql.NVarChar(50), default: '' },
            { name: 'nguoi_dung_id', type: sql.Int, default: null },
            { name: 'ho_ten_nguoi_nhan', type: sql.NVarChar(150), default: '' },
            { name: 'so_dien_thoai', type: sql.NVarChar(20), default: '' },
            { name: 'dia_chi_giao', type: sql.NVarChar(500), default: '' },
            { name: 'voucher_code', type: sql.NVarChar(80), default: null },
            { name: 'tien_hang', type: sql.Int, default: 0 },
            { name: 'tien_giam', type: sql.Int, default: 0 },
            { name: 'phi_ship', type: sql.Int, default: 0 },
            { name: 'tong_tien', type: sql.Int, default: 0 },
            { name: 'diem_tich_luy_nhan', type: sql.Int, default: 0 },
            { name: 'phuong_thuc_thanh_toan', type: sql.NVarChar(30), default: 'COD' },
            { name: 'trang_thai_thanh_toan', type: sql.NVarChar(30), default: 'CHUA_THANH_TOAN' },
            { name: 'trang_thai_don', type: sql.NVarChar(30), default: 'CHO_XAC_NHAN' },
            { name: 'ngay_dat', type: sql.NVarChar(30), default: '' },
            { name: 'ghi_chu', type: sql.NVarChar(sql.MAX), default: null },
            { name: 'nhan_vien_xac_nhan_id', type: sql.Int, default: null }
        ],
        syncChildren: async (tx, row) => {
            await new sql.Request(tx)
                .input('don_hang_id', sql.Int, row.don_hang_id)
                .query('DELETE FROM DON_HANG_CHITIET WHERE don_hang_id = @don_hang_id');
            for (const sp of row.san_pham || []) {
                await new sql.Request(tx)
                    .input('don_hang_id', sql.Int, row.don_hang_id)
                    .input('truyen_id', sql.Int, sp.truyen_id != null ? Number(sp.truyen_id) : null)
                    .input('combo_id', sql.Int, sp.combo_id != null ? Number(sp.combo_id) : null)
                    .input('ten_truyen', sql.NVarChar(255), String(sp.ten_truyen || ''))
                    .input('don_gia', sql.Int, Number(sp.don_gia || 0))
                    .input('so_luong', sql.Int, Number(sp.so_luong || 1))
                    .input('is_combo', sql.Bit, Boolean(sp.isCombo || sp.combo_id))
                    .query('INSERT INTO DON_HANG_CHITIET (don_hang_id, truyen_id, combo_id, ten_truyen, don_gia, so_luong, is_combo) VALUES (@don_hang_id, @truyen_id, @combo_id, @ten_truyen, @don_gia, @so_luong, @is_combo)');
            }
        }
    },
    LICH_SU_TRANG_THAI_DON: {
        pk: 'ls_id',
        columns: [
            { name: 'don_hang_id', type: sql.Int, default: 0 },
            { name: 'nhan_vien_id', type: sql.Int, default: null },
            { name: 'trang_thai', type: sql.NVarChar(30), default: '' },
            { name: 'ghi_chu', type: sql.NVarChar(500), default: null },
            { name: 'thoi_gian', type: sql.NVarChar(30), default: '' }
        ]
    },
    DANH_GIA: {
        pk: 'danh_gia_id',
        columns: [
            { name: 'truyen_id', type: sql.Int, default: 0 },
            { name: 'nguoi_dung_id', type: sql.Int, default: 0 },
            { name: 'ten_nguoi_dung', type: sql.NVarChar(150), default: '' },
            { name: 'so_sao', type: sql.Int, default: 5 },
            { name: 'noi_dung', type: sql.NVarChar(sql.MAX), default: '' },
            { name: 'trang_thai_duyet', type: sql.NVarChar(30), default: 'CHO_DUYET' },
            { name: 'nguoi_duyet_id', type: sql.Int, default: null },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: '' }
        ]
    },
    TIN_NHAN_HO_TRO: {
        pk: 'tin_nhan_id',
        columns: [
            { name: 'khach_hang_id', type: sql.Int, default: 0 },
            { name: 'nhan_vien_id', type: sql.Int, default: null },
            { name: 'nguoi_gui', type: sql.NVarChar(30), default: 'KHACH_HANG' },
            { name: 'noi_dung', type: sql.NVarChar(sql.MAX), default: '' },
            { name: 'thoi_gian', type: sql.NVarChar(30), default: '' }
        ]
    },
    KHIEU_NAI: {
        pk: 'khieu_nai_id',
        columns: [
            { name: 'nguoi_dung_id', type: sql.Int, default: 0 },
            { name: 'ho_ten', type: sql.NVarChar(150), default: '' },
            { name: 'don_hang_id', type: sql.Int, default: 0 },
            { name: 'noi_dung', type: sql.NVarChar(sql.MAX), default: '' },
            { name: 'phan_hoi', type: sql.NVarChar(sql.MAX), default: null },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'CHO_XU_LY' },
            { name: 'nhan_vien_xu_ly_id', type: sql.Int, default: null },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: '' }
        ]
    },
    YEU_CAU_HUY_DON: {
        pk: 'yc_huy_id',
        columns: [
            { name: 'don_hang_id', type: sql.Int, default: 0 },
            { name: 'ly_do', type: sql.NVarChar(sql.MAX), default: '' },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'CHO_DUYET' },
            { name: 'nguoi_duyet_id', type: sql.Int, default: null },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: '' }
        ]
    },
    DOI_TRA: {
        pk: 'doi_tra_id',
        columns: [
            { name: 'don_hang_id', type: sql.Int, default: 0 },
            { name: 'loai_yeu_cau', type: sql.NVarChar(30), default: 'DOI' },
            { name: 'ly_do', type: sql.NVarChar(sql.MAX), default: '' },
            { name: 'tien_den_bu', type: sql.Int, default: 0 },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'CHO_DUYET' },
            { name: 'nguoi_duyet_id', type: sql.Int, default: null },
            { name: 'ngay_tao', type: sql.NVarChar(30), default: '' }
        ]
    },
    KE_HOACH_NHAP_KHO: {
        pk: 'ke_hoach_id',
        columns: [
            { name: 'tieu_de', type: sql.NVarChar(255), default: '' },
            { name: 'nguoi_lap_id', type: sql.Int, default: 0 },
            { name: 'nguoi_lap_ten', type: sql.NVarChar(150), default: '' },
            { name: 'nguoi_duyet_id', type: sql.Int, default: null },
            { name: 'ngay_lap', type: sql.NVarChar(30), default: '' },
            { name: 'trang_thai', type: sql.NVarChar(30), default: 'CHO_DUYET' },
            { name: 'ghi_chu', type: sql.NVarChar(sql.MAX), default: null }
        ],
        syncChildren: async (tx, row) => {
            await new sql.Request(tx)
                .input('ke_hoach_id', sql.Int, row.ke_hoach_id)
                .query('DELETE FROM KE_HOACH_NHAP_KHO_CHITIET WHERE ke_hoach_id = @ke_hoach_id');
            for (const ct of row.chi_tiet || []) {
                await new sql.Request(tx)
                    .input('ke_hoach_id', sql.Int, row.ke_hoach_id)
                    .input('truyen_id', sql.Int, Number(ct.truyen_id))
                    .input('ten_truyen', sql.NVarChar(255), String(ct.ten_truyen || ''))
                    .input('so_luong_nhap', sql.Int, Number(ct.so_luong_nhap || 0))
                    .input('gia_nhap_du_kien', sql.Int, Number(ct.gia_nhap_du_kien || 0))
                    .query('INSERT INTO KE_HOACH_NHAP_KHO_CHITIET (ke_hoach_id, truyen_id, ten_truyen, so_luong_nhap, gia_nhap_du_kien) VALUES (@ke_hoach_id, @truyen_id, @ten_truyen, @so_luong_nhap, @gia_nhap_du_kien)');
            }
        }
    },
    BANG_GIA: {
        pk: 'bang_gia_id',
        columns: [
            { name: 'truyen_id', type: sql.Int, default: 0 },
            { name: 'gia_nhap', type: sql.Int, default: 0 },
            { name: 'gia_ban', type: sql.Int, default: 0 },
            { name: 'ngay_ap_dung', type: sql.NVarChar(30), default: '' },
            { name: 'ngay_ket_thuc', type: sql.NVarChar(30), default: null },
            { name: 'nguoi_cau_hinh', type: sql.NVarChar(150), default: null }
        ]
    },
    DANH_GIA_HIEU_SUAT: {
        pk: 'dg_hieu_suat_id',
        columns: [
            { name: 'nhan_vien_id', type: sql.Int, default: 0 },
            { name: 'ten_nhan_vien', type: sql.NVarChar(150), default: '' },
            { name: 'quan_ly_id', type: sql.Int, default: 1 },
            { name: 'ky_danh_gia', type: sql.NVarChar(100), default: '' },
            { name: 'diem', type: sql.Decimal(4, 2), default: 10 },
            { name: 'nhan_xet', type: sql.NVarChar(sql.MAX), default: '' }
        ]
    }
};

// Lấy toàn bộ dữ liệu từ SQL Server định dạng chuẩn cho Frontend
async function fetchAllDataFromSql(pool) {
    const queries = await Promise.all([
        pool.request().query('SELECT * FROM NGUOI_DUNG ORDER BY nguoi_dung_id ASC'),
        pool.request().query('SELECT * FROM DANH_MUC ORDER BY danh_muc_id ASC'),
        pool.request().query('SELECT * FROM TRUYEN ORDER BY truyen_id ASC'),
        pool.request().query('SELECT * FROM COMBO ORDER BY combo_id ASC'),
        pool.request().query('SELECT * FROM COMBO_CHITIET ORDER BY id ASC'),
        pool.request().query('SELECT * FROM FLASH_SALE ORDER BY flash_sale_id ASC'),
        pool.request().query('SELECT * FROM FLASH_SALE_SANPHAM ORDER BY id ASC'),
        pool.request().query('SELECT * FROM VOUCHER ORDER BY voucher_id ASC'),
        pool.request().query('SELECT * FROM DON_HANG ORDER BY don_hang_id DESC'),
        pool.request().query('SELECT * FROM DON_HANG_CHITIET ORDER BY ct_id ASC'),
        pool.request().query('SELECT * FROM LICH_SU_TRANG_THAI_DON ORDER BY ls_id ASC'),
        pool.request().query('SELECT * FROM DANH_GIA ORDER BY danh_gia_id DESC'),
        pool.request().query('SELECT * FROM TIN_NHAN_HO_TRO ORDER BY tin_nhan_id ASC'),
        pool.request().query('SELECT * FROM KHIEU_NAI ORDER BY khieu_nai_id DESC'),
        pool.request().query('SELECT * FROM YEU_CAU_HUY_DON ORDER BY yc_huy_id DESC'),
        pool.request().query('SELECT * FROM DOI_TRA ORDER BY doi_tra_id DESC'),
        pool.request().query('SELECT * FROM KE_HOACH_NHAP_KHO ORDER BY ke_hoach_id DESC'),
        pool.request().query('SELECT * FROM KE_HOACH_NHAP_KHO_CHITIET ORDER BY id ASC'),
        pool.request().query('SELECT * FROM BANG_GIA ORDER BY bang_gia_id ASC'),
        pool.request().query('SELECT * FROM DANH_GIA_HIEU_SUAT ORDER BY dg_hieu_suat_id DESC')
    ]);

    const users = queries[0].recordset.map(u => ({
        ...u,
        da_xac_thuc: Boolean(u.da_xac_thuc),
        diem_tich_luy: Number(u.diem_tich_luy || 0)
    }));

    const categories = queries[1].recordset;
    const books = queries[2].recordset.map(b => ({
        ...b,
        so_sao_tb: Number(b.so_sao_tb || 5)
    }));

    const comboDetails = queries[4].recordset;
    const combos = queries[3].recordset.map(c => ({
        ...c,
        danh_sach_truyen: comboDetails
            .filter(d => d.combo_id === c.combo_id)
            .map(d => d.truyen_id)
    }));

    const flashItems = queries[6].recordset;
    const flashSales = queries[5].recordset.map(f => ({
        ...f,
        san_pham: flashItems
            .filter(i => i.flash_sale_id === f.flash_sale_id)
            .map(i => ({
                truyen_id: i.truyen_id,
                gia_sale: i.gia_sale,
                so_luong_gioi_han: i.so_luong_gioi_han,
                da_ban: i.da_ban
            }))
    }));

    const vouchers = queries[7].recordset;

    const orderItems = queries[9].recordset;
    const orders = queries[8].recordset.map(o => ({
        ...o,
        san_pham: orderItems
            .filter(i => i.don_hang_id === o.don_hang_id)
            .map(i => ({
                truyen_id: i.truyen_id,
                combo_id: i.combo_id,
                ten_truyen: i.ten_truyen,
                don_gia: i.don_gia,
                so_luong: i.so_luong,
                isCombo: Boolean(i.is_combo)
            }))
    }));

    const stockDetails = queries[17].recordset;
    const stockPlans = queries[16].recordset.map(p => ({
        ...p,
        chi_tiet: stockDetails
            .filter(d => d.ke_hoach_id === p.ke_hoach_id)
            .map(d => ({
                truyen_id: d.truyen_id,
                ten_truyen: d.ten_truyen,
                so_luong_nhap: d.so_luong_nhap,
                gia_nhap_du_kien: d.gia_nhap_du_kien
            }))
    }));

    const staffReviews = queries[19].recordset.map(r => ({
        ...r,
        diem: Number(r.diem)
    }));

    return {
        NGUOI_DUNG: users,
        DANH_MUC: categories,
        TRUYEN: books,
        COMBO: combos,
        FLASH_SALE: flashSales,
        VOUCHER: vouchers,
        DON_HANG: orders,
        LICH_SU_TRANG_THAI_DON: queries[10].recordset,
        DANH_GIA: queries[11].recordset,
        TIN_NHAN_HO_TRO: queries[12].recordset,
        KHIEU_NAI: queries[13].recordset,
        YEU_CAU_HUY_DON: queries[14].recordset,
        DOI_TRA: queries[15].recordset,
        KE_HOACH_NHAP_KHO: stockPlans,
        BANG_GIA: queries[18].recordset,
        DANH_GIA_HIEU_SUAT: staffReviews
    };
}

// Đồng bộ một bảng vào SQL Server trong Transaction
async function syncTableToSql(pool, tableName, rows) {
    const def = TABLE_DEFS[tableName];
    if (!def) {
        throw new Error(`Bảng "${tableName}" không được hỗ trợ đồng bộ`);
    }

    const tx = new sql.Transaction(pool);
    await tx.begin();
    try {
        const existingRes = await new sql.Request(tx).query(`SELECT ${def.pk} AS id FROM ${tableName}`);
        const existingIds = new Set(existingRes.recordset.map(r => Number(r.id)));
        const incomingIds = new Set(rows.map(r => Number(r[def.pk])));

        // Xóa các bản ghi không còn trong mảng mới
        for (const oldId of existingIds) {
            if (!incomingIds.has(oldId)) {
                await new sql.Request(tx)
                    .input('pk', sql.Int, oldId)
                    .query(`DELETE FROM ${tableName} WHERE ${def.pk} = @pk`);
            }
        }

        const setClause = def.columns.map(c => `${c.name} = @${c.name}`).join(', ');
        const colList = [def.pk, ...def.columns.map(c => c.name)].join(', ');
        const paramList = ['@pk', ...def.columns.map(c => `@${c.name}`)].join(', ');

        // Insert hoặc Update từng bản ghi
        for (const row of rows) {
            const pkVal = Number(row[def.pk]);
            const req = new sql.Request(tx);
            req.input('pk', sql.Int, pkVal);

            for (const col of def.columns) {
                let val = row[col.name];
                if (val === undefined) val = col.default;
                if (col.type === sql.Bit) val = Boolean(val);
                req.input(col.name, col.type, val);
            }

            if (existingIds.has(pkVal)) {
                await req.query(`UPDATE ${tableName} SET ${setClause} WHERE ${def.pk} = @pk`);
            } else {
                await req.query(
                    `SET IDENTITY_INSERT ${tableName} ON; ` +
                    `INSERT INTO ${tableName} (${colList}) VALUES (${paramList}); ` +
                    `SET IDENTITY_INSERT ${tableName} OFF;`
                );
            }

            if (def.syncChildren) {
                await def.syncChildren(tx, row);
            }
        }

        await tx.commit();
    } catch (err) {
        await tx.rollback();
        throw err;
    }
}

// ================= ROUTES API =================

// Kiểm tra trạng thái kết nối SQL Server
app.get('/api/health', async (req, res) => {
    if (!dbPool) {
        await initSqlServer();
    }
    res.json({
        ok: dbStatus.connected,
        mode: dbStatus.connected ? 'sqlserver' : 'localstorage',
        server: dbStatus.server,
        database: dbStatus.database,
        error: dbStatus.error
    });
});

// Tải toàn bộ dữ liệu từ SQL Server
app.get('/api/bootstrap', async (req, res) => {
    if (!dbPool) {
        return res.status(503).json({ ok: false, error: dbStatus.error || 'Chưa kết nối được SQL Server' });
    }
    try {
        const data = await fetchAllDataFromSql(dbPool);
        res.json({ ok: true, data });
    } catch (err) {
        console.error('Lỗi /api/bootstrap:', err);
        res.status(500).json({ ok: false, error: err.message });
    }
});

// Đồng bộ dữ liệu của 1 bảng lên SQL Server
app.put('/api/tables/:table', async (req, res) => {
    if (!dbPool) {
        return res.status(503).json({ ok: false, error: dbStatus.error || 'Chưa kết nối được SQL Server' });
    }
    const tableName = req.params.table;
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : null;
    if (!rows) {
        return res.status(400).json({ ok: false, error: 'Dữ liệu gửi lên không hợp lệ (cần mảng rows)' });
    }
    if (!TABLE_DEFS[tableName]) {
        return res.json({ ok: true, skipped: true });
    }

    try {
        await syncTableToSql(dbPool, tableName, rows);
        res.json({ ok: true, table: tableName, count: rows.length });
    } catch (err) {
        console.error(`Lỗi đồng bộ bảng ${tableName}:`, err);
        res.status(500).json({ ok: false, error: err.message });
    }
});

// Khôi phục dữ liệu mẫu ban đầu trong SQL Server
app.post('/api/reset', async (req, res) => {
    if (!dbPool) {
        return res.status(503).json({ ok: false, error: dbStatus.error || 'Chưa kết nối được SQL Server' });
    }
    try {
        await executeSqlScript(dbPool, true);
        const data = await fetchAllDataFromSql(dbPool);
        res.json({ ok: true, data });
    } catch (err) {
        console.error('Lỗi /api/reset:', err);
        res.status(500).json({ ok: false, error: err.message });
    }
});

// ================= KHỞI ĐỘNG SERVER =================
app.listen(PORT, async () => {
    console.log('========================================================');
    console.log('  MANGA STORE SERVER (NODE.JS + SQL SERVER)');
    console.log(`  Storefront: http://localhost:${PORT}/`);
    console.log(`  Admin Panel: http://localhost:${PORT}/admin.html`);
    console.log('========================================================');
    await initSqlServer();
});
