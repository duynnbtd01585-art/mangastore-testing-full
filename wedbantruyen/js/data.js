/**
 * HỆ THỐNG CƠ SỞ DỮ LIỆU WEBSITE BÁN TRUYỆN GIẤY
 * Được xây dựng dựa trên sơ đồ ERD & Use Case Nhóm 11
 * Lưu trữ đồng bộ qua LocalStorage với đầy đủ dữ liệu mẫu khởi tạo.
 */

const STORAGE_KEY_PREFIX = 'MANGA_STORE_';

// Dữ liệu mẫu khởi tạo (Seed Data)
const INITIAL_DATA = {
    // 1. NGƯỜI DÙNG (Phân quyền 4 vai trò theo ERD)
    NGUOI_DUNG: [
        {
            nguoi_dung_id: 1,
            ten_dang_nhap: 'admin',
            email: 'baoduy.admin@mangastore.vn',
            mat_khau_hash: 'admin123',
            ho_ten: 'Nguyễn Ngọc Bảo Duy',
            so_dien_thoai: '0935465457',
            dia_chi: 'Đà Nẵng',
            vai_tro: 'QUAN_LY', // QUAN_LY, NV_NOI_DUNG, NV_CSKH, KHACH_HANG
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 0,
            ngay_tao: '2026-01-01 08:00:00'
        },
        {
            nguoi_dung_id: 2,
            ten_dang_nhap: 'noidung',
            email: 'baoduy.noidung@mangastore.vn',
            mat_khau_hash: '123456',
            ho_ten: 'Nguyễn Ngọc Bảo Duy (NV Nội dung)',
            so_dien_thoai: '0912345678',
            dia_chi: 'Quận Cầu Giấy, Hà Nội',
            vai_tro: 'NV_NOI_DUNG',
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 0,
            ngay_tao: '2026-01-10 09:30:00'
        },
        {
            nguoi_dung_id: 3,
            ten_dang_nhap: 'cskh',
            email: 'duy.nguyen@mangastore.vn',
            mat_khau_hash: '123456',
            ho_ten: 'Nguyễn Ngọc Bảo Duy (NV CSKH & Đơn hàng)',
            so_dien_thoai: '0923456789',
            dia_chi: 'Quận Hải Châu, Đà Nẵng',
            vai_tro: 'NV_CSKH',
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 0,
            ngay_tao: '2026-01-15 10:00:00'
        },
        {
            nguoi_dung_id: 4,
            ten_dang_nhap: 'khachhang1',
            email: 'an.nguyen@gmail.com',
            mat_khau_hash: '123456',
            ho_ten: 'Nguyễn Văn An',
            so_dien_thoai: '0987654321',
            dia_chi: '123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
            vai_tro: 'KHACH_HANG',
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 85, // Hạng Bạc (50 - 149 điểm)
            ngay_tao: '2026-02-01 14:20:00'
        },
        {
            nguoi_dung_id: 5,
            ten_dang_nhap: 'khachhang2',
            email: 'binh.tran@gmail.com',
            mat_khau_hash: '123456',
            ho_ten: 'Trần Thị Bình',
            so_dien_thoai: '0978112233',
            dia_chi: '456 Phố Huế, Quận Hai Bà Trưng, Hà Nội',
            vai_tro: 'KHACH_HANG',
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 190, // Hạng Vàng (150+ điểm)
            ngay_tao: '2026-02-05 16:45:00'
        }
    ],

    // 2. DANH MỤC TRUYỆN
    DANH_MUC: [
        { danh_muc_id: 1, ten_danh_muc: 'Shonen - Hành động / Phiêu lưu', mo_ta: 'Truyện tranh phiêu lưu, chiến đấu, tình bạn nhiệt huyết', danh_muc_cha_id: null },
        { danh_muc_id: 2, ten_danh_muc: 'Trinh thám & Ly kỳ (Mystery)', mo_ta: 'Phá án, suy luận, đấu trí kịch tính', danh_muc_cha_id: null },
        { danh_muc_id: 3, ten_danh_muc: 'Hài hước - Gia đình (Comedy)', mo_ta: 'Tiếng cười sảng khoái, tình cảm gia đình ấm áp', danh_muc_cha_id: null },
        { danh_muc_id: 4, ten_danh_muc: 'Học đường - Tình cảm (Slice of Life)', mo_ta: 'Tuổi thanh xuân, đời sống thường nhật', danh_muc_cha_id: null },
        { danh_muc_id: 5, ten_danh_muc: 'Siêu nhiên & Dark Fantasy', mo_ta: 'Thế giới huyền bí, ma thuật, bóng tối', danh_muc_cha_id: null },
        { danh_muc_id: 6, ten_danh_muc: 'Light Novel & Truyện chữ có tranh', mo_ta: 'Tiểu thuyết minh họa phong cách Nhật Bản', danh_muc_cha_id: null }
    ],

    // 3. TRUYỆN (Sách truyện giấy)
    TRUYEN: [
        {
            truyen_id: 1,
            ten_truyen: 'One Piece - Tập 105: Giấc Mơ Của Luffy',
            tac_gia: 'Eiichiro Oda',
            danh_muc_id: 1,
            mo_ta: 'Trận chiến nghẹt thở tại đảo Wano khép lại mở ra một kỷ nguyên mới. Luffy Thức tỉnh trái Zoan thần thoại Nika và chính thức trở thành Tứ Hoàng! Cùng khám phá giấc mơ vĩ đại của cậu bé mũ rơm trong tập truyện đặc biệt này.',
            anh_bia: 'images/one_piece.jpg',
            gia_hien_tai: 35000,
            gia_goc: 45000,
            so_luong_ton: 120,
            trang_thai: 'DANG_BAN', // DANG_BAN, HET_HANG, TAM_NGUNG
            so_sao_tb: 4.9,
            so_danh_gia: 258,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-10 10:00:00'
        },
        {
            truyen_id: 2,
            ten_truyen: 'Thám Tử Lừng Danh Conan - Tập 103',
            tac_gia: 'Gosho Aoyama',
            danh_muc_id: 2,
            mo_ta: 'Bí ẩn về thành viên cốt cán RUM của Tổ chức Áo Đen dần lộ diện. Những cuộc chạm trán đầy kịch tính giữa Conan, Amuro Toru và Akai Shuichi tại khách sạn bí ẩn cùng vụ án mạng hóc búa chưa từng có.',
            anh_bia: 'images/conan.jpg',
            gia_hien_tai: 30000,
            gia_goc: 35000,
            so_luong_ton: 85,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 194,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-12 11:20:00'
        },
        {
            truyen_id: 3,
            ten_truyen: 'Thanh Gươm Diệt Quỷ (Kimetsu no Yaiba) - Tập 1: Tàn Khốc',
            tac_gia: 'Koyoharu Gotouge',
            danh_muc_id: 1,
            mo_ta: 'Thời kỳ Taisho, cậu bé bán than Tanjiro hiền lành phải chứng kiến cả gia đình bị quỷ sát hại dã man, người em gái Nezuko hóa thành quỷ. Khởi đầu hành trình cầm kiếm gia nhập Sát Quỷ Đoàn để tìm thuốc giải cứu em gái.',
            anh_bia: 'images/kimetsu.jpg',
            gia_hien_tai: 35000,
            gia_goc: 45000,
            so_luong_ton: 95,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 520,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-15 14:00:00'
        },
        {
            truyen_id: 4,
            ten_truyen: 'Jujutsu Kaisen - Chú Thuật Hồi Chiến - Tập 20',
            tac_gia: 'Gege Akutami',
            danh_muc_id: 5,
            mo_ta: 'Tử Diệt Hồi Du bước vào giai đoạn đẫm máu. Yuji Itadori và Megumi Fushiguro dốc toàn lực thâm nhập vào các kết giới nhằm giải cứu thầy Gojo Satoru và ngăn chặn âm mưu thâm hiểm của Kenjaku.',
            anh_bia: 'images/jujutsu_kaisen.jpg',
            gia_hien_tai: 38000,
            gia_goc: 45000,
            so_luong_ton: 65,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.7,
            so_danh_gia: 167,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-18 16:30:00'
        },
        {
            truyen_id: 5,
            ten_truyen: 'Spy x Family - Gia Đình Điệp Viên - Tập 1',
            tac_gia: 'Tatsuya Endo',
            danh_muc_id: 3,
            mo_ta: 'Điệp viên huyền thoại Twilight nhận nhiệm vụ tối mật Chiến dịch Strix. Để thâm nhập vào giới thượng lưu, anh lập một gia đình giả với người vợ sát thủ Yor và cô con gái nuôi Anya có năng lực ngoại cảm đọc suy nghĩ!',
            anh_bia: 'images/spy_family.jpg',
            gia_hien_tai: 35000,
            gia_goc: 40000,
            so_luong_ton: 150,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 420,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-20 09:15:00'
        },
        {
            truyen_id: 6,
            ten_truyen: 'Doraemon - Chú Mèo Máy Đến Từ Tương Lai - Tập 1',
            tac_gia: 'Fujiko F. Fujio',
            danh_muc_id: 3,
            mo_ta: 'Bản in màu bìa xanh kinh điển của NXB Kim Đồng. Chú mèo máy thông minh Doraemon chui ra từ ngăn kéo bàn học của cậu bé Nobita hậu đậu cùng chiếc túi thần kỳ chứa hàng ngàn bảo bối của thế kỷ 22 mở ra thế giới tuổi thơ kỳ diệu.',
            anh_bia: 'images/doraemon_classic.jpg',
            gia_hien_tai: 30000,
            gia_goc: 35000,
            so_luong_ton: 180,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 520,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-22 13:40:00'
        },
        {
            truyen_id: 7,
            ten_truyen: 'Attack on Titan - Đại Chiến Titan - Tập 1',
            tac_gia: 'Hajime Isayama',
            danh_muc_id: 5,
            mo_ta: 'Trăm năm sống sau ba bức tường kiên cố, nhân loại bàng hoàng khi Titan Khổng Lồ cao 60m phá tan thành Maria. Cậu bé Eren Yeager thề sẽ quét sạch toàn bộ loài Titan khỏi mặt đất để giành lại tự do.',
            anh_bia: 'images/attack_on_titan.jpg',
            gia_hien_tai: 38000,
            gia_goc: 45000,
            so_luong_ton: 85,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 395,
            nguoi_tao_id: 2,
            ngay_tao: '2026-01-25 10:00:00'
        },
        {
            truyen_id: 8,
            ten_truyen: 'Dragon Ball Super - 7 Viên Ngọc Rồng Siêu Cấp - Tập 1',
            tac_gia: 'Akira Toriyama & Toyotarou',
            danh_muc_id: 1,
            mo_ta: 'Sau trận đại chiến với Ma Nhân Buu, Thần Hủy Diệt Beerus thức tỉnh khỏi giấc ngủ dài đi tìm Siêu Saiyan Thần. Son Goku và các chiến binh Z tiếp tục vượt qua giới hạn của vũ trụ!',
            anh_bia: 'images/dragon_ball_super.jpg',
            gia_hien_tai: 35000,
            gia_goc: 42000,
            so_luong_ton: 110,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 290,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-01 11:00:00'
        },
        {
            truyen_id: 9,
            ten_truyen: 'Blue Lock - Tiền Đạo Số 1 - Tập 15',
            tac_gia: 'Muneyuki Kaneshiro',
            danh_muc_id: 4,
            mo_ta: 'Dự án đào tạo tiền đạo ích kỷ bậc nhất Nhật Bản. Isagi Yoichi tiếp tục tiến hóa nhãn quan không gian để đối đầu với các tuyển thủ quốc tế trong trận chiến nảy lửa.',
            anh_bia: 'images/blue_lock.jpg',
            gia_hien_tai: 36000,
            gia_goc: 42000,
            so_luong_ton: 90,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 135,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-02 14:10:00'
        },
        {
            truyen_id: 10,
            ten_truyen: 'Chainsaw Man - Người Cưa - Tập 12',
            tac_gia: 'Tatsuki Fujimoto',
            danh_muc_id: 5,
            mo_ta: 'Phần 2 mở đầu với nữ sinh trung học Asa Mitaka và Quỷ Chiến Tranh Yoru. Những diễn biến điên rồ, bất ngờ và phong cách kể chuyện độc nhất vô nhị của Fujimoto.',
            anh_bia: 'images/chainsaw_man.jpg',
            gia_hien_tai: 38000,
            gia_goc: 45000,
            so_luong_ton: 60,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 215,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-03 15:40:00'
        },
        {
            truyen_id: 11,
            ten_truyen: 'Tokyo Revengers - Tập 28: Trận Chiến Cuối Cùng',
            tac_gia: 'Ken Wakui',
            danh_muc_id: 1,
            mo_ta: 'Takemichi quay về quá khứ một lần nữa để đối mặt với bản ngã bóng tối của Mikey. Liệu cậu có thể viết lại tương lai và cứu vãn tất cả những người đồng đội thân yêu?',
            anh_bia: 'images/tokyo_revengers.jpg',
            gia_hien_tai: 35000,
            gia_goc: 40000,
            so_luong_ton: 8, // Tồn kho thấp
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.6,
            so_danh_gia: 98,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-05 09:30:00'
        },
        {
            truyen_id: 12,
            ten_truyen: 'Sword Art Online - Light Novel - Tập 25: Unital Ring IV',
            tac_gia: 'Reki Kawahara',
            danh_muc_id: 6,
            mo_ta: 'Tất cả các thế giới VRMMO bị sáp nhập vào một thế giới sinh tồn tàn khốc Unital Ring. Kirito, Asuna cùng bạn bè phải bắt đầu lại từ con số 0 để bảo vệ Log House.',
            anh_bia: 'images/sword_art_online.jpg',
            gia_hien_tai: 85000,
            gia_goc: 105000,
            so_luong_ton: 40,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 180,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-06 11:20:00'
        },
        {
            truyen_id: 13,
            ten_truyen: 'Naruto - Cửu Vĩ Hồ Ly - Tập 1',
            tac_gia: 'Masashi Kishimoto',
            danh_muc_id: 1,
            mo_ta: 'Cậu bé mồ côi mang trong mình phong ấn Cửu Vĩ Hồ Ly bị dân làng Konoha xa lánh. Với ý chí sắt đá không bao giờ bỏ cuộc, Uzumaki Naruto quyết tâm rèn luyện để trở thành Hokage vĩ đại nhất.',
            anh_bia: 'images/naruto.jpg',
            gia_hien_tai: 32000,
            gia_goc: 40000,
            so_luong_ton: 140,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 620,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 08:30:00'
        },
        {
            truyen_id: 14,
            ten_truyen: 'Death Note - Cuốn Sổ Tử Thần - Tập 1',
            tac_gia: 'Tsugumi Ohba & Takeshi Obata',
            danh_muc_id: 2,
            mo_ta: 'Thiên tài trung học Yagami Raito tình cờ nhặt được cuốn sổ của Tử thần Ryuk. Bất cứ ai bị viết tên vào cuốn sổ đều sẽ chết. Cuộc đấu trí lịch sử giữa Kira và thám tử huyền thoại L chính thức bùng nổ.',
            anh_bia: 'images/death_note.jpg',
            gia_hien_tai: 42000,
            gia_goc: 50000,
            so_luong_ton: 80,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 440,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 09:15:00'
        },
        {
            truyen_id: 15,
            ten_truyen: 'Shin - Cậu Bé Bút Chì - Tuyển Tập Vui Nhộn',
            tac_gia: 'Yoshito Usui',
            danh_muc_id: 3,
            mo_ta: 'Những mẩu chuyện thường nhật hài hước, dí dỏm và nghịch ngợm của cậu bé 5 tuổi Nohara Shinnosuke cùng gia đình, bạn bè lớp Hoa Hướng Dương và chú cún Bạch Tuyết.',
            anh_bia: 'images/shin.jpg',
            gia_hien_tai: 28000,
            gia_goc: 35000,
            so_luong_ton: 130,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 310,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 10:00:00'
        },
        {
            truyen_id: 16,
            ten_truyen: 'Học Viện Siêu Anh Hùng (My Hero Academia) - Tập 1',
            tac_gia: 'Kohei Horikoshi',
            danh_muc_id: 1,
            mo_ta: 'Trong một thế giới mà 80% dân số sở hữu siêu năng lực Kosei, cậu bé Midoriya Izuku sinh ra hoàn toàn vô năng. Nhưng cuộc gặp gỡ định mệnh với Biểu tượng Hòa bình All Might đã trao cho cậu cơ hội trở thành anh hùng.',
            anh_bia: 'images/my_hero_academia.jpg',
            gia_hien_tai: 35000,
            gia_goc: 42000,
            so_luong_ton: 95,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 275,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 11:20:00'
        },
        {
            truyen_id: 17,
            ten_truyen: 'Slam Dunk - Cao Thủ Bóng Rổ - Tập 1',
            tac_gia: 'Takehiko Inoue',
            danh_muc_id: 4,
            mo_ta: 'Bộ truyện thể thao huyền thoại bậc nhất mọi thời đại. Chàng đầu gấu tóc đỏ Sakuragi Hanamichi vì muốn cưa cẩm cô bạn Haruko mà gia nhập đội bóng rổ trường trung học Shohoku.',
            anh_bia: 'images/slam_dunk.jpg',
            gia_hien_tai: 40000,
            gia_goc: 48000,
            so_luong_ton: 110,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 540,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 13:40:00'
        },
        {
            truyen_id: 18,
            ten_truyen: 'Hunter x Hunter - Thợ Săn Tí Hon - Tập 1',
            tac_gia: 'Yoshihiro Togashi',
            danh_muc_id: 1,
            mo_ta: 'Cậu bé Gon Freecss rời đảo Cá Voi tham gia kỳ thi Thợ Săn khắc nghiệt để tìm kiếm người cha Ging Freecss huyền thoại. Cùng với Killua, Kurapika và Leorio đối đầu với muôn vàn cạm bẫy.',
            anh_bia: 'images/hunter_x_hunter.jpg',
            gia_hien_tai: 35000,
            gia_goc: 42000,
            so_luong_ton: 85,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 380,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 14:15:00'
        },
        {
            truyen_id: 19,
            ten_truyen: 'Oshi no Ko - Dưới Ánh Hào Quang - Tập 1',
            tac_gia: 'Aka Akasaka & Mengo Yokoyari',
            danh_muc_id: 5,
            mo_ta: 'Mặt tối đằng sau ánh đèn sân khấu hào nhoáng của giới giải trí showbiz Nhật Bản. Bác sĩ sản khoa Goro tái sinh thành con trai của nữ thần tượng idol Hoshino Ai và hành trình tìm ra bí mật đen tối.',
            anh_bia: 'images/oshi_no_ko.jpg',
            gia_hien_tai: 45000,
            gia_goc: 55000,
            so_luong_ton: 70,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 320,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 15:00:00'
        },
        {
            truyen_id: 20,
            ten_truyen: 'Bleach - Sứ Mạng Thần Chết - Tập 1',
            tac_gia: 'Tite Kubo',
            danh_muc_id: 1,
            mo_ta: 'Kurosaki Ichigo nam sinh trung học có khả năng nhìn thấy linh hồn. Định mệnh đưa cậu gặp Shinigami Kuchiki Rukia và tiếp nhận sức mạnh Thần Chết để bảo vệ người thân khỏi những ác linh Hollow.',
            anh_bia: 'images/bleach.jpg',
            gia_hien_tai: 35000,
            gia_goc: 42000,
            so_luong_ton: 90,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 295,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 15:30:00'
        },
        {
            truyen_id: 21,
            ten_truyen: 'Haikyuu!! - Vua Bóng Chuyền - Tập 1',
            tac_gia: 'Haruichi Furudate',
            danh_muc_id: 4,
            mo_ta: 'Cậu học sinh có vóc dáng nhỏ bé Hinata Shoyo đam mê bóng chuyền mãnh liệt gia nhập đội Karasuno, bất ngờ chung đội với kỳ phùng địch thủ Kageyama Tobio tạo nên cặp đôi đòn nhanh kỳ tài.',
            anh_bia: 'images/haikyuu.jpg',
            gia_hien_tai: 36000,
            gia_goc: 42000,
            so_luong_ton: 105,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 360,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 16:00:00'
        },
        {
            truyen_id: 22,
            ten_truyen: 'Solo Leveling - Tôi Thăng Cấp Một Mình - Tập 1 (Bản Màu)',
            tac_gia: 'Chugong & DUBU',
            danh_muc_id: 5,
            mo_ta: 'Siêu phẩm Manhwa làm chao đảo thế giới. Thợ săn hạng E yếu nhất loài người Sung Jin-Woo bước vào hầm ngục kép sinh tử và nhận được hệ thống nhiệm vụ bí ẩn, từng bước thăng cấp thành Chúa Tể Bóng Tối vô địch.',
            anh_bia: 'images/solo_leveling.jpg',
            gia_hien_tai: 95000,
            gia_goc: 120000,
            so_luong_ton: 60,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 680,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-08 16:30:00'
        },
        {
            truyen_id: 23,
            ten_truyen: 'Fullmetal Alchemist - Cang Giả Kim Thuật Sư - Tập 1',
            tac_gia: 'Hiromu Arakawa',
            danh_muc_id: 1,
            mo_ta: 'Hai anh em Edward và Alphonse Elric trải qua nghi lễ giả kim sai lầm, bắt đầu hành trình tìm Đá Triết Học để lấy lại thân thể đã mất. Siêu phẩm không thể bỏ qua.',
            anh_bia: 'images/fullmetal_alchemist.jpg',
            gia_hien_tai: 48000,
            gia_goc: 65000,
            so_luong_ton: 85,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 920,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-10 09:00:00'
        },
        {
            truyen_id: 24,
            ten_truyen: 'Vinland Saga - Vùng Đất Hứa - Tập 1',
            tac_gia: 'Makoto Yukimura',
            danh_muc_id: 1,
            mo_ta: 'Hành trình của Thorfinn - chiến binh Viking trên con đường báo thù và tìm kiếm miền đất hoà bình Vinland. Manga lịch sử sử thi đỉnh cao.',
            anh_bia: 'images/vinland_saga.jpg',
            gia_hien_tai: 55000,
            gia_goc: 70000,
            so_luong_ton: 40,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 756,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-11 10:00:00'
        },
        {
            truyen_id: 25,
            ten_truyen: 'Berserk - Gã Lính Đánh Thuê - Tập 1',
            tac_gia: 'Kentaro Miura',
            danh_muc_id: 5,
            mo_ta: 'Guts - chiến binh đơn độc mang thanh kiếm khổng lồ, chiến đấu giữa thế giới đen tối đầy quái vật và số phận tàn khốc. Kiệt tác manga dark fantasy.',
            anh_bia: 'images/berserk.jpg',
            gia_hien_tai: 65000,
            gia_goc: 80000,
            so_luong_ton: 30,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 1240,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-12 11:00:00'
        },
        {
            truyen_id: 26,
            ten_truyen: 'Mob Psycho 100 - Nhân Vật Thứ 100 - Tập 1',
            tac_gia: 'ONE',
            danh_muc_id: 1,
            mo_ta: 'Kageyama Shigeo - cậu bé ngoại hình bình thường nhưng sở hữu sức mạnh tâm linh cực mạnh. Từ tác giả One Punch Man - siêu hài hước và cảm động.',
            anh_bia: 'images/mob_psycho.jpg',
            gia_hien_tai: 42000,
            gia_goc: 55000,
            so_luong_ton: 70,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 834,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-13 09:30:00'
        },
        {
            truyen_id: 27,
            ten_truyen: 'One Punch Man - Anh Hùng Một Đấm - Tập 1',
            tac_gia: 'ONE & Yusuke Murata',
            danh_muc_id: 1,
            mo_ta: 'Saitama - anh hùng có thể tiêu diệt mọi kẻ thù chỉ bằng một cú đấm, nhưng lại cảm thấy cuộc sống thiếu ý nghĩa. Hài hước và hành động mãn nhãn.',
            anh_bia: 'images/one_punch_man.jpg',
            gia_hien_tai: 45000,
            gia_goc: 60000,
            so_luong_ton: 100,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 1560,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-14 10:00:00'
        },
        {
            truyen_id: 28,
            ten_truyen: 'Initial D - Vua Đường Đèo - Tập 1',
            tac_gia: 'Shuichi Shigeno',
            danh_muc_id: 2,
            mo_ta: 'Takumi Fujiwara - cậu giao hàng tofu bằng AE86 trở thành huyền thoại đường đèo. Manga đua xe kinh điển thập niên 90 không thể thiếu trong tủ sách.',
            anh_bia: 'images/initial_d.jpg',
            gia_hien_tai: 38000,
            gia_goc: 50000,
            so_luong_ton: 55,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.7,
            so_danh_gia: 678,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-15 11:00:00'
        },
        {
            truyen_id: 29,
            ten_truyen: 'Monster - Quái Nhân - Tập 1',
            tac_gia: 'Naoki Urasawa',
            danh_muc_id: 2,
            mo_ta: 'Bác sĩ Tenma cứu sống một đứa trẻ, nhưng đứa trẻ đó lớn lên trở thành kẻ sát nhân hàng loạt. Thriller tâm lý đỉnh cao của Naoki Urasawa.',
            anh_bia: 'images/monster.jpg',
            gia_hien_tai: 55000,
            gia_goc: 70000,
            so_luong_ton: 35,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 890,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-16 09:00:00'
        },
        {
            truyen_id: 30,
            ten_truyen: 'Yu Yu Hakusho - Linh Hồn Chiến Binh - Tập 1',
            tac_gia: 'Yoshihiro Togashi',
            danh_muc_id: 1,
            mo_ta: 'Yusuke Urameshi - tên du côn chết bất ngờ rồi trở thành thám tử thế giới tâm linh. Manga kinh điển thập niên 90 đầy chiến đấu và tình cảm.',
            anh_bia: 'images/yu_yu_hakusho.jpg',
            gia_hien_tai: 38000,
            gia_goc: 48000,
            so_luong_ton: 65,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 756,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-17 10:00:00'
        },
        {
            truyen_id: 31,
            ten_truyen: 'Fairy Tail - Hội Pháp Sư - Tập 1',
            tac_gia: 'Hiro Mashima',
            danh_muc_id: 1,
            mo_ta: 'Natsu Dragneel cùng các đồng đội trong hội pháp sư Fairy Tail phiêu lưu khắp vương quốc Fiore. Manga fantasy hành động sôi động và cảm động.',
            anh_bia: 'images/fairy_tail.jpg',
            gia_hien_tai: 40000,
            gia_goc: 52000,
            so_luong_ton: 90,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.6,
            so_danh_gia: 1024,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-18 11:00:00'
        },
        {
            truyen_id: 32,
            ten_truyen: 'Black Clover - Pháp Sư Không Phép - Tập 1',
            tac_gia: 'Yuki Tabata',
            danh_muc_id: 1,
            mo_ta: 'Asta - cậu bé không có ma pháp nhưng quyết tâm trở thành Pháp Hoàng vĩ đại nhất. Manga đầy năng lượng và tinh thần không bỏ cuộc.',
            anh_bia: 'images/black_clover.jpg',
            gia_hien_tai: 38000,
            gia_goc: 48000,
            so_luong_ton: 75,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.5,
            so_danh_gia: 867,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-19 09:00:00'
        },
        {
            truyen_id: 33,
            ten_truyen: 'Kingdom - Vương Giả Thiên Hạ - Tập 1',
            tac_gia: 'Yasuhisa Hara',
            danh_muc_id: 1,
            mo_ta: 'Shin - cậu bé nô lệ mơ ước trở thành Đại Tướng Quân vĩ đại nhất thiên hạ trong thời Chiến Quốc Trung Hoa. Manga chiến thuật sử thi hào hùng.',
            anh_bia: 'images/kingdom.jpg',
            gia_hien_tai: 50000,
            gia_goc: 65000,
            so_luong_ton: 45,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 945,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-20 10:00:00'
        },
        {
            truyen_id: 34,
            ten_truyen: 'Vagabond - Lãng Nhân - Tập 1',
            tac_gia: 'Takehiko Inoue',
            danh_muc_id: 1,
            mo_ta: 'Hành trình của Miyamoto Musashi - kiếm sĩ huyền thoại Nhật Bản trên con đường tìm kiếm sức mạnh tối thượng và ý nghĩa của cuộc đời.',
            anh_bia: 'images/vagabond.jpg',
            gia_hien_tai: 65000,
            gia_goc: 80000,
            so_luong_ton: 25,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 1120,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-21 11:00:00'
        },
        {
            truyen_id: 35,
            ten_truyen: 'Kaguya-sama: Love Is War - Thần Chú Tình Yêu - Tập 1',
            tac_gia: 'Aka Akasaka',
            danh_muc_id: 3,
            mo_ta: 'Hai thiên tài học sinh hội đồng sinh viên - Miyuki và Kaguya - đều thích nhau nhưng không ai chịu tỏ tình trước. Cuộc chiến tâm lý hài hước và dễ thương.',
            anh_bia: 'images/kaguya_sama.jpg',
            gia_hien_tai: 38000,
            gia_goc: 50000,
            so_luong_ton: 80,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 1340,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-22 09:00:00'
        },
        {
            truyen_id: 36,
            ten_truyen: 'Quintessential Quintuplets - Vợ Tôi Là Ngũ Linh - Tập 1',
            tac_gia: 'Negi Haruba',
            danh_muc_id: 3,
            mo_ta: 'Fuutarou được thuê dạy kèm cho năm cô gái sinh đôi đều ghét học. Manga harem lãng mạn với twist kết thúc bất ngờ làm lay động hàng triệu trái tim.',
            anh_bia: 'images/quintessential.jpg',
            gia_hien_tai: 40000,
            gia_goc: 52000,
            so_luong_ton: 70,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 1180,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-23 10:00:00'
        },
        {
            truyen_id: 37,
            ten_truyen: 'Rent-a-Girlfriend - Thuê Bạn Gái - Tập 1',
            tac_gia: 'Reiji Miyajima',
            danh_muc_id: 3,
            mo_ta: 'Kazuya thuê Chizuru làm bạn gái qua app, nhưng mọi chuyện trở nên phức tạp hơn khi họ thực sự bắt đầu có cảm xúc. Manga tình cảm học đường ngọt ngào.',
            anh_bia: 'images/rent_girlfriend.jpg',
            gia_hien_tai: 38000,
            gia_goc: 48000,
            so_luong_ton: 85,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.4,
            so_danh_gia: 876,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-24 11:00:00'
        },
        {
            truyen_id: 38,
            ten_truyen: 'Mashle: Magic and Muscles - Pháp Lực Cơ Bắp - Tập 1',
            tac_gia: 'Hajime Kōmoto',
            danh_muc_id: 1,
            mo_ta: 'Mash Burnedead - không có ma pháp nhưng bù lại cơ bắp trâu bò - quyết tâm vào học viện pháp thuật và thống trị bằng sức mạnh thể chất. Hài hước cực mạnh!',
            anh_bia: 'images/mashle.jpg',
            gia_hien_tai: 38000,
            gia_goc: 48000,
            so_luong_ton: 90,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.7,
            so_danh_gia: 756,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-25 09:00:00'
        },
        {
            truyen_id: 39,
            ten_truyen: 'Dandadan - Siêu Nhiên Và Tình Yêu - Tập 1',
            tac_gia: 'Yukinobu Tatsu',
            danh_muc_id: 5,
            mo_ta: 'Momo và Ken - hai học sinh kéo nhau vào thế giới UFO và ma quái, vừa chiến đấu với siêu nhiên vừa vô tình nảy sinh tình cảm. Manga hot nhất hiện tại!',
            anh_bia: 'images/dandadan.jpg',
            gia_hien_tai: 42000,
            gia_goc: 55000,
            so_luong_ton: 60,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.9,
            so_danh_gia: 987,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-26 10:00:00'
        },
        {
            truyen_id: 40,
            ten_truyen: 'Wind Breaker - Phong Trào Đường Phố - Tập 1',
            tac_gia: 'Nii Satoru',
            danh_muc_id: 1,
            mo_ta: 'Haruka Sakura chuyển đến trường toàn những tên đầu gấu bảo vệ thị trấn. Manga đường phố hành động sôi động với tình nghĩa huynh đệ ấm lòng.',
            anh_bia: 'images/wind_breaker.jpg',
            gia_hien_tai: 38000,
            gia_goc: 48000,
            so_luong_ton: 75,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 654,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-27 11:00:00'
        },
        {
            truyen_id: 41,
            ten_truyen: 'Kaiju No. 8 - Quái Thú Số 8 - Tập 1',
            tac_gia: 'Naoya Matsumoto',
            danh_muc_id: 1,
            mo_ta: 'Kafka Hibino biến thành Kaiju (quái thú) nhưng vẫn ước mơ gia nhập lực lượng phòng thủ tiêu diệt Kaiju. Manga hành động bùng nổ được chuyển thể anime hot.',
            anh_bia: 'images/kaiju_no_8.jpg',
            gia_hien_tai: 40000,
            gia_goc: 52000,
            so_luong_ton: 80,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 4.8,
            so_danh_gia: 889,
            nguoi_tao_id: 2,
            ngay_tao: '2026-02-28 09:00:00'
        },
        {
            truyen_id: 42,
            ten_truyen: 'Vagabond - Lãng Nhân Nước Việt - Tập Đặc Biệt (Phiên Bản Màu)',
            tac_gia: 'Takehiko Inoue',
            danh_muc_id: 1,
            mo_ta: 'Phiên bản màu đặc biệt của Vagabond - hành trình của Miyamoto Musashi với tranh vẽ màu cực kỳ tinh tế. Món quà hoàn hảo cho người yêu manga nghệ thuật.',
            anh_bia: 'images/vagabond.jpg',
            gia_hien_tai: 120000,
            gia_goc: 150000,
            so_luong_ton: 10,
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 234,
            nguoi_tao_id: 2,
            ngay_tao: '2026-03-01 10:00:00'
        }
    ],

    // 4. CHƯƠNG (Phục vụ chức năng Đọc thử theo Use Case & Activity Diagram)
    CHUONG: [
        {
            chuong_id: 1,
            truyen_id: 1,
            so_chuong: 1056,
            tieu_de: 'Chương 1056: Cross Guild Hội Tụ',
            noi_dung: `[BÌNH MINH TRÊN ĐẢO WANO - TIỆC RƯỢU MỪNG THẮNG LỢI]
Sau trận chiến khốc liệt kéo dài, lâu đài Oden rộn ràng tiếng ca hát của người dân Wano quốc.
Luffy cầm tảng thịt lớn cười ha hả: "Mọi người ăn no chưa? Biển khơi đang vẫy gọi chúng ta rồi đó!"
Zoro vừa nhấp chén rượu vừa mỉm cười: "Ba ngày nữa tàu Thousand Sunny sẽ sẵn sàng hạ thủy."
Trong lúc đó, tờ báo Kinh tế Thế giới rơi xuống từ mỏ chim bồ câu.
Nami mở to mắt kinh ngạc:
- "Mọi người lại đây nhìn này! Tờ truy nã mới... Buggy trở thành Tứ Hoàng, đồng thời thành lập tổ chức săn Tiền thưởng Hải quân có tên Cross Guild với sự gia nhập của Crocodile và Hawkeye Mihawk!!"
Cả băng Mũ Rơm hét toáng lên: "CÁI GÌI!!?? TÊN BUGGY HỀ ĐÓ LÀM THẾ NÀO MÀ DÁM...!!??"`,
            cho_doc_thu: true,
            ngay_dang: '2026-01-10 10:30:00'
        },
        {
            chuong_id: 2,
            truyen_id: 1,
            so_chuong: 1057,
            tieu_de: 'Chương 1057: Khúc Khải Hoàn Hạ Màn',
            noi_dung: `[BẾN CẢNG TOKO - GIÂY PHÚT TẠM BIỆT]
Momonosuke trong hình dạng rồng khổng lồ cùng Kinemon lao như bay về phía bờ biển.
"Luffy! Chờ ta đã! Ngươi định rời đi mà không nói lời từ biệt sao!?"
Luffy quay đầu lại, giơ cao lá cờ hải tặc băng Mũ Rơm trao cho Momonosuke:
- "Momo, hãy cắm lá cờ này lên nóc kinh thành Wano! Bất cứ kẻ nào dám động tới các cậu, tức là đang khiêu chiến với Tứ Hoàng Monkey D. Luffy này!"
Momonosuke rơi nước mắt gật đầu thật mạnh.
Con tàu Thousand Sunny lướt sóng thẳng tiến ra đại dương mênh mông...`,
            cho_doc_thu: true,
            ngay_dang: '2026-01-10 11:00:00'
        },
        {
            chuong_id: 3,
            truyen_id: 2,
            so_chuong: 1090,
            tieu_de: 'Chương 1090: Manh Mối Về Kẻ Có Mắt Giả',
            noi_dung: `[VĂN PHÒNG THÁM TỬ MORI - BUỔI CHIỀU MƯA RÀO]
Conan ngồi cạnh bàn trà, ngắm nhìn bức ảnh chụp lễ trà đạo cổ xưa tại Kyoto.
"Trong số ba nghi phạm liên quan đến RUM: thầy giáo Wakasa Rumi, phó cảnh sát trưởng Kuroda, và đầu bếp Wakita... thì dấu vết về bàn cờ Shogi bị mất tích chính là chìa khóa giải mã."
Đột nhiên điện thoại reo vang, giọng của Subaru Okiya (Akai Shuichi) vang lên trầm ấm:
- "Cậu bé, radar bên FBI vừa bắt được sóng vô tuyến mã hóa lạ gửi từ một chiếc xe màu đen quanh khu vực Beika. Hãy cẩn thận!"
Conan siết chặt nắm tay: "Cuối cùng bọn chúng cũng đã bắt đầu hành động rồi sao..."`,
            cho_doc_thu: true,
            ngay_dang: '2026-01-12 11:45:00'
        },
        {
            chuong_id: 4,
            truyen_id: 3,
            so_chuong: 204,
            tieu_de: 'Chương 204: Thế Giới Không Còn Loài Quỷ',
            noi_dung: `[ÁNH BÌNH MINH CHIẾU RỌI CHIẾN TRƯỜNG TÀN KHỐC]
Thân xác khổng lồ của chúa quỷ Muzan tan biến thành tro bụi dưới ánh mặt trời rực rỡ.
Tanjiro mở mắt ra, nhìn thấy Nezuko đang ôm chặt lấy mình òa khóc nức nở:
- "Anh hai! Anh tỉnh lại rồi! Em đã trở lại thành người bình thường rồi anh ơi!"
Zenitsu và Inosuke bò lại gần, vừa khóc vừa cười ôm chầm lấy Tanjiro.
Kiriya Ubuyashiki - người đứng đầu Sát Quỷ Đoàn quỳ xuống tuyên bố giải tán quân đoàn sau hàng ngàn năm chiến đấu:
"Trận chiến ngàn năm... đã chính thức khép lại. Hòa bình đã trở về!"`,
            cho_doc_thu: true,
            ngay_dang: '2026-01-15 14:30:00'
        },
        {
            chuong_id: 5,
            truyen_id: 5,
            so_chuong: 65,
            tieu_de: 'Chương 65: Kế Hoạch Đậu Phộng Của Anya',
            noi_dung: `[HỌC VIỆN DANH GIÁ EDEN - PHÒNG THỰC HÀNH NGHỆ THUẬT]
Anya Forger ngồi trước cục đất sét với ánh mắt đầy quyết tâm:
"Nếu mình làm tặng Damian một bức tượng siêu đẹp, Damian sẽ mời mình về dinh thự Desmond, lúc đó ba Loid sẽ hoàn thành nhiệm vụ thế giới hòa bình, mình sẽ được ăn đậu phộng thỏa thích!"
Nghĩ là làm, Anya nặn ra một con vật kỳ quặc có cánh và mỏ vịt.
Damian liếc nhìn, mặt đỏ bừng: "Đồ ngốc Forger, cô đang nặn cái thứ quái dị gì vậy hả!?"
Anya nở nụ cười gian xảo trứ danh: "Hehe... Đố cậu biết đó là tác phẩm nghệ thuật gì!"`,
            cho_doc_thu: true,
            ngay_dang: '2026-01-20 09:30:00'
        },
        {
            chuong_id: 6,
            truyen_id: 13,
            so_chuong: 1,
            tieu_de: 'Chương 1: Uzumaki Naruto Xuất Hiện!',
            noi_dung: `[LÀNG LÁ - KONOHAGAKURE NO SATO]
Sáng sớm tinh mơ, tiếng la hét của các ninja làng Lá vang khắp phố phường:
"Bớ làng nước ơi! Lại là thằng nhóc quậy phá Naruto! Nó lại dám sơn bậy lên tượng đài các vị Hokage trên vách núi rồi!"
Naruto nhảy tưng tưng trên nóc nhà, tay cầm thùng sơn cười toe toét:
"Haha! Cứ đuổi theo ta nếu các người bắt kịp! Ta là Uzumaki Naruto, một ngày nào đó ta nhất định sẽ vượt qua tất cả các Hokage đời trước để được cả làng công nhận!"
Thầy giáo Iruka xuất hiện bất thình lình tóm chặt cổ áo Naruto:
"Đồ ngốc này! Có mau về lớp thi tốt nghiệp phân thân chi thuật ngay không hả!?"
Nhưng bên trong cơ thể cậu bé mồ côi ấy, một ngọn lửa ý chí phi thường đang chuẩn bị thay đổi toàn bộ thế giới ninja...`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-08 09:00:00'
        },
        {
            chuong_id: 7,
            truyen_id: 14,
            so_chuong: 1,
            tieu_de: 'Chương 1: Cuốn Sổ Tử Thần Đầu Tiên',
            noi_dung: `[TRƯỜNG TRUNG HỌC DAIKOKU - BUỔI TRƯA NẮNG GẮT]
Yagami Raito nhìn ra ngoài cửa sổ lớp học, thấy một cuốn sổ màu đen từ trên trời rơi xuống sân trường.
Dòng chữ tiếng Anh in nổi trên bìa: "DEATH NOTE".
Mở trang đầu tiên, quy tắc thứ nhất hiện lên:
'The human whose name is written in this note shall die' (Người bị viết tên vào cuốn sổ này sẽ chết).
Raito khẽ nhếch mép: "Trò đùa vớ vẩn của bọn mê tín dị đoan."
Nhưng khi nhìn thấy tên tội phạm bắt cóc con tin đang phát sóng trực tiếp trên tivi, Raito đặt bút viết: 'Kurou Otoharada'.
Đúng 40 giây sau, kẻ bắt cóc ôm ngực gục ngã vì lên cơn đau tim đột ngột!
Raito bàng hoàng, mắt mở to: "Cuốn sổ này... là thật sao!? Mình sẽ dùng nó để thanh lọc thế giới và trở thành vị chúa tể của một thế giới mới không còn tội ác!"`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-08 09:30:00'
        },
        {
            chuong_id: 8,
            truyen_id: 15,
            so_chuong: 1,
            tieu_de: 'Chương 1: Ngày Đầu Tiên Đến Trường Của Shin',
            noi_dung: `[NHÀ NOHARA - PHỐ KASUKABE]
Mẹ Misa hét muốn bể nhà: "SHINNOSUKE! Con có mau dậy đi xe buýt trường mẫu giáo không hả!?"
Shin ngái ngủ bò ra khỏi chăn, mắt nhắm mắt mở gãi mông:
"Mẹ à, buổi sáng gọi người ta thức dậy bằng giọng nhẹ nhàng như mẹ hiền không được sao?"
Mẹ Misa nổi gân trán, lập tức tung đòn 'nắm đấm xoay thái dương' trứ danh:
"Bớt nói nhảm và mau ăn sáng đi!!"
Trên xe buýt trường mầm non Song Ngư, Shin bắt gặp cô giáo Yoshinaga và lập tức tiến lại gần:
"Chào cô bé xinh đẹp, cô có thích ăn ớt chuông không? Em thì ghét ớt chuông nhất trên đời đó nha~"
Cả lớp mẫu giáo cười ồ lên nghiêng ngả...`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-08 10:15:00'
        },
        {
            chuong_id: 9,
            truyen_id: 17,
            so_chuong: 1,
            tieu_de: 'Chương 1: Thiên Tài Bóng Rổ Tóc Đỏ',
            noi_dung: `[SÂN BÓNG RỔ TRƯỜNG TRUNG HỌC SHOHOKU]
Sakuragi Hanamichi - kẻ giữ kỷ lục bị 50 cô gái từ chối bước vào phòng tập thể dục.
Cô bạn xinh đẹp Akagi Haruko tiến lại gần với ánh mắt lấp lánh:
"Này cậu gì ơi, chiều cao của cậu thật lý tưởng! Cậu có thích bóng rổ không?"
Nghe câu hỏi ngọt ngào như rót mật, Hanamichi mặt đỏ bừng gật đầu lia lịa:
"Thích chứ! Tôi là một thiên tài bóng rổ bẩm sinh mà!"
Haruko đưa cho cậu quả bóng da: "Thế cậu thử làm động tác Úp Rổ (Slam Dunk) xem nào!"
Hanamichi lấy đà từ giữa sân, bật nhảy cao tới mức đầu đập thẳng vào bảng rổ kêu 'BONG' một tiếng kinh thiên động địa!
Dù đau điếng người nhưng sức bật không tưởng ấy đã làm cả khán phòng chết lặng...`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-08 14:00:00'
        },
        {
            chuong_id: 10,
            truyen_id: 22,
            so_chuong: 1,
            tieu_de: 'Chương 1: Thợ Săn Yếu Nhất Thức Tỉnh',
            noi_dung: `[HẦM NGỤC KÉP CẤP D - BÊN TRONG CỔ ĐỀN THẦN THÁNH]
Cánh cửa đá khổng lồ đóng sầm lại. Những bức tượng thần khổng lồ với đôi mắt đỏ rực từ từ cử động.
Tia nhiệt hủy diệt quét qua, hàng loạt thợ săn cấp cao ngã xuống.
Sung Jin-Woo - thợ săn hạng E mang biệt danh 'Vũ khí yếu nhất loài người' bị lưỡi kiếm đá găm chặt vào bệ tế.
Máu chảy đầm đìa, ý thức cậu dần mờ đi:
"Nếu có cơ hội lần thứ hai... mình sẽ không bao giờ để bản thân yếu đuối thế này nữa..."
Bỗng nhiên, một bảng thông báo hệ thống màu xanh lục phát sáng lơ lửng trước mắt cậu:
[TING! BẠN ĐÃ ĐỦ ĐIỀU KIỆN ĐỂ HOÀN THÀNH 'NHIỆM VỤ BÍ MẬT CỦA SỰ DŨNG CẢM']
[BẠN CÓ ĐỒNG Ý TRỞ THÀNH NGƯỜI CHƠI KHÔNG? NẾU TỪ CHỐI, TRÁI TIM BẠN SẼ NGỪNG ĐẬP SAU 3 GIÂY]
Jin-Woo siết chặt nắm tay: "Tôi... ĐỒNG Ý!!"`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-08 16:45:00'
        },
        {
            chuong_id: 11,
            truyen_id: 23,
            so_chuong: 108,
            tieu_de: 'Chương 108: Hành Trình Kết Thúc - Cánh Cổng Chân Lý',
            noi_dung: `[THÀNH PHỐ TRUNG TÂM - TRƯỚC CÁNH CỔNG CHÂN LÝ]
Edward Elric đứng trước Cánh Cổng Chân Lý lần cuối cùng. Toàn bộ hành trình, mọi hy sinh, mọi nước mắt - tất cả đổ dồn vào khoảnh khắc này.
"Truth! Tao có thứ để trao đổi!" - Ed hét lên.
Thực thể Chân Lý mỉm cười: "Hmm? Ngươi muốn đánh đổi gì lần này?"
Edward giơ tay chỉ vào Cánh Cổng sau lưng: "Cánh cổng này. Toàn bộ khả năng giả kim thuật của tao."
- "Ngươi... sẵn sàng từ bỏ giả kim thuật? Thứ đã tạo nên con người ngươi?"
Ed mỉm cười tự tin: "Tao không cần giả kim thuật. Tao có những người bạn luôn bên cạnh tao."
Cánh Cổng Chân Lý từ từ tan biến. Alphonse - trong thân xác con người hoàn chỉnh - xuất hiện phía bên kia.
"Nii-san!" - giọng Al run rẩy.
Edward ôm chặt em trai, nước mắt lăn dài: "Chào mừng trở về, Al."
Winry đứng trước cửa nhà, tay cầm cờ lê quen thuộc, nước mắt rơi khi thấy hai anh em: "Các cậu... cuối cùng cũng về nhà rồi..."`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-10 09:30:00'
        },
        {
            chuong_id: 12,
            truyen_id: 25,
            so_chuong: 364,
            tieu_de: 'Chương 364: Guts - Kẻ Đấu Sĩ Bất Khuất',
            noi_dung: `[HOÀNG HÔN TRÊN ĐẢO SKELLIG - CÁNH ĐỒNG HOA TRẮNG]
Guts cắm thanh kiếm Dragon Slayer xuống đất, nhìn về phía hoàng hôn đỏ rực.
Casca đặt bàn tay nhẹ nhàng lên vai anh. Lần đầu tiên sau nhiều năm, đôi mắt cô không còn sợ hãi khi nhìn Guts.
- "Guts... cảm ơn anh đã không bao giờ bỏ cuộc."
Schierke ngồi bên bếp lửa, Farnese đang đọc sách cho Isidro nghe. Serpico mài kiếm, nụ cười nhẹ trên môi.
Puck bay vòng vòng: "Ê ê! Bữa tối xong rồi nè! Ai không ăn thì Puck ăn hết đó!"
Guts ngước nhìn bầu trời đêm - lần đầu tiên trong ký ức, không có quái vật nào rình rập trong bóng tối.
"Hành trình chưa kết thúc... nhưng ít nhất đêm nay, chúng ta được nghỉ ngơi."
Bóng trăng dịu dàng phủ lên cánh đồng hoa. Và lần đầu tiên, Brand of Sacrifice trên cổ Guts... không chảy máu.`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-12 11:30:00'
        },
        {
            chuong_id: 13,
            truyen_id: 27,
            so_chuong: 230,
            tieu_de: 'Chương 230: Saitama vs Cosmic Garou - Trận Chiến Cuối',
            noi_dung: `[KHÔNG GIAN - TRÊN BỀ MẶT SAO MỘC]
Saitama và Cosmic Garou đứng đối diện trên bề mặt sao Mộc. Sức mạnh vũ trụ của Garou khiến cả hành tinh rung chuyển.
Garou gầm lên: "Saitama! Lần này ta sẽ vượt qua ngươi! Mode: Cosmic Fear!"
Saitama gãi đầu: "Ừm... tao quên mang theo coupon giảm giá siêu thị rồi. Nhanh nhanh lên được không?"
BOOOOM! Cú đấm của Garou tạo sóng xung kích phá hủy một phần bề mặt sao Mộc.
Saitama đứng im. Không một vết xước.
"Được rồi, đến lượt tao."
- "Serious Series: Serious Punch²"
Cú đấm xé toạc không gian, tạo ra vệt sáng xuyên qua cả dải Ngân Hà.
Garou bay ngược hàng triệu km, va vào tiểu hành tinh và nổ tung.
Saitama thở dài: "Lại hết đối thủ rồi... Giá mà siêu thị mở cửa 24/7..."`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-14 10:30:00'
        },
        {
            chuong_id: 14,
            truyen_id: 29,
            so_chuong: 162,
            tieu_de: 'Chương 162: Bác Sĩ Tenma - Cuộc Đối Đầu Cuối Cùng',
            noi_dung: `[ĐÊM MƯA TẠI RUHENHEIM - THÀNH PHỐ MA]
Bác sĩ Kenzo Tenma cầm khẩu súng run rẩy, nhắm vào Johan Liebert đang đứng giữa quảng trường vắng lặng.
Johan mỉm cười - nụ cười hoàn hảo như thiên thần: "Bắn đi, bác sĩ. Ông đã cứu tôi một lần. Giờ hãy sửa sai lầm đó."
Mưa nặng hạt. Tenma nhớ lại đêm 9 năm trước - đứa bé bị bắn vào đầu mà ông đã cứu sống.
"Tôi là bác sĩ. Mạng sống con người đều bình đẳng. Đó là lý do tôi cứu cậu..."
Johan bước tới: "Và vì thế mà hàng trăm người đã chết. Tôi là quái vật mà ông đã tạo ra."
Tenma hạ súng xuống.
- "Không. Tôi không phải người tạo ra cậu. Và tôi cũng không phải người có quyền kết thúc cuộc đời cậu."
BANG! Tiếng súng vang lên từ phía sau - nhưng không phải từ Tenma...`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-16 09:30:00'
        },
        {
            chuong_id: 15,
            truyen_id: 33,
            so_chuong: 780,
            tieu_de: 'Chương 780: Shin - Đại Tướng Quân Của Thiên Hạ',
            noi_dung: `[CHIẾN TRƯỜNG TRIỆU QUỐC - BÌNH MINH TRÊN ĐỈI CAO]
Shin cưỡi ngựa chiến đứng trên đỉnh đồi, phía trước là đội quân 300.000 binh sĩ Tần.
"Phi Tín Quân! Phi Tín Quân! Phi Tín Quân!" - Tiếng hô vang rền khắp chiến trường.
Kyou Kai cưỡi ngựa đến bên: "Shin, quân Triệu đã dàn trận bên kia sông."
Ten ngồi trong lều chỉ huy, bản đồ trải khắp bàn: "Tướng quân, theo kế hoạch, cánh phải do Bi Hei dẫn, cánh trái do Gaku Rai..."
Shin rút kiếm chỉ về phía trước, giọng vang như sấm:
- "Toàn quân nghe lệnh! Hôm nay là ngày chúng ta chứng minh - Phi Tín Quân là đội quân mạnh nhất thiên hạ!"
"OHHHHH!" - 300.000 binh sĩ đồng thanh hô vang.
Shin phi ngựa dẫn đầu, thanh Vương Kị Kiếm lấp lánh dưới ánh bình minh.
Mộng ước của Hyou và lời hứa với Đại Vương Doanh Chính... hôm nay sẽ thành hiện thực.`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-20 10:30:00'
        },
        {
            chuong_id: 16,
            truyen_id: 34,
            so_chuong: 327,
            tieu_de: 'Chương 327: Musashi - Kiếm Đạo Vô Song',
            noi_dung: `[ĐẢO GANRYU - BÌNH MINH SỚM]
Miyamoto Musashi đứng trên bãi cát, đối diện Sasaki Kojiro. Sóng biển vỗ nhẹ bên bờ.
Kojiro rút thanh Monohoshizao dài hơn 1 mét: "Musashi. Ta đã đợi ngươi suốt đời."
Musashi giơ mái chèo gỗ đẽo thô: "Kojiro. Hôm nay không có chiêu thức nào. Chỉ có kiếm đạo."
Hai người lao vào nhau. Monohoshizao vạch một vệt sáng chết chóc trong không khí.
Musashi né qua, mái chèo giáng xuống đỉnh đầu Kojiro.
CRACK!
Kojiro ngã xuống cát. Máu loang trên sóng.
Musashi quỳ bên cạnh, nước mắt lặng lẽ rơi: "Kojiro... ngươi là đối thủ mạnh nhất ta từng gặp."
Gió biển thổi nhẹ. Mặt trời mọc lên từ đường chân trời, chiếu ánh vàng lên hình bóng cô độc của Musashi.
Anh ta bước đi, không ngoái đầu lại. Con đường kiếm đạo... vẫn còn dài phía trước.`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-21 11:30:00'
        },
        {
            chuong_id: 17,
            truyen_id: 35,
            so_chuong: 281,
            tieu_de: 'Chương 281: Kaguya - Lời Tỏ Tình Cuối Cùng',
            noi_dung: `[SÂN TRƯỜNG SHUCHIIN - ĐÊM TỐT NGHIỆP]
Pháo hoa bùng nổ trên bầu trời đêm. Shirogane Miyuki đứng trước Shinomiya Kaguya dưới tán cây anh đào.
"Shinomiya... không, Kaguya."
Kaguya đỏ mặt: "Gọi... gọi tên gì vậy đột nhiên?!"
Miyuki hít sâu: "Suốt ba năm qua, chúng ta đã chơi trò chiến tranh tâm lý - ai tỏ tình trước thì thua."
"V-Vậy sao?" - Kaguya giả vờ bình tĩnh nhưng tim đập loạn.
"Nhưng hôm nay..." Miyuki quỳ một gối: "Tao thua rồi."
- "Shinomiya Kaguya. Tao thích bà. Từ ngày đầu tiên vào hội đồng học sinh."
Nước mắt Kaguya rơi. Cô cười rạng rỡ nhất từ trước đến giờ:
"Cuối cùng... cuối cùng ngươi cũng nói ra. Đồ ngốc."
Cô ôm chặt Miyuki giữa cơn mưa cánh hoa anh đào.
Chika từ bụi rậm nhảy ra: "WAAAA! CUỐI CÙNG CŨNG THÀNH ĐÔI! TAO QUAY VIDEO RỒI NHÉ!"
Ishigami: "...Chúng ta nấp đây bao lâu rồi vậy?"`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-22 09:30:00'
        },
        {
            chuong_id: 18,
            truyen_id: 39,
            so_chuong: 165,
            tieu_de: 'Chương 165: Dandadan - UFO vs Ma Quỷ Tổng Lực Chiến',
            noi_dung: `[THÀNH PHỐ KAMIKOSHI - NỬA ĐÊM]
Bầu trời nứt ra. Hàng trăm UFO từ chiều không gian khác xâm nhập, trong khi đội quân ma quỷ Nhật Bản kéo đến từ dưới lòng đất.
Momo biến thân với sức mạnh tâm linh, đôi mắt phát sáng xanh: "Ken! Phía trái có Turbo Granny!"
Ken (Okarun) trong dạng biến đổi quỷ, lao vào đám UFO: "Momo! Đằng sau!!!"
BOOOM! Chùm tia laser của UFO bắn xuyên qua tòa nhà. Momo dùng rào chắn tâm linh đỡ đúng lúc.
Turbo Granny cười hềnh hệch: "Khà khà! Bọn trẻ ranh! Bà già này sẽ giúp - nhưng phải trả phí đấy nhé~"
Jin cúi đầu: "Senpai! Cháu sẽ chiến đấu!" rồi giải phóng toàn bộ Yokai trong người.
Ken nắm tay Momo giữa chiến trường: "Dù là người ngoài hành tinh hay ma quỷ - tao sẽ bảo vệ bà!"
Momo đỏ mặt nhưng siết chặt tay: "...Đồ ngốc. Tao tự bảo vệ được!"
Cả hai lao vào trận chiến cuối cùng, năng lượng bùng nổ rung chuyển cả thành phố.`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-26 10:30:00'
        },
        {
            chuong_id: 19,
            truyen_id: 41,
            so_chuong: 106,
            tieu_de: 'Chương 106: Kafka - Quái Thú Bảo Vệ Nhân Loại',
            noi_dung: `[YOKOHAMA - TRẬN CHIẾN VỚI KAIJU SỐ 9]
Kaiju No. 9 đã tiến hóa đến hình dạng cuối cùng - cao 200 mét, phủ giáp sinh học bất hoại. Toàn bộ Lực lượng Phòng vệ bất lực.
Kafka Hibino đứng trước đồng đội, máu chảy khắp người: "Mọi người lui lại. Lần này... để tao."
Mina Ashiro - Đội trưởng Đội 3 - hét lớn: "Kafka! Đừng liều lĩnh!"
Kafka mỉm cười - nụ cười của anh chàng 32 tuổi vẫn mơ ước trở thành đội viên: "Mina... tao đã hứa sẽ tiêu diệt mọi Kaiju mà. Hãy tin tao."
"Kaiju No. 8 - GIẢI PHÓNG TOÀN BỘ SỨC MẠNH!"
Cơ thể Kafka biến đổi hoàn toàn. Bộ giáp Kaiju No. 8 bao phủ, đôi mắt phát sáng đỏ rực.
GRAAAAAAH! Kafka lao lên, nắm đấm phá vỡ rào chắn của No. 9.
"32 tuổi mới bắt đầu ước mơ cũng không bao giờ là muộn!"
CÚ ĐẤM CUỐI CÙNG xuyên thủng lõi năng lượng của No. 9. Kaiju khổng lồ sụp đổ.
Toàn bộ đội viên hô vang: "KAFKA! KAFKA! KAFKA!"`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-28 09:30:00'
        },
        {
            chuong_id: 20,
            truyen_id: 38,
            so_chuong: 162,
            tieu_de: 'Chương 162: Mashle - Sức Mạnh Cơ Bắp Tối Thượng',
            noi_dung: `[HỌC VIỆN PHÁP THUẬT EASTON - VÕ ĐÀI CHUNG KẾT]
Innocent Zero - pháp sư tối thượng với quyền năng hủy diệt thế giới - bay lơ lửng, sóng ma pháp đen kịt phủ kín bầu trời.
"Mash Burnedead. Ngươi không có ma pháp. Ngươi là lỗi lầm của thế giới này."
Mash đứng dậy, áo rách tả tơi để lộ cơ bụng sáu múi hoàn hảo: "Tao không cần ma pháp."
Anh ta bắt đầu hít đất. Một cái. Hai cái. Mười cái. Trăm cái.
"Ngươi đang làm gì...?" - Innocent Zero sững sờ.
"Khởi động." - Mash đứng lên, nắm tay phát sáng thuần vật lý.
"Bí kíp cuối cùng: CƠ BẮP CỦA TÌNH BẠN - MUSCLE MAGIC!!!"
CÚ ĐẤM phá vỡ mọi lớp rào chắn ma pháp, xuyên thẳng vào mặt Innocent Zero.
Finn nhảy lên: "Mash-kun!!!" Lance gật đầu. Dot khóc. Lemon ôm gối.
Mash quay lại, mặt vẫn vô cảm: "Xong rồi. Giờ ăn choux cream được chưa?"`,
            cho_doc_thu: true,
            ngay_dang: '2026-02-25 09:30:00'
        }
    ],

    // 5. COMBO TRUYỆN
    COMBO: [
        {
            combo_id: 1,
            ten_combo: 'Boxset Trọn Bộ Thanh Gươm Diệt Quỷ (23 Tập + Ngoại Truyện)',
            mo_ta: 'Trọn bộ 23 tập kinh điển đựng trong hộp cứng phủ màng kim tuyến sang trọng, tặng kèm 10 postcard kim loại & tập ngoại truyện đặc biệt Rengoku Gaiden.',
            gia_combo: 750000,
            gia_goc_tong: 920000,
            trang_thai: 'DANG_BAN',
            nguoi_tao_id: 1,
            anh_bia: 'images/combo_kimetsu.jpg',
            danh_sach_truyen: [3]
        },
        {
            combo_id: 2,
            ten_combo: 'Combo Gia Đình Spy x Family (Tập 1 đến 11 Full Color)',
            mo_ta: 'Tập 1 đến tập 11 phiên bản bìa gập cao cấp, tặng kèm huy hiệu độc quyền Anya waku waku và sổ tay điệp viên Forger.',
            gia_combo: 340000,
            gia_goc_tong: 440000,
            trang_thai: 'DANG_BAN',
            nguoi_tao_id: 1,
            anh_bia: 'images/combo_spy.jpg',
            danh_sach_truyen: [5]
        },
        {
            combo_id: 3,
            ten_combo: 'Combo Bộ Ba Siêu Phẩm Shonen (One Piece 105 + Conan 103 + JJK 20)',
            mo_ta: 'Bộ 3 tập truyện hot nhất tháng, giảm sốc 30%, tặng kèm Bookmark bọc PVC cao cấp chống ướt.',
            gia_combo: 85000,
            gia_goc_tong: 125000,
            trang_thai: 'DANG_BAN',
            nguoi_tao_id: 1,
            anh_bia: 'images/combo_shonen.jpg',
            danh_sach_truyen: [1, 2, 4]
        }
    ],

    // 6. FLASH SALE (Có đếm ngược)
    FLASH_SALE: [
        {
            flash_sale_id: 1,
            ten_chuong_trinh: 'LỄ HỘI MANGA FLASH SALE - ĐẾM NGƯỢC GIỜ VÀNG',
            ngay_bat_dau: '2026-11-13 00:00:00',
            ngay_ket_thuc: '2026-11-15 23:59:59',
            trang_thai: 'DANG_DIEN_RA',
            nguoi_tao_id: 1,
            san_pham: [
                { truyen_id: 1, gia_sale: 25000, so_luong_gioi_han: 50, da_ban: 32 },
                { truyen_id: 4, gia_sale: 27000, so_luong_gioi_han: 40, da_ban: 21 },
                { truyen_id: 8, gia_sale: 22000, so_luong_gioi_han: 30, da_ban: 19 }
            ]
        }
    ],

    // 7. VOUCHER / MÃ GIẢM GIÁ
    VOUCHER: [
        {
            voucher_id: 1,
            ma_code: 'MANGA10K',
            loai_giam: 'TIEN', // TIEN hoặc PHAN_TRAM
            gia_tri_giam: 10000,
            don_toi_thieu: 80000,
            so_luot_su_dung: 100,
            da_dung: 14,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG'
        },
        {
            voucher_id: 2,
            ma_code: 'SALE20K',
            loai_giam: 'TIEN',
            gia_tri_giam: 20000,
            don_toi_thieu: 150000,
            so_luot_su_dung: 50,
            da_dung: 28,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG'
        },
        {
            voucher_id: 3,
            ma_code: 'VIP50K',
            loai_giam: 'TIEN',
            gia_tri_giam: 50000,
            don_toi_thieu: 350000,
            so_luot_su_dung: 30,
            da_dung: 8,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG'
        },
        {
            voucher_id: 4,
            ma_code: 'FREESHIP',
            loai_giam: 'TIEN',
            gia_tri_giam: 25000,
            don_toi_thieu: 100000,
            so_luot_su_dung: 200,
            da_dung: 65,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG'
        },
        {
            voucher_id: 5,
            ma_code: 'BAC20K-AN',
            loai_giam: 'TIEN',
            gia_tri_giam: 20000,
            don_toi_thieu: 100000,
            so_luot_su_dung: 1,
            da_dung: 0,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG',
            mo_ta: 'Voucher độc quyền thăng hạng Bạc cho Nguyễn Văn An',
            nguoi_nhan_id: 4
        },
        {
            voucher_id: 6,
            ma_code: 'VANG50K-BINH',
            loai_giam: 'TIEN',
            gia_tri_giam: 50000,
            don_toi_thieu: 200000,
            so_luot_su_dung: 1,
            da_dung: 0,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG',
            mo_ta: 'Voucher VIP thăng hạng Vàng cho Trần Thị Bình',
            nguoi_nhan_id: 5
        }
    ],

    // 8. ĐƠN HÀNG (Mẫu đầy đủ trạng thái để test)
    DON_HANG: [
        {
            don_hang_id: 1001,
            ma_don: 'DH-202611-1001',
            nguoi_dung_id: 4,
            ho_ten_nguoi_nhan: 'Nguyễn Văn An',
            so_dien_thoai: '0987654321',
            dia_chi_giao: '123 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM',
            voucher_code: 'MANGA10K',
            tien_hang: 105000,
            tien_giam: 10000,
            phi_ship: 20000,
            tong_tien: 115000,
            phuong_thuc_thanh_toan: 'COD', // COD hoặc CHUYEN_KHOAN_QR
            trang_thai_thanh_toan: 'CHUA_THANH_TOAN', // CHUA_THANH_TOAN, DA_THANH_TOAN
            trang_thai_don: 'CHO_XAC_NHAN', // CHO_XAC_NHAN, DA_XAC_NHAN, DANG_GIAO, DA_GIAO, DA_HUY, DOI_TRA
            ngay_dat: '2026-11-13 14:30:00',
            ghi_chu: 'Giao giờ hành chính, bọc kỹ màng co chống gãy góc sách giúp mình',
            nhan_vien_xac_nhan_id: null,
            san_pham: [
                { truyen_id: 1, ten_truyen: 'One Piece - Tập 105', don_gia: 35000, so_luong: 2 },
                { truyen_id: 5, ten_truyen: 'Spy x Family - Tập 11', don_gia: 35000, so_luong: 1 }
            ]
        },
        {
            don_hang_id: 1002,
            ma_don: 'DH-202611-1002',
            nguoi_dung_id: 4,
            ho_ten_nguoi_nhan: 'Nguyễn Văn An',
            so_dien_thoai: '0987654321',
            dia_chi_giao: '123 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM',
            voucher_code: 'VIP50K',
            tien_hang: 750000,
            tien_giam: 50000,
            phi_ship: 0,
            tong_tien: 700000,
            phuong_thuc_thanh_toan: 'CHUYEN_KHOAN_QR',
            trang_thai_thanh_toan: 'DA_THANH_TOAN',
            trang_thai_don: 'DANG_GIAO',
            ngay_dat: '2026-11-12 09:15:00',
            ghi_chu: 'Đã thanh toán qua QR VietQR Momo',
            nhan_vien_xac_nhan_id: 3,
            san_pham: [
                { combo_id: 1, ten_truyen: 'Boxset Trọn Bộ Thanh Gươm Diệt Quỷ (23 Tập)', don_gia: 750000, so_luong: 1 }
            ]
        },
        {
            don_hang_id: 1003,
            ma_don: 'DH-202611-1003',
            nguoi_dung_id: 5,
            ho_ten_nguoi_nhan: 'Trần Thị Bình',
            so_dien_thoai: '0978112233',
            dia_chi_giao: '456 Phố Huế, Quận Hai Bà Trưng, Hà Nội',
            voucher_code: null,
            tien_hang: 65000,
            tien_giam: 0,
            phi_ship: 25000,
            tong_tien: 90000,
            phuong_thuc_thanh_toan: 'COD',
            trang_thai_thanh_toan: 'DA_THANH_TOAN',
            trang_thai_don: 'DA_GIAO',
            ngay_dat: '2026-11-08 10:20:00',
            ghi_chu: 'Gọi trước khi giao',
            nhan_vien_xac_nhan_id: 3,
            san_pham: [
                { truyen_id: 2, ten_truyen: 'Thám Tử Lừng Danh Conan - Tập 103', don_gia: 30000, so_luong: 1 },
                { truyen_id: 1, ten_truyen: 'One Piece - Tập 105', don_gia: 35000, so_luong: 1 }
            ]
        }
    ],

    // 9. LỊCH SỬ TRẠNG THÁI ĐƠN HÀNG (Audit Log Timeline)
    LICH_SU_TRANG_THAI_DON: [
        { ls_id: 1, don_hang_id: 1001, nhan_vien_id: null, trang_thai: 'CHO_XAC_NHAN', ghi_chu: 'Khách hàng tạo đơn hàng qua website', thoi_gian: '2026-11-13 14:30:00' },
        { ls_id: 2, don_hang_id: 1002, nhan_vien_id: null, trang_thai: 'CHO_XAC_NHAN', ghi_chu: 'Khách hàng tạo đơn & thanh toán VietQR', thoi_gian: '2026-11-12 09:15:00' },
        { ls_id: 3, don_hang_id: 1002, nhan_vien_id: 3, trang_thai: 'DA_XAC_NHAN', ghi_chu: 'NV CSKH kiểm tra thanh toán & duyệt xuất kho', thoi_gian: '2026-11-12 10:00:00' },
        { ls_id: 4, don_hang_id: 1002, nhan_vien_id: 3, trang_thai: 'DANG_GIAO', ghi_chu: 'Bàn giao cho đơn vị vận chuyển Giao Hàng Tiết Kiệm (Mã vận đơn: GHTK88291)', thoi_gian: '2026-11-12 14:20:00' },
        { ls_id: 5, don_hang_id: 1003, nhan_vien_id: 3, trang_thai: 'DA_GIAO', ghi_chu: 'Giao hàng thành công đến khách hàng', thoi_gian: '2026-11-10 16:30:00' }
    ],

    // 10. ĐÁNH GIÁ & BÌNH LUẬN TRUYỆN
    DANH_GIA: [
        {
            danh_gia_id: 1,
            truyen_id: 1,
            nguoi_dung_id: 4,
            ten_nguoi_dung: 'Nguyễn Văn An',
            so_sao: 5,
            noi_dung: 'Sách mới cứng nguyên seal màng co, in màu trang đôi rất đẹp, giao hàng siêu nhanh chỉ trong 1 ngày! Fan One Piece nhất định phải mua tập này!',
            trang_thai_duyet: 'DA_DUYET', // DA_DUYET, CHO_DUYET, BI_TU_CHOI
            nguoi_duyet_id: 3,
            ngay_tao: '2026-11-09 20:15:00'
        },
        {
            danh_gia_id: 2,
            truyen_id: 3,
            nguoi_dung_id: 5,
            ten_nguoi_dung: 'Trần Thị Bình',
            so_sao: 5,
            noi_dung: 'Tập cuối xúc động phát khóc luôn mọi người ạ. Giấy in dày dặn, bản dịch mượt mà không bị lỗi chính tả.',
            trang_thai_duyet: 'DA_DUYET',
            nguoi_duyet_id: 3,
            ngay_tao: '2026-11-10 18:40:00'
        },
        {
            danh_gia_id: 3,
            truyen_id: 5,
            nguoi_dung_id: 4,
            ten_nguoi_dung: 'Nguyễn Văn An',
            so_sao: 5,
            noi_dung: 'Anya cute xỉu, đóng gói cẩn thận có cả xốp chống sốc 4 góc.',
            trang_thai_duyet: 'CHO_DUYET',
            nguoi_duyet_id: null,
            ngay_tao: '2026-11-13 15:10:00'
        }
    ],

    // 11. HỖ TRỢ TRỰC TUYẾN / LIVE CHAT (Khách hàng & NV CSKH)
    TIN_NHAN_HO_TRO: [
        {
            tin_nhan_id: 1,
            khach_hang_id: 4,
            nguoi_gui: 'KHACH_HANG',
            noi_dung: 'Chào shop, cho mình hỏi bộ One Piece 105 còn bản tặng kèm bìa áo không ạ?',
            thoi_gian: '2026-11-13 14:00:00'
        },
        {
            tin_nhan_id: 2,
            khach_hang_id: 4,
            nhan_vien_id: 3,
            nguoi_gui: 'NV_CSKH',
            noi_dung: 'Dạ chào bạn An! Bản One Piece tập 105 bên shop hiện tại vẫn còn nguyên seal kèm bìa áo và bookmark kẹp sách bạn nhé! Bạn có thể đặt hàng ngay để shop đóng gói sớm ạ.',
            thoi_gian: '2026-11-13 14:05:00'
        }
    ],

    // 12. KHIẾU NẠI
    KHIEU_NAI: [
        {
            khieu_nai_id: 1,
            nguoi_dung_id: 5,
            ho_ten: 'Trần Thị Bình',
            don_hang_id: 1003,
            noi_dung: 'Gáy sách tập 103 Conan có vết xước nhẹ ở mép dưới do vận chuyển va đập.',
            phan_hoi: 'Dạ shop rất xin lỗi bạn Bình về sự bất tiện này. Shop xin gửi tặng bạn voucher giảm giá 20k và hỗ trợ đổi tập mới nếu bạn có nhu cầu ạ!',
            trang_thai: 'DA_XU_LY', // CHO_XU_LY, DANG_XU_LY, DA_XU_LY
            nhan_vien_xu_ly_id: 3,
            ngay_tao: '2026-11-11 10:00:00'
        }
    ],

    // 13. YÊU CẦU HỦY ĐƠN (Phê duyệt vượt cấp Quản lý theo Use Case)
    YEU_CAU_HUY_DON: [
        {
            yc_huy_id: 1,
            don_hang_id: 1001,
            ly_do: 'Mình muốn đổi địa chỉ nhận hàng và thêm 1 cuốn Conan tập 103 vào cùng đơn.',
            trang_thai: 'CHO_DUYET', // CHO_DUYET, DA_DUYET, TU_CHOI
            nguoi_duyet_id: null,
            ngay_tao: '2026-11-13 15:30:00'
        }
    ],

    // 14. ĐỔI TRẢ & ĐỀN BÙ
    DOI_TRA: [
        {
            doi_tra_id: 1,
            don_hang_id: 1003,
            loai_yeu_cau: 'DEN_BU', // DOI, TRA, DEN_BU
            ly_do: 'Sách bị cong mép do shipper làm rơi',
            tien_den_bu: 20000,
            trang_thai: 'CHO_DUYET', // CHO_DUYET, DA_DUYET, TU_CHOI
            nguoi_duyet_id: null,
            ngay_tao: '2026-11-12 11:20:00'
        }
    ],

    // 15. KẾ HOẠCH NHẬP KHO (NV Lập - Quản lý duyệt)
    KE_HOACH_NHAP_KHO: [
        {
            ke_hoach_id: 1,
            tieu_de: 'Kế hoạch nhập đợt 1 tháng 11: Bổ sung Manga Hot NXB Kim Đồng',
            nguoi_lap_id: 2,
            nguoi_lap_ten: 'Nguyễn Ngọc Bảo Duy (NV Nội dung)',
            nguoi_duyet_id: 1,
            ngay_lap: '2026-11-10 09:00:00',
            trang_thai: 'DA_DUYET', // CHO_DUYET, DA_DUYET, TU_CHOI
            ghi_chu: 'Nhập bổ sung khẩn cấp do Thanh Gươm Diệt Quỷ và Tokyo Revengers sắp hết tồn kho.',
            chi_tiet: [
                { truyen_id: 3, ten_truyen: 'Thanh Gươm Diệt Quỷ - Tập 23', so_luong_nhap: 200, gia_nhap_du_kien: 28000 },
                { truyen_id: 11, ten_truyen: 'Tokyo Revengers - Tập 28', so_luong_nhap: 150, gia_nhap_du_kien: 24000 }
            ]
        },
        {
            ke_hoach_id: 2,
            tieu_de: 'Kế hoạch nhập đợt 2: Nhập mới Chainsaw Man & Blue Lock đợt tái bản',
            nguoi_lap_id: 2,
            nguoi_lap_ten: 'Nguyễn Ngọc Bảo Duy (NV Nội dung)',
            nguoi_duyet_id: null,
            ngay_lap: '2026-11-13 11:00:00',
            trang_thai: 'CHO_DUYET',
            ghi_chu: 'Dự kiến số lượng bán dịp giáng sinh tăng cao.',
            chi_tiet: [
                { truyen_id: 10, ten_truyen: 'Chainsaw Man - Tập 12', so_luong_nhap: 100, gia_nhap_du_kien: 26000 },
                { truyen_id: 9, ten_truyen: 'Blue Lock - Tập 15', so_luong_nhap: 120, gia_nhap_du_kien: 25000 }
            ]
        }
    ],

    // 16. BẢNG GIÁ (Cấu hình giá nhập & giá bán)
    BANG_GIA: [
        { bang_gia_id: 1, truyen_id: 1, gia_nhap: 22000, gia_ban: 35000, ngay_ap_dung: '2026-01-01', ngay_ket_thuc: null, nguoi_cau_hinh: 'Nguyễn Ngọc Bảo Duy' },
        { bang_gia_id: 2, truyen_id: 2, gia_nhap: 18000, gia_ban: 30000, ngay_ap_dung: '2026-01-01', ngay_ket_thuc: null, nguoi_cau_hinh: 'Nguyễn Ngọc Bảo Duy' },
        { bang_gia_id: 3, truyen_id: 3, gia_nhap: 28000, gia_ban: 40000, ngay_ap_dung: '2026-01-01', ngay_ket_thuc: null, nguoi_cau_hinh: 'Nguyễn Ngọc Bảo Duy' },
        { bang_gia_id: 4, truyen_id: 4, gia_nhap: 26000, gia_ban: 38000, ngay_ap_dung: '2026-01-01', ngay_ket_thuc: null, nguoi_cau_hinh: 'Nguyễn Ngọc Bảo Duy' },
        { bang_gia_id: 5, truyen_id: 5, gia_nhap: 24000, gia_ban: 35000, ngay_ap_dung: '2026-01-01', ngay_ket_thuc: null, nguoi_cau_hinh: 'Nguyễn Ngọc Bảo Duy' }
    ],

    // 17. ĐÁNH GIÁ HIỆU SUẤT NHÂN VIÊN (Quản lý đánh giá)
    DANH_GIA_HIEU_SUAT: [
        {
            dg_hieu_suat_id: 1,
            nhan_vien_id: 2,
            ten_nhan_vien: 'Nguyễn Ngọc Bảo Duy (NV Nội dung)',
            quan_ly_id: 1,
            ky_danh_gia: 'Tháng 10/2026',
            diem: 9.5,
            nhan_xet: 'Cập nhật truyện và chương mới kịp thời, biên tập bản dịch đọc thử mượt mà, lập kế hoạch nhập kho chính xác.'
        },
        {
            dg_hieu_suat_id: 2,
            nhan_vien_id: 3,
            ten_nhan_vien: 'Nguyễn Ngọc Bảo Duy (NV CSKH)',
            quan_ly_id: 1,
            ky_danh_gia: 'Tháng 10/2026',
            diem: 9.0,
            nhan_xet: 'Phản hồi tin nhắn hỗ trợ nhiệt tình, giải quyết khiếu nại thỏa đáng và xử lý xác nhận đơn hàng nhanh chóng.'
        }
    ]
};

// LỚP QUẢN TRỊ CƠ SỞ DỮ LIỆU (SQL SERVER API + LOCALSTORAGE FALLBACK)
const DB = {
    mode: 'localstorage',
    dbInfo: { connected: false, server: '', database: '', error: null },
    _cache: {},
    _syncQueues: {},

    // Khởi tạo kết nối SQL Server qua Node.js API (nếu chạy trên HTTP server)
    async initAsync() {
        if (typeof window === 'undefined' || window.location.protocol === 'file:') {
            this.mode = 'localstorage';
            this.dbInfo = { connected: false, error: 'Đang mở trực tiếp bằng file:// (không qua Node.js server)' };
            return false;
        }

        try {
            const healthRes = await fetch('/api/health', { cache: 'no-store' });
            if (!healthRes.ok) throw new Error('Không thể kiểm tra /api/health');
            const health = await healthRes.json();
            this.dbInfo = health;

            if (!health.ok) {
                this.mode = 'localstorage';
                console.warn('⚠️ Chưa kết nối được SQL Server, tạm dùng LocalStorage:', health.error);
                return false;
            }

            const bootRes = await fetch('/api/bootstrap', { cache: 'no-store' });
            if (!bootRes.ok) throw new Error('Không tải được dữ liệu từ /api/bootstrap');
            const payload = await bootRes.json();

            if (payload.ok && payload.data) {
                this._cache = payload.data;
                this.mode = 'sqlserver';

                // Đồng bộ bản sao localStorage để tương thích
                Object.keys(payload.data).forEach(table => {
                    localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(payload.data[table]));
                });

                // Đồng bộ lại thông tin người dùng hiện tại từ SQL Server
                const curUser = this.getCurrentUser();
                const sqlUsers = this._cache.NGUOI_DUNG || [];
                if (curUser) {
                    const matched = sqlUsers.find(u => u.nguoi_dung_id === curUser.nguoi_dung_id);
                    if (matched) this.setCurrentUser(matched);
                } else if (sqlUsers.length > 0) {
                    const defaultCustomer = sqlUsers.find(u => u.ten_dang_nhap === 'khachhang1') || sqlUsers[0];
                    this.setCurrentUser(defaultCustomer);
                }
                console.log(`✅ Đã đồng bộ dữ liệu trực tiếp từ SQL Server (${health.database})`);
                return true;
            }
        } catch (err) {
            this.mode = 'localstorage';
            this.dbInfo = { connected: false, error: err.message };
            console.warn('⚠️ Không tìm thấy Node.js SQL Server API, chuyển sang chế độ LocalStorage:', err.message);
        }
        return false;
    },

    // Khởi tạo DB nếu chưa có
    init() {
        Object.keys(INITIAL_DATA).forEach(table => {
            const key = STORAGE_KEY_PREFIX + table;
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(INITIAL_DATA[table]));
            }
        });

        // Tự động đồng bộ và bổ sung truyện mới vào localStorage nếu chưa có
        try {
            let currentBooks = this.get('TRUYEN');
            if (currentBooks && currentBooks.length > 0) {
                // Cập nhật bìa và thông tin truyện hiện có
                currentBooks.forEach(b => {
                    const initBook = INITIAL_DATA.TRUYEN.find(x => x.truyen_id === b.truyen_id);
                    if (initBook) {
                        b.anh_bia = initBook.anh_bia;
                        b.ten_truyen = initBook.ten_truyen;
                        b.mo_ta = initBook.mo_ta;
                        b.tac_gia = initBook.tac_gia;
                    }
                });
                // Thêm các truyện mới từ INITIAL_DATA nếu chưa có
                INITIAL_DATA.TRUYEN.forEach(initBook => {
                    if (!currentBooks.some(b => b.truyen_id === initBook.truyen_id)) {
                        currentBooks.push(initBook);
                    }
                });
                this.set('TRUYEN', currentBooks);
            } else {
                this.set('TRUYEN', INITIAL_DATA.TRUYEN);
            }

            // Đồng bộ chương đọc thử mới
            let currentChapters = this.get('CHUONG');
            if (currentChapters && currentChapters.length > 0) {
                INITIAL_DATA.CHUONG.forEach(initCh => {
                    if (!currentChapters.some(c => c.chuong_id === initCh.chuong_id)) {
                        currentChapters.push(initCh);
                    }
                });
                this.set('CHUONG', currentChapters);
            } else {
                this.set('CHUONG', INITIAL_DATA.CHUONG);
            }

            const currentCombos = this.get('COMBO');
            if (currentCombos && currentCombos.length > 0) {
                let updatedCombo = false;
                currentCombos.forEach(c => {
                    const initCombo = INITIAL_DATA.COMBO.find(x => x.combo_id === c.combo_id);
                    if (initCombo) {
                        c.anh_bia = initCombo.anh_bia;
                        c.ten_combo = initCombo.ten_combo;
                        updatedCombo = true;
                    }
                });
                if (updatedCombo) {
                    this.set('COMBO', currentCombos);
                }
            }

            // Đồng bộ tên Quản lý Nguyễn Ngọc Bảo Duy & nhân sự (NV Nội dung: Nguyễn Ngọc Bảo Duy, NV CSKH: Nguyễn Ngọc Bảo Duy)
            let currentUsers = this.get('NGUOI_DUNG');
            if (currentUsers && currentUsers.length > 0) {
                const adminUser = currentUsers.find(u => u.nguoi_dung_id === 1);
                if (adminUser) {
                    adminUser.ho_ten = 'Nguyễn Ngọc Bảo Duy';
                    adminUser.email = 'baoduy.admin@mangastore.vn';
                    adminUser.so_dien_thoai = '0935465457';
                    adminUser.dia_chi = 'Đà Nẵng';
                }
                const editorUser = currentUsers.find(u => u.nguoi_dung_id === 2);
                if (editorUser) {
                    editorUser.ho_ten = 'Nguyễn Ngọc Bảo Duy (NV Nội dung)';
                    editorUser.email = 'baoduy.noidung@mangastore.vn';
                }
                const cskhUser = currentUsers.find(u => u.nguoi_dung_id === 3);
                if (cskhUser) {
                    cskhUser.ho_ten = 'Nguyễn Ngọc Bảo Duy (NV CSKH & Đơn hàng)';
                    cskhUser.email = 'duy.nguyen@mangastore.vn';
                }
                this.set('NGUOI_DUNG', currentUsers);
            }
            let curUser = this.getCurrentUser();
            if (curUser) {
                if (curUser.nguoi_dung_id === 1) {
                    curUser.ho_ten = 'Nguyễn Ngọc Bảo Duy';
                    curUser.email = 'baoduy.admin@mangastore.vn';
                    curUser.so_dien_thoai = '0935465457';
                    curUser.dia_chi = 'Đà Nẵng';
                    this.setCurrentUser(curUser);
                } else if (curUser.nguoi_dung_id === 2) {
                    curUser.ho_ten = 'Nguyễn Ngọc Bảo Duy (NV Nội dung)';
                    curUser.email = 'baoduy.noidung@mangastore.vn';
                    this.setCurrentUser(curUser);
                } else if (curUser.nguoi_dung_id === 3) {
                    curUser.ho_ten = 'Nguyễn Ngọc Bảo Duy (NV CSKH & Đơn hàng)';
                    curUser.email = 'duy.nguyen@mangastore.vn';
                    this.setCurrentUser(curUser);
                }
            }

            // Đồng bộ kế hoạch nhập kho & đánh giá hiệu suất nhân viên
            let currentKeHoach = this.get('KE_HOACH_NHAP_KHO');
            if (currentKeHoach && currentKeHoach.length > 0) {
                currentKeHoach.forEach(kh => {
                    if (kh.nguoi_lap_id === 2) kh.nguoi_lap_ten = 'Nguyễn Ngọc Bảo Duy (NV Nội dung)';
                });
                this.set('KE_HOACH_NHAP_KHO', currentKeHoach);
            }

            let currentKPI = this.get('DANH_GIA_HIEU_SUAT');
            if (currentKPI && currentKPI.length > 0) {
                currentKPI.forEach(k => {
                    if (k.nhan_vien_id === 2) k.ten_nhan_vien = 'Nguyễn Ngọc Bảo Duy (NV Nội dung)';
                    if (k.nhan_vien_id === 3) k.ten_nhan_vien = 'Nguyễn Ngọc Bảo Duy (NV CSKH)';
                });
                this.set('DANH_GIA_HIEU_SUAT', currentKPI);
            }
            // Migration: Đảm bảo toàn bộ người dùng có cột diem_tich_luy
            currentUsers = this.get('NGUOI_DUNG');
            if (currentUsers && currentUsers.length > 0) {
                let updated = false;
                currentUsers.forEach(u => {
                    if (u.diem_tich_luy === undefined || u.diem_tich_luy === null) {
                        if (u.nguoi_dung_id === 4) u.diem_tich_luy = 85;
                        else if (u.nguoi_dung_id === 5) u.diem_tich_luy = 190;
                        else u.diem_tich_luy = 0;
                        updated = true;
                    }
                });
                if (updated) {
                    this.set('NGUOI_DUNG', currentUsers);
                }
            }

            // Đồng bộ voucher mẫu nếu chưa có voucher thăng hạng
            let currentVouchers = this.get('VOUCHER');
            if (currentVouchers && currentVouchers.length > 0) {
                let hasVoucherAn = currentVouchers.some(v => v.ma_code === 'BAC20K-AN');
                let hasVoucherBinh = currentVouchers.some(v => v.ma_code === 'VANG50K-BINH');
                let updatedVoucher = false;
                if (!hasVoucherAn) {
                    currentVouchers.push({
                        voucher_id: this.generateId('VOUCHER', 'voucher_id'),
                        ma_code: 'BAC20K-AN',
                        loai_giam: 'TIEN',
                        gia_tri_giam: 20000,
                        don_toi_thieu: 100000,
                        so_luot_su_dung: 1,
                        da_dung: 0,
                        ngay_bat_dau: '2026-01-01',
                        ngay_het_han: '2026-12-31',
                        trang_thai: 'HOAT_DONG',
                        mo_ta: 'Voucher độc quyền thăng hạng Bạc cho Nguyễn Văn An',
                        nguoi_nhan_id: 4
                    });
                    updatedVoucher = true;
                }
                if (!hasVoucherBinh) {
                    currentVouchers.push({
                        voucher_id: this.generateId('VOUCHER', 'voucher_id'),
                        ma_code: 'VANG50K-BINH',
                        loai_giam: 'TIEN',
                        gia_tri_giam: 50000,
                        don_toi_thieu: 200000,
                        so_luot_su_dung: 1,
                        da_dung: 0,
                        ngay_bat_dau: '2026-01-01',
                        ngay_het_han: '2026-12-31',
                        trang_thai: 'HOAT_DONG',
                        mo_ta: 'Voucher VIP thăng hạng Vàng cho Trần Thị Bình',
                        nguoi_nhan_id: 5
                    });
                    updatedVoucher = true;
                }
                if (updatedVoucher) {
                    this.set('VOUCHER', currentVouchers);
                }
            }
        } catch (e) {
            console.error('Error migrating books and covers:', e);
        }

        // Thiết lập người dùng hiện tại mặc định (Khách hàng Nguyễn Văn An hoặc giữ nguyên)
        if (!localStorage.getItem(STORAGE_KEY_PREFIX + 'CURRENT_USER')) {
            this.setCurrentUser(INITIAL_DATA.NGUOI_DUNG[3]); // khachhang1
        } else {
            let curUser = this.getCurrentUser();
            if (curUser) {
                const allUsers = this.get('NGUOI_DUNG');
                const found = allUsers.find(u => u.nguoi_dung_id === curUser.nguoi_dung_id);
                if (found) {
                    curUser.diem_tich_luy = found.diem_tich_luy ?? 0;
                    this.setCurrentUser(curUser);
                }
            }
        }

        // Khởi tạo giỏ hàng nếu chưa có
        if (!localStorage.getItem(STORAGE_KEY_PREFIX + 'CART')) {
            localStorage.setItem(STORAGE_KEY_PREFIX + 'CART', JSON.stringify([]));
        }
    },

    // Reset về dữ liệu gốc
    reset() {
        Object.keys(INITIAL_DATA).forEach(table => {
            const key = STORAGE_KEY_PREFIX + table;
            localStorage.setItem(key, JSON.stringify(INITIAL_DATA[table]));
            this._cache[table] = JSON.parse(JSON.stringify(INITIAL_DATA[table]));
        });
        localStorage.setItem(STORAGE_KEY_PREFIX + 'CART', JSON.stringify([]));
        this.setCurrentUser(INITIAL_DATA.NGUOI_DUNG[3]);
        return true;
    },

    async resetAsync() {
        if (this.mode === 'sqlserver') {
            try {
                const res = await fetch('/api/reset', { method: 'POST' });
                const payload = await res.json();
                if (payload.ok && payload.data) {
                    this._cache = payload.data;
                    Object.keys(payload.data).forEach(table => {
                        localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(payload.data[table]));
                    });
                    localStorage.setItem(STORAGE_KEY_PREFIX + 'CART', JSON.stringify([]));
                    const sqlUsers = payload.data.NGUOI_DUNG || INITIAL_DATA.NGUOI_DUNG;
                    const defaultCustomer = sqlUsers.find(u => u.ten_dang_nhap === 'khachhang1') || sqlUsers[0];
                    this.setCurrentUser(defaultCustomer);
                    return true;
                }
            } catch (err) {
                console.error('Lỗi reset SQL Server:', err);
            }
        }
        return this.reset();
    },

    // Lấy dữ liệu từ bảng
    get(table) {
        if (this.mode === 'sqlserver' && Array.isArray(this._cache[table])) {
            return this._cache[table];
        }
        const key = STORAGE_KEY_PREFIX + table;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },

    // Ghi dữ liệu vào bảng (lưu LocalStorage + đồng bộ SQL Server qua API)
    set(table, data) {
        this._cache[table] = data;
        const key = STORAGE_KEY_PREFIX + table;
        localStorage.setItem(key, JSON.stringify(data));

        if (this.mode === 'sqlserver') {
            const snapshot = JSON.parse(JSON.stringify(data));
            const prev = this._syncQueues[table] || Promise.resolve();
            this._syncQueues[table] = prev.then(() =>
                fetch('/api/tables/' + encodeURIComponent(table), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ rows: snapshot })
                }).then(r => {
                    if (!r.ok) {
                        return r.json().then(e => console.error(`Lỗi lưu bảng ${table} lên SQL Server:`, e.error));
                    }
                }).catch(err => {
                    console.error(`Lỗi mạng khi đồng bộ bảng ${table} lên SQL Server:`, err);
                })
            );
        }
    },

    // Lấy user đang đăng nhập
    getCurrentUser() {
        const user = localStorage.getItem(STORAGE_KEY_PREFIX + 'CURRENT_USER');
        return user ? JSON.parse(user) : null;
    },

    // Đổi user đang đăng nhập
    setCurrentUser(user) {
        localStorage.setItem(STORAGE_KEY_PREFIX + 'CURRENT_USER', JSON.stringify(user));
    },

    // Giỏ hàng
    getCart() {
        const cart = localStorage.getItem(STORAGE_KEY_PREFIX + 'CART');
        return cart ? JSON.parse(cart) : [];
    },

    setCart(cart) {
        localStorage.setItem(STORAGE_KEY_PREFIX + 'CART', JSON.stringify(cart));
    },

    addToCart(item) {
        const cart = this.getCart();
        const existing = cart.find(x => x.truyen_id === item.truyen_id && x.isCombo === item.isCombo);
        if (existing) {
            existing.so_luong += (item.so_luong || 1);
        } else {
            cart.push({
                truyen_id: item.truyen_id,
                ten: item.ten,
                anh_bia: item.anh_bia,
                don_gia: item.don_gia,
                so_luong: item.so_luong || 1,
                isCombo: !!item.isCombo
            });
        }
        this.setCart(cart);
        return cart;
    },

    removeFromCart(index) {
        const cart = this.getCart();
        cart.splice(index, 1);
        this.setCart(cart);
        return cart;
    },

    updateCartQuantity(index, quantity) {
        const cart = this.getCart();
        if (cart[index]) {
            if (quantity <= 0) {
                cart.splice(index, 1);
            } else {
                cart[index].so_luong = quantity;
            }
            this.setCart(cart);
        }
        return cart;
    },

    clearCart() {
        this.setCart([]);
    },

    // ================= HẠNG THÀNH VIÊN & ĐIỂM TÍCH LŨY =================
    MEMBERSHIP_TIERS: [
        {
            id: 'DONG',
            name: 'Đồng',
            minPoints: 0,
            icon: '🥉',
            badgeClass: 'tier-dong',
            color: '#b45309',
            bg: '#fef3c7',
            borderColor: '#fde68a',
            benefit: 'Tích lũy 1 điểm cho mỗi 10.000đ chi tiêu.',
            voucherPrefix: null,
            voucherDiscount: 0,
            minOrder: 0
        },
        {
            id: 'BAC',
            name: 'Bạc',
            minPoints: 50,
            icon: '🥈',
            badgeClass: 'tier-bac',
            color: '#475569',
            bg: '#f1f5f9',
            borderColor: '#cbd5e1',
            benefit: 'Nhận ngay Voucher giảm 20.000đ khi thăng hạng. Ưu tiên đóng gói & giao hàng.',
            voucherPrefix: 'BAC20K',
            voucherDiscount: 20000,
            minOrder: 100000
        },
        {
            id: 'VANG',
            name: 'Vàng',
            minPoints: 150,
            icon: '🥇',
            badgeClass: 'tier-vang',
            color: '#b45309',
            bg: '#fffbeb',
            borderColor: '#fcd34d',
            benefit: 'Nhận ngay Voucher VIP giảm 50.000đ khi thăng hạng. Miễn phí vận chuyển & Quà sinh nhật.',
            voucherPrefix: 'VANG50K',
            voucherDiscount: 50000,
            minOrder: 200000
        }
    ],

    // Lấy thông tin hạng từ điểm số
    getTierByPoints(points = 0) {
        const p = Number(points) || 0;
        if (p >= 150) return this.MEMBERSHIP_TIERS[2]; // Vàng
        if (p >= 50) return this.MEMBERSHIP_TIERS[1];  // Bạc
        return this.MEMBERSHIP_TIERS[0];              // Đồng
    },

    // Lấy thông tin hạng kế tiếp và số điểm cần thêm
    getNextTier(points = 0) {
        const p = Number(points) || 0;
        if (p >= 150) {
            return { nextTier: null, neededPoints: 0, progress: 100 };
        }
        if (p >= 50) {
            const nextTier = this.MEMBERSHIP_TIERS[2];
            const needed = 150 - p;
            const progress = Math.min(100, Math.round(((p - 50) / (150 - 50)) * 100));
            return { nextTier, neededPoints: needed, progress };
        }
        const nextTier = this.MEMBERSHIP_TIERS[1];
        const needed = 50 - p;
        const progress = Math.min(100, Math.round((p / 50) * 100));
        return { nextTier, neededPoints: needed, progress };
    },

    // Lấy danh sách voucher thuộc quyền sở hữu của user
    getUserVouchers(userId) {
        const uid = Number(userId);
        const vouchers = this.get('VOUCHER');
        return vouchers.filter(v => v.nguoi_nhan_id === uid || v.nguoi_dung_id === uid || (!v.nguoi_nhan_id && !v.nguoi_dung_id));
    },

    // Tích điểm mua hàng và tự động thăng hạng + phát voucher
    addRewardPoints(userId, pointsToAdd, reason = 'Mua hàng') {
        const users = this.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id === Number(userId));
        if (!user) return { success: false, message: 'Không tìm thấy người dùng' };

        const oldPoints = Number(user.diem_tich_luy) || 0;
        const oldTier = this.getTierByPoints(oldPoints);
        const newPoints = Math.max(0, oldPoints + Number(pointsToAdd));
        user.diem_tich_luy = newPoints;

        const newTier = this.getTierByPoints(newPoints);
        let leveledUp = false;
        let issuedVoucher = null;

        // Kiểm tra xem có vượt mốc hạng cao hơn không
        if (newTier.minPoints > oldTier.minPoints) {
            leveledUp = true;
            // Tự động phát hành voucher thăng hạng độc quyền
            if (newTier.voucherPrefix) {
                const vouchers = this.get('VOUCHER');
                const randomSuffix = Math.floor(1000 + Math.random() * 9000);
                const userTag = user.ten_dang_nhap ? user.ten_dang_nhap.toUpperCase() : `U${user.nguoi_dung_id}`;
                const voucherCode = `${newTier.voucherPrefix}-${userTag}-${randomSuffix}`;
                
                issuedVoucher = {
                    voucher_id: this.generateId('VOUCHER', 'voucher_id'),
                    ma_code: voucherCode,
                    loai_giam: 'TIEN',
                    gia_tri_giam: newTier.voucherDiscount,
                    don_toi_thieu: newTier.minOrder,
                    so_luot_su_dung: 1,
                    da_dung: 0,
                    ngay_bat_dau: new Date().toISOString().substring(0, 10),
                    ngay_het_han: '2026-12-31',
                    trang_thai: 'HOAT_DONG',
                    mo_ta: `Voucher quà tặng thăng hạng ${newTier.name} cho ${user.ho_ten}`,
                    nguoi_nhan_id: user.nguoi_dung_id
                };

                vouchers.unshift(issuedVoucher);
                this.set('VOUCHER', vouchers);
            }
        }

        this.set('NGUOI_DUNG', users);

        // Cập nhật session user nếu trùng với user hiện tại
        const curUser = this.getCurrentUser();
        if (curUser && curUser.nguoi_dung_id === user.nguoi_dung_id) {
            curUser.diem_tich_luy = newPoints;
            this.setCurrentUser(curUser);
        }

        return {
            success: true,
            user,
            oldPoints,
            newPoints,
            pointsAdded: pointsToAdd,
            oldTier,
            newTier,
            leveledUp,
            issuedVoucher
        };
    },

    // Format tiền tệ Việt Nam VNĐ (VD: 35.000 đ)
    formatMoney(amount) {
        if (isNaN(amount) || amount === null || amount === undefined) return '0 đ';
        return Number(amount).toLocaleString('vi-VN') + ' đ';
    },

    // Sinh ID mới cho bất kỳ bảng nào
    generateId(table, idKey) {
        const list = this.get(table);
        if (!list || list.length === 0) return 1;
        const maxId = Math.max(...list.map(x => x[idKey] || 0));
        return maxId + 1;
    }
};

// Tự động khởi tạo ngay khi tải thư viện
DB.init();

