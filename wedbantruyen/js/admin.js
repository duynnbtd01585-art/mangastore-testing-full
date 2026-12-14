/**
 * ADMIN.JS - LOGIC XỬ LÝ CỔNG QUẢN TRỊ & NHÂN VIÊN
 * MANGA STORE - DỰ ÁN WEBSITE BÁN TRUYỆN GIẤY NHÓM 11
 */

const Admin = {
    currentTab: 'dashboard',

    init() {
        this.renderDbStatus();
        this.syncRoleWithDB();
        this.renderCurrentTab();
        this.updateSidebarBadges();
    },

    renderDbStatus() {
        const badge = document.getElementById('adminDbStatusBadge');
        if (!badge) return;
        if (DB.mode === 'sqlserver') {
            badge.style.background = '#ecfdf5';
            badge.style.color = '#059669';
            badge.style.border = '1px solid #a7f3d0';
            badge.innerHTML = `<i class="fas fa-database"></i> SQL Server: ${DB.dbInfo.database || 'MangaStoreDB'}`;
            badge.title = `Đang kết nối trực tiếp SQL Server (${DB.dbInfo.server})`;
        } else {
            badge.style.background = '#fffbeb';
            badge.style.color = '#d97706';
            badge.style.border = '1px solid #fde68a';
            badge.innerHTML = `<i class="fas fa-hdd"></i> Chế độ LocalStorage`;
            badge.title = DB.dbInfo.error || 'Chưa kết nối SQL Server';
        }
    },

    // ================= 1. ĐỒNG BỘ VAI TRÒ =================
    syncRoleWithDB() {
        let user = DB.getCurrentUser();
        // Mặc định nếu người dùng chưa là nhân viên thì đặt là Quản lý để trải nghiệm
        if (!user || user.vai_tro === 'KHACH_HANG') {
            const users = DB.get('NGUOI_DUNG');
            user = users.find(u => u.vai_tro === 'QUAN_LY') || users[0];
            DB.setCurrentUser(user);
        }

        const selector = document.getElementById('adminRoleSelector');
        if (selector) selector.value = user.nguoi_dung_id;

        const roleTitle = document.getElementById('sidebarRoleTitle');
        const userName = document.getElementById('sidebarUserName');
        const profName = document.getElementById('userProfileName');
        const profRole = document.getElementById('userProfileRole');
        const profAvatar = document.getElementById('userAvatarText');

        if (user.vai_tro === 'QUAN_LY') {
            if (roleTitle) roleTitle.innerText = '👑 QUẢN LÝ (ADMIN)';
            if (profRole) profRole.innerText = 'Toàn quyền quản trị';
            if (profAvatar) profAvatar.innerText = 'QL';
        } else if (user.vai_tro === 'NV_NOI_DUNG') {
            if (roleTitle) roleTitle.innerText = '📝 NV BIÊN TẬP NỘI DUNG';
            if (profRole) profRole.innerText = 'Phụ trách truyện & kho';
            if (profAvatar) profAvatar.innerText = 'BT';
        } else if (user.vai_tro === 'NV_CSKH') {
            if (roleTitle) roleTitle.innerText = '🎧 NV CHĂM SÓC KHÁCH HÀNG';
            if (profRole) profRole.innerText = 'Phụ trách đơn & hỗ trợ';
            if (profAvatar) profAvatar.innerText = 'CS';
        }

        if (userName) userName.innerText = user.ho_ten;
        if (profName) profName.innerText = user.ho_ten;

        // Tự động phân quyền hiển thị menu
        this.applyRolePermissions(user.vai_tro);
    },

    switchRole(userId) {
        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id == userId);
        if (user) {
            DB.setCurrentUser(user);
            this.syncRoleWithDB();
            this.showToast(`Đã chuyển vai trò: ${user.ho_ten} (${user.vai_tro})`, 'info');
        }
    },

    applyRolePermissions(role) {
        const secContent = document.getElementById('secContent');
        const secCSKH = document.getElementById('secCSKH');
        const secManager = document.getElementById('secManager');

        // Mặc định hiện tất cả nhưng highlight hoặc thông báo nếu không đủ quyền
        if (role === 'NV_NOI_DUNG') {
            if (secManager) secManager.style.opacity = '0.5';
            if (secCSKH) secCSKH.style.opacity = '0.5';
            if (secContent) secContent.style.opacity = '1';
        } else if (role === 'NV_CSKH') {
            if (secManager) secManager.style.opacity = '0.5';
            if (secContent) secContent.style.opacity = '0.5';
            if (secCSKH) secCSKH.style.opacity = '1';
        } else {
            if (secManager) secManager.style.opacity = '1';
            if (secContent) secContent.style.opacity = '1';
            if (secCSKH) secCSKH.style.opacity = '1';
        }
    },

    switchTab(tabId, element) {
        this.currentTab = tabId;

        // Ẩn tất cả tab
        document.querySelectorAll('.admin-tab-content').forEach(tab => {
            tab.style.display = 'none';
        });

        // Bỏ active trên sidebar
        document.querySelectorAll('.sidebar-menu-item').forEach(item => {
            item.classList.remove('active');
        });

        // Bật tab được chọn
        const target = document.getElementById(`tab-${tabId}`);
        if (target) target.style.display = 'block';
        if (element) element.classList.add('active');

        this.renderCurrentTab();
    },

    renderCurrentTab() {
        switch (this.currentTab) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'books':
                this.renderBooks();
                break;
            case 'categories':
                this.renderCategories();
                break;
            case 'stockPlan':
                this.renderStockPlan();
                break;
            case 'orders':
                this.renderOrders();
                break;
            case 'complaints':
                this.renderComplaints();
                break;
            case 'reviews':
                this.renderReviews();
                break;
            case 'liveChat':
                this.renderLiveChat();
                break;
            case 'approvals':
                this.renderApprovals();
                break;
            case 'pricing':
                this.renderPricing();
                break;
            case 'combos':
                this.renderCombos();
                break;
            case 'flashsale':
                this.renderFlashSale();
                break;
            case 'vouchers':
                this.renderVouchers();
                break;
            case 'staffPerformance':
                this.renderStaffPerformance();
                break;
            case 'membership':
                this.renderMembership();
                break;
        }
        this.updateSidebarBadges();
    },

    updateSidebarBadges() {
        const books = DB.get('TRUYEN');
        const orders = DB.get('DON_HANG');
        const cancelReqs = DB.get('YEU_CAU_HUY_DON').filter(r => r.trang_thai === 'CHO_DUYET');
        const returnReqs = DB.get('DOI_TRA').filter(r => r.trang_thai === 'CHO_DUYET');
        const pendingOrders = orders.filter(o => o.trang_thai_don === 'CHO_XAC_NHAN');

        const bBooks = document.getElementById('badgeBooksCount');
        const bPending = document.getElementById('badgePendingOrders');
        const bAppr = document.getElementById('badgeApprovals');

        if (bBooks) bBooks.innerText = books.length;
        if (bPending) bPending.innerText = pendingOrders.length;
        if (bAppr) bAppr.innerText = cancelReqs.length + returnReqs.length;
    },

    // ================= 2. DASHBOARD =================
    renderDashboard() {
        const orders = DB.get('DON_HANG');
        const books = DB.get('TRUYEN');

        // Tính tổng doanh thu (loại trừ đơn đã hủy hoặc từ chối)
        const totalRevenue = orders.reduce((sum, o) => {
            if (o.trang_thai_don !== 'DA_HUY' && o.trang_thai_don !== 'TU_CHOI') return sum + o.tong_tien;
            return sum;
        }, 0);

        const lowStockBooks = books.filter(b => b.so_luong_ton <= 10);

        document.getElementById('statTotalRevenue').innerText = DB.formatMoney(totalRevenue);
        document.getElementById('statTotalOrders').innerText = orders.length;
        document.getElementById('statTotalBooks').innerText = books.length;
        document.getElementById('statLowStock').innerText = lowStockBooks.length;

        // Top sản phẩm
        const topSellingTbody = document.getElementById('topSellingTableBody');
        if (topSellingTbody) {
            const sorted = [...books].sort((a,b) => (b.so_danh_gia || 0) - (a.so_danh_gia || 0)).slice(0, 5);
            topSellingTbody.innerHTML = sorted.map(b => `
                <tr>
                    <td style="font-weight: 600;">${b.ten_truyen}</td>
                    <td style="color: #ff5722; font-weight: 700;">${DB.formatMoney(b.gia_hien_tai)}</td>
                    <td><span style="color: #eab308;">★ ${b.so_sao_tb || 5}</span> (${b.so_danh_gia || 0})</td>
                    <td><span class="status-pill ${b.so_luong_ton <= 10 ? 'pill-danger' : 'pill-success'}">${b.so_luong_ton} cuốn</span></td>
                </tr>
            `).join('');
        }

        // Đơn hàng gần đây
        const recentOrdersTbody = document.getElementById('recentOrdersTableBody');
        if (recentOrdersTbody) {
            recentOrdersTbody.innerHTML = orders.slice(0, 5).map(o => `
                <tr>
                    <td style="font-weight: 700;">#${o.ma_don}</td>
                    <td>${o.ho_ten_nguoi_nhan}</td>
                    <td style="font-weight: 700; color: #ff5722;">${DB.formatMoney(o.tong_tien)}</td>
                    <td>${this.getStatusBadge(o.trang_thai_don)}</td>
                </tr>
            `).join('');
        }
    },

    exportReport() {
        const orders = DB.get('DON_HANG');
        const books = DB.get('TRUYEN');
        const totalRev = orders.filter(o => o.trang_thai_don !== 'DA_HUY' && o.trang_thai_don !== 'TU_CHOI').reduce((s, o) => s + o.tong_tien, 0);

        alert(`BÁO CÁO KINH DOANH MANGA STORE\n` +
              `-----------------------------------------\n` +
              `- Tổng số đơn hàng: ${orders.length}\n` +
              `- Tổng doanh thu: ${DB.formatMoney(totalRev)}\n` +
              `- Tổng số đầu sách đang quản lý: ${books.length}\n` +
              `- Số sách cảnh báo tồn kho thấp: ${books.filter(b=>b.so_luong_ton<=10).length} cuốn\n` +
              `-----------------------------------------\n` +
              `Trạng thái: Xuất file báo cáo thành công!`);
    },

    // ================= 3. QUẢN LÝ TRUYỆN =================
    renderBooks() {
        const books = DB.get('TRUYEN');
        const categories = DB.get('DANH_MUC');
        const tbody = document.getElementById('booksTableBody');
        if (!tbody) return;

        tbody.innerHTML = books.map(b => {
            const cat = categories.find(c => c.danh_muc_id === b.danh_muc_id);
            return `
                <tr>
                    <td><b>#${b.truyen_id}</b></td>
                    <td><img src="${b.anh_bia}" style="width: 45px; height: 60px; object-fit: cover; object-position: top center; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.15);"></td>
                    <td>
                        <div style="font-weight: 700;">${b.ten_truyen}</div>
                        <div style="font-size: 0.8rem; color: #64748b;">Tác giả: ${b.tac_gia}</div>
                    </td>
                    <td><span class="status-pill pill-info">${cat ? cat.ten_danh_muc : 'Chưa phân loại'}</span></td>
                    <td style="font-weight: 700; color: #ff5722;">${DB.formatMoney(b.gia_hien_tai)}</td>
                    <td>
                        <span class="status-pill ${b.so_luong_ton <= 10 ? 'pill-danger' : 'pill-success'}">
                            ${b.so_luong_ton} cuốn
                        </span>
                    </td>
                    <td><span class="status-pill pill-success">${b.trang_thai}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="Admin.openEditBookModal(${b.truyen_id})"><i class="fas fa-edit"></i> Sửa</button>
                        <button class="btn btn-danger btn-sm" onclick="Admin.deleteBook(${b.truyen_id})"><i class="fas fa-trash"></i> Xóa</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openAddBookModal() {
        const categories = DB.get('DANH_MUC');
        const body = `
            <form onsubmit="Admin.submitAddBook(event)">
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Tên truyện *</label>
                    <input type="text" id="mbTitle" class="form-control" required placeholder="VD: One Piece - Tập 106">
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Tác giả *</label>
                        <input type="text" id="mbAuthor" class="form-control" required placeholder="VD: Eiichiro Oda">
                    </div>
                    <div class="form-group">
                        <label>Danh mục thể loại *</label>
                        <select id="mbCategory" class="form-control" required>
                            ${categories.map(c => `<option value="${c.danh_muc_id}">${c.ten_danh_muc}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Giá bán niêm yết (VNĐ) *</label>
                        <input type="number" id="mbPrice" class="form-control" required value="35000">
                    </div>
                    <div class="form-group">
                        <label>Số lượng nhập kho ban đầu *</label>
                        <input type="number" id="mbStock" class="form-control" required value="50">
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Link ảnh bìa URL</label>
                    <input type="text" id="mbImage" class="form-control" value="images/one_piece.jpg">
                </div>
                <div class="form-group" style="margin-bottom: 16px;">
                    <label>Mô tả nội dung tóm tắt</label>
                    <textarea id="mbDesc" class="form-control" style="height: 70px; resize: none;"></textarea>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Lưu Đầu Truyện</button>
                </div>
            </form>
        `;

        this.openModal('Thêm Đầu Truyện Mới', body);
    },

    submitAddBook(event) {
        event.preventDefault();
        const books = DB.get('TRUYEN');
        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 2 };

        const newBook = {
            truyen_id: DB.generateId('TRUYEN', 'truyen_id'),
            ten_truyen: document.getElementById('mbTitle').value.trim(),
            tac_gia: document.getElementById('mbAuthor').value.trim(),
            danh_muc_id: parseInt(document.getElementById('mbCategory').value),
            gia_hien_tai: parseInt(document.getElementById('mbPrice').value),
            gia_goc: Math.round(parseInt(document.getElementById('mbPrice').value) * 1.15),
            so_luong_ton: parseInt(document.getElementById('mbStock').value),
            anh_bia: document.getElementById('mbImage').value.trim(),
            mo_ta: document.getElementById('mbDesc').value.trim(),
            trang_thai: 'DANG_BAN',
            so_sao_tb: 5.0,
            so_danh_gia: 0,
            nguoi_tao_id: currentUser.nguoi_dung_id,
            ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        books.unshift(newBook);
        DB.set('TRUYEN', books);

        this.closeModal();
        this.renderBooks();
        this.showToast(`Đã thêm truyện "${newBook.ten_truyen}" thành công!`, 'success');
    },

    openEditBookModal(bookId) {
        const books = DB.get('TRUYEN');
        const book = books.find(b => b.truyen_id === bookId);
        if (!book) return;

        const newPrice = prompt(`Cập nhật giá bán mới cho "${book.ten_truyen}" (VNĐ):`, book.gia_hien_tai);
        if (newPrice !== null && !isNaN(newPrice)) {
            const newStock = prompt(`Cập nhật số lượng tồn kho mới:`, book.so_luong_ton);
            if (newStock !== null && !isNaN(newStock)) {
                book.gia_hien_tai = parseInt(newPrice);
                book.so_luong_ton = parseInt(newStock);
                DB.set('TRUYEN', books);
                this.renderBooks();
                this.showToast(`Đã cập nhật thông tin truyện #${bookId}!`, 'success');
            }
        }
    },

    deleteBook(bookId) {
        if (confirm(`Bạn có chắc chắn muốn xóa đầu truyện #${bookId} khỏi hệ thống?`)) {
            let books = DB.get('TRUYEN');
            books = books.filter(b => b.truyen_id !== bookId);
            DB.set('TRUYEN', books);
            this.renderBooks();
            this.showToast(`Đã xóa truyện #${bookId}!`, 'info');
        }
    },

    // ================= 4. PHÂN LOẠI DANH MỤC =================
    renderCategories() {
        const categories = DB.get('DANH_MUC');
        const books = DB.get('TRUYEN');
        const tbody = document.getElementById('categoryTableBody');
        if (!tbody) return;

        tbody.innerHTML = categories.map(c => {
            const count = books.filter(b => b.danh_muc_id === c.danh_muc_id).length;
            return `
                <tr>
                    <td><b>#${c.danh_muc_id}</b></td>
                    <td style="font-weight: 700;">${c.ten_danh_muc}</td>
                    <td>${c.mo_ta}</td>
                    <td><span class="status-pill pill-purple">${count} truyện</span></td>
                    <td>
                        <button class="btn btn-danger btn-sm" onclick="Admin.deleteCategory(${c.danh_muc_id})"><i class="fas fa-trash"></i> Xóa</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    addCategoryPrompt() {
        const name = prompt('Nhập tên thể loại / danh mục mới:');
        if (name && name.trim()) {
            const desc = prompt('Nhập mô tả thể loại:');
            const categories = DB.get('DANH_MUC');
            categories.push({
                danh_muc_id: DB.generateId('DANH_MUC', 'danh_muc_id'),
                ten_danh_muc: name.trim(),
                mo_ta: desc ? desc.trim() : '',
                danh_muc_cha_id: null
            });
            DB.set('DANH_MUC', categories);
            this.renderCategories();
            this.showToast(`Đã thêm danh mục "${name}"!`, 'success');
        }
    },

    deleteCategory(catId) {
        if (confirm(`Xóa thể loại #${catId}?`)) {
            let categories = DB.get('DANH_MUC');
            categories = categories.filter(c => c.danh_muc_id !== catId);
            DB.set('DANH_MUC', categories);
            this.renderCategories();
            this.showToast('Đã xóa thể loại!', 'info');
        }
    },

    // ================= 6. KẾ HOẠCH NHẬP KHO =================
    renderStockPlan() {
        const plans = DB.get('KE_HOACH_NHAP_KHO');
        const tbody = document.getElementById('stockPlanTableBody');
        if (!tbody) return;

        tbody.innerHTML = plans.map(p => `
            <tr>
                <td><b>#KH-${p.ke_hoach_id}</b></td>
                <td>
                    <div style="font-weight: 700;">${p.tieu_de}</div>
                    <div style="font-size: 0.8rem; color: #64748b;">${p.ghi_chu}</div>
                </td>
                <td>${p.nguoi_lap_ten}</td>
                <td>${p.ngay_lap}</td>
                <td>
                    <ul style="list-style: none; font-size: 0.85rem;">
                        ${p.chi_tiet.map(ct => `<li>• ${ct.ten_truyen}: <b>${ct.so_luong_nhap} cuốn</b> (Giá: ${DB.formatMoney(ct.gia_nhap_du_kien)})</li>`).join('')}
                    </ul>
                </td>
                <td>
                    ${p.trang_thai === 'DA_DUYET' 
                        ? '<span class="status-pill pill-success"><i class="fas fa-check"></i> Đã Duyệt</span>' 
                        : `<button class="btn btn-warning btn-sm" onclick="Admin.approveStockPlan(${p.ke_hoach_id})"><i class="fas fa-stamp"></i> Duyệt Kế Hoạch</button>`}
                </td>
            </tr>
        `).join('');
    },

    openCreateStockPlanModal() {
        const books = DB.get('TRUYEN');
        const body = `
            <form onsubmit="Admin.submitStockPlan(event)">
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Tiêu đề kế hoạch nhập kho *</label>
                    <input type="text" id="spTitle" class="form-control" required placeholder="VD: Bổ sung truyện hot đợt 3 tháng 11">
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Chọn truyện nhập *</label>
                        <select id="spBook" class="form-control">
                            ${books.map(b => `<option value="${b.truyen_id}">${b.ten_truyen} (Tồn hiện tại: ${b.so_luong_ton})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Số lượng nhập *</label>
                        <input type="number" id="spQty" class="form-control" value="100" required>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 16px;">
                    <label>Ghi chú lý do nhập</label>
                    <textarea id="spNote" class="form-control" style="height: 60px;"></textarea>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-paper-plane"></i> Gửi Quản Lý Phê Duyệt</button>
                </div>
            </form>
        `;
        this.openModal('Lập Kế Hoạch Nhập Kho', body);
    },

    submitStockPlan(event) {
        event.preventDefault();
        const plans = DB.get('KE_HOACH_NHAP_KHO');
        const books = DB.get('TRUYEN');
        const bookId = parseInt(document.getElementById('spBook').value);
        const book = books.find(b => b.truyen_id === bookId);
        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 2, ho_ten: 'Nguyễn Ngọc Bảo Duy' };

        const newPlan = {
            ke_hoach_id: DB.generateId('KE_HOACH_NHAP_KHO', 'ke_hoach_id'),
            tieu_de: document.getElementById('spTitle').value.trim(),
            nguoi_lap_id: currentUser.nguoi_dung_id,
            nguoi_lap_ten: currentUser.ho_ten,
            nguoi_duyet_id: null,
            ngay_lap: new Date().toISOString().replace('T', ' ').substring(0, 19),
            trang_thai: 'CHO_DUYET',
            ghi_chu: document.getElementById('spNote').value.trim(),
            chi_tiet: [
                {
                    truyen_id: bookId,
                    ten_truyen: book ? book.ten_truyen : 'Truyện',
                    so_luong_nhap: parseInt(document.getElementById('spQty').value),
                    gia_nhap_du_kien: 25000
                }
            ]
        };

        plans.unshift(newPlan);
        DB.set('KE_HOACH_NHAP_KHO', plans);

        this.closeModal();
        this.renderStockPlan();
        this.showToast('Kế hoạch nhập kho đã lập và gửi Quản lý phê duyệt thành công!', 'success');
    },

    approveStockPlan(planId) {
        const plans = DB.get('KE_HOACH_NHAP_KHO');
        const books = DB.get('TRUYEN');
        const plan = plans.find(p => p.ke_hoach_id === planId);
        if (plan) {
            plan.trang_thai = 'DA_DUYET';
            plan.nguoi_duyet_id = 1;

            // Cộng thêm số lượng tồn kho cho các sách trong kế hoạch
            plan.chi_tiet.forEach(item => {
                const book = books.find(b => b.truyen_id === item.truyen_id);
                if (book) {
                    book.so_luong_ton += item.so_luong_nhap;
                }
            });

            DB.set('TRUYEN', books);
            DB.set('KE_HOACH_NHAP_KHO', plans);

            this.renderStockPlan();
            this.showToast(`Quản lý đã phê duyệt kế hoạch #${planId} và cộng tồn kho sách!`, 'success');
        }
    },

    // ================= 7. XỬ LÝ ĐƠN HÀNG (NV CSKH) =================
    renderOrders() {
        const orders = DB.get('DON_HANG');
        const tbody = document.getElementById('adminOrdersTableBody');
        if (!tbody) return;

        tbody.innerHTML = orders.map(o => `
            <tr>
                <td>
                    <div style="font-weight: 800;">#${o.ma_don}</div>
                    <div style="font-size: 0.75rem; color: #64748b;">${o.ngay_dat}</div>
                </td>
                <td>
                    <div style="font-weight: 600;">${o.ho_ten_nguoi_nhan}</div>
                    <div style="font-size: 0.8rem; color: #64748b;">${o.so_dien_thoai}</div>
                </td>
                <td style="max-width: 200px; font-size: 0.85rem;">${o.dia_chi_giao}</td>
                <td style="font-weight: 800; color: #ff5722;">${DB.formatMoney(o.tong_tien)}</td>
                <td>
                    <span class="status-pill ${o.trang_thai_thanh_toan === 'DA_THANH_TOAN' ? 'pill-success' : 'pill-warning'}">
                        ${o.trang_thai_thanh_toan === 'DA_THANH_TOAN' ? 'Đã TT' : 'Chưa TT'} (${o.phuong_thuc_thanh_toan})
                    </span>
                </td>
                <td>${this.getStatusBadge(o.trang_thai_don)}</td>
                <td>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                        ${o.trang_thai_don === 'CHO_XAC_NHAN' ? `
                            <button class="btn btn-primary btn-sm" onclick="Admin.updateOrderStatus(${o.don_hang_id}, 'DA_XAC_NHAN')"><i class="fas fa-check"></i> Xác Nhận</button>
                            <button class="btn btn-danger btn-sm" onclick="Admin.openRejectOrderModal(${o.don_hang_id})"><i class="fas fa-times"></i> Từ Chối</button>
                        ` : ''}

                        ${o.trang_thai_don === 'DA_XAC_NHAN' ? `
                            <button class="btn btn-info btn-sm" style="color:white;" onclick="Admin.updateOrderStatus(${o.don_hang_id}, 'DANG_GIAO')"><i class="fas fa-truck"></i> Giao Hàng</button>
                            <button class="btn btn-danger btn-sm" onclick="Admin.openRejectOrderModal(${o.don_hang_id})"><i class="fas fa-times"></i> Từ Chối</button>
                        ` : ''}

                        ${o.trang_thai_don === 'DANG_GIAO' ? `
                            <button class="btn btn-success btn-sm" onclick="Admin.updateOrderStatus(${o.don_hang_id}, 'DA_GIAO')"><i class="fas fa-box"></i> Đã Giao Xong</button>
                            <button class="btn btn-danger btn-sm" onclick="Admin.openRejectOrderModal(${o.don_hang_id})"><i class="fas fa-ban"></i> Giao Thất Bại</button>
                        ` : ''}

                        ${(o.trang_thai_don === 'DA_GIAO' || o.trang_thai_don === 'DA_HUY' || o.trang_thai_don === 'TU_CHOI') ? `
                            <span style="font-size: 0.78rem; color: #64748b;">Đã hoàn tất xử lý</span>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    },

    restoreOrderInventoryAndFlashSale(order) {
        if (!order || !Array.isArray(order.san_pham)) return;
        const books = DB.get('TRUYEN');
        const flashSales = DB.get('FLASH_SALE');
        let fsChanged = false;

        order.san_pham.forEach(item => {
            if (!item.isCombo && item.truyen_id) {
                const b = books.find(book => book.truyen_id === item.truyen_id);
                if (b) b.so_luong_ton += item.so_luong;
                flashSales.forEach(fs => {
                    const fsItem = (fs.san_pham || []).find(sp => sp.truyen_id === item.truyen_id);
                    if (fsItem) {
                        fsItem.da_ban = Math.max(0, (fsItem.da_ban || 0) - item.so_luong);
                        fsChanged = true;
                    }
                });
            }
        });

        DB.set('TRUYEN', books);
        if (fsChanged) DB.set('FLASH_SALE', flashSales);
    },

    openRejectOrderModal(orderId) {
        const orders = DB.get('DON_HANG');
        const order = orders.find(o => o.don_hang_id === orderId);
        if (!order) return;

        const isShipping = order.trang_thai_don === 'DANG_GIAO';
        const title = isShipping ? `Xác Nhận Giao Thất Bại - #${order.ma_don}` : `Từ Chối Duyệt Đơn - #${order.ma_don}`;

        const body = `
            <form onsubmit="Admin.submitRejectOrder(event)">
                <input type="hidden" id="rejectOrderId" value="${order.don_hang_id}">
                <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px; margin-bottom: 14px; font-size: 0.85rem; color: #991b1b;">
                    <div><b>Khách hàng:</b> ${order.ho_ten_nguoi_nhan} (${order.so_dien_thoai})</div>
                    <div><b>Giá trị đơn:</b> ${DB.formatMoney(order.tong_tien)}</div>
                    <div style="margin-top: 4px; color: #b91c1c;"><i class="fas fa-info-circle"></i> Khi từ chối, tồn kho sách, lượt bán Flash Sale và điểm tích lũy của đơn này sẽ được tự động hoàn lại.</div>
                </div>

                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Chọn lý do nhanh:</label>
                    <select class="form-control" onchange="if(this.value) document.getElementById('rejectReasonInput').value = this.value;">
                        <option value="">-- Chọn lý do phổ biến hoặc tự nhập bên dưới --</option>
                        <option value="Không liên hệ được khách hàng để xác nhận đơn">Không liên hệ được khách hàng để xác nhận đơn</option>
                        <option value="Sản phẩm tạm hết hàng / lỗi in ấn tại kho">Sản phẩm tạm hết hàng / lỗi in ấn tại kho</option>
                        <option value="Địa chỉ giao hàng không hợp lệ hoặc ngoài vùng phục vụ">Địa chỉ giao hàng không hợp lệ hoặc ngoài vùng phục vụ</option>
                        <option value="Khách hàng từ chối nhận hàng khi shipper giao tới">Khách hàng từ chối nhận hàng khi shipper giao tới</option>
                    </select>
                </div>

                <div class="form-group" style="margin-bottom: 16px;">
                    <label>Lý do chi tiết gửi khách hàng *</label>
                    <textarea id="rejectReasonInput" class="form-control" style="height: 80px;" required placeholder="Nhập lý do từ chối duyệt đơn / giao hàng..."></textarea>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Đóng</button>
                    <button type="submit" class="btn btn-danger"><i class="fas fa-ban"></i> Xác Nhận Từ Chối Đơn</button>
                </div>
            </form>
        `;

        this.openModal(title, body);
    },

    submitRejectOrder(event) {
        event.preventDefault();
        const orderId = Number(document.getElementById('rejectOrderId').value);
        const reason = document.getElementById('rejectReasonInput').value.trim();

        const orders = DB.get('DON_HANG');
        const orderHistory = DB.get('LICH_SU_TRANG_THAI_DON');
        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 3 };
        const order = orders.find(o => o.don_hang_id === orderId);
        if (!order) return;

        order.trang_thai_don = 'TU_CHOI';
        order.nhan_vien_xac_nhan_id = currentUser.nguoi_dung_id;
        order.ghi_chu = order.ghi_chu ? `${order.ghi_chu} | [Từ chối duyệt: ${reason}]` : `[Từ chối duyệt: ${reason}]`;

        // Hoàn tồn kho & Flash Sale
        this.restoreOrderInventoryAndFlashSale(order);

        // Hoàn lại điểm tích lũy đã cộng từ đơn này (nếu có)
        const pointsToRevert = Number(order.diem_tich_luy_nhan) || 0;
        if (order.nguoi_dung_id && pointsToRevert > 0) {
            DB.addRewardPoints(order.nguoi_dung_id, -pointsToRevert, `Hoàn điểm do từ chối đơn ${order.ma_don}`);
        }

        // Ghi audit log
        orderHistory.push({
            ls_id: DB.generateId('LICH_SU_TRANG_THAI_DON', 'ls_id'),
            don_hang_id: orderId,
            nhan_vien_id: currentUser.nguoi_dung_id,
            trang_thai: 'TU_CHOI',
            ghi_chu: `Nhân viên từ chối duyệt đơn: ${reason}`,
            thoi_gian: new Date().toISOString().replace('T', ' ').substring(0, 19)
        });

        DB.set('DON_HANG', orders);
        DB.set('LICH_SU_TRANG_THAI_DON', orderHistory);

        this.closeModal();
        this.renderOrders();
        this.updateSidebarBadges();
        this.showToast(`Đã từ chối duyệt đơn #${order.ma_don} và hoàn tồn kho!`, 'warning');
    },

    updateOrderStatus(orderId, newStatus) {
        const orders = DB.get('DON_HANG');
        const orderHistory = DB.get('LICH_SU_TRANG_THAI_DON');
        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 3 };

        const order = orders.find(o => o.don_hang_id === orderId);
        if (order) {
            order.trang_thai_don = newStatus;
            if (newStatus === 'DA_XAC_NHAN') {
                order.nhan_vien_xac_nhan_id = currentUser.nguoi_dung_id;
            }
            if (newStatus === 'DA_GIAO') {
                order.trang_thai_thanh_toan = 'DA_THANH_TOAN';
            }

            // Ghi audit log
            orderHistory.push({
                ls_id: DB.generateId('LICH_SU_TRANG_THAI_DON', 'ls_id'),
                don_hang_id: orderId,
                nhan_vien_id: currentUser.nguoi_dung_id,
                trang_thai: newStatus,
                ghi_chu: `Nhân viên cập nhật trạng thái đơn thành ${newStatus}`,
                thoi_gian: new Date().toISOString().replace('T', ' ').substring(0, 19)
            });

            DB.set('DON_HANG', orders);
            DB.set('LICH_SU_TRANG_THAI_DON', orderHistory);

            this.renderOrders();
            this.showToast(`Đã chuyển đơn #${order.ma_don} sang "${newStatus}"!`, 'success');
        }
    },

    getStatusBadge(status) {
        switch (status) {
            case 'CHO_XAC_NHAN':
                return '<span class="status-pill pill-warning"><i class="fas fa-clock"></i> Chờ duyệt</span>';
            case 'DA_XAC_NHAN':
                return '<span class="status-pill pill-info"><i class="fas fa-check"></i> Đã xác nhận</span>';
            case 'DANG_GIAO':
                return '<span class="status-pill pill-purple"><i class="fas fa-shipping-fast"></i> Đang giao</span>';
            case 'DA_GIAO':
                return '<span class="status-pill pill-success"><i class="fas fa-check-double"></i> Đã giao</span>';
            case 'DA_HUY':
                return '<span class="status-pill pill-danger"><i class="fas fa-ban"></i> Đã hủy</span>';
            case 'TU_CHOI':
                return '<span class="status-pill pill-danger"><i class="fas fa-times-circle"></i> Từ chối duyệt</span>';
            default:
                return `<span class="status-pill">${status}</span>`;
        }
    },

    // ================= 8. XỬ LÝ KHIẾU NẠI =================
    renderComplaints() {
        const complaints = DB.get('KHIEU_NAI');
        const tbody = document.getElementById('complaintsTableBody');
        if (!tbody) return;

        tbody.innerHTML = complaints.map(c => `
            <tr>
                <td>#${c.khieu_nai_id}</td>
                <td><b>${c.ho_ten || 'Khách hàng'}</b></td>
                <td>#DH-${c.don_hang_id}</td>
                <td>${c.noi_dung}</td>
                <td><i style="color: #475569;">${c.phan_hoi || 'Chưa phản hồi'}</i></td>
                <td>
                    <span class="status-pill ${c.trang_thai === 'DA_XU_LY' ? 'pill-success' : 'pill-warning'}">
                        ${c.trang_thai === 'DA_XU_LY' ? 'Đã xử lý' : 'Chờ xử lý'}
                    </span>
                </td>
                <td>
                    ${c.trang_thai !== 'DA_XU_LY' ? `
                        <button class="btn btn-primary btn-sm" onclick="Admin.replyComplaint(${c.khieu_nai_id})"><i class="fas fa-reply"></i> Trả Lời</button>
                    ` : '<span style="font-size: 0.8rem; color: #10b981;">Hoàn tất</span>'}
                </td>
            </tr>
        `).join('');
    },

    replyComplaint(id) {
        const reply = prompt('Nhập nội dung phản hồi xử lý khiếu nại gửi tới khách hàng:');
        if (reply && reply.trim()) {
            const complaints = DB.get('KHIEU_NAI');
            const c = complaints.find(item => item.khieu_nai_id === id);
            if (c) {
                c.phan_hoi = reply.trim();
                c.trang_thai = 'DA_XU_LY';
                c.nhan_vien_xu_ly_id = 3;
                DB.set('KHIEU_NAI', complaints);
                this.renderComplaints();
                this.showToast('Đã giải quyết và lưu phản hồi khiếu nại!', 'success');
            }
        }
    },

    // ================= 9. DUYỆT BÌNH LUẬN =================
    renderReviews() {
        const reviews = DB.get('DANH_GIA');
        const books = DB.get('TRUYEN');
        const tbody = document.getElementById('reviewsAdminTableBody');
        if (!tbody) return;

        tbody.innerHTML = reviews.map(r => {
            const book = books.find(b => b.truyen_id === r.truyen_id);
            return `
                <tr>
                    <td>#${r.danh_gia_id}</td>
                    <td style="font-weight: 700;">${book ? book.ten_truyen : 'Truyện #' + r.truyen_id}</td>
                    <td>${r.ten_nguoi_dung}</td>
                    <td><span style="color: #eab308;">${'★'.repeat(r.so_sao)}</span></td>
                    <td>${r.noi_dung}</td>
                    <td>
                        <span class="status-pill ${r.trang_thai_duyet === 'DA_DUYET' ? 'pill-success' : (r.trang_thai_duyet === 'BI_TU_CHOI' ? 'pill-danger' : 'pill-warning')}">
                            ${r.trang_thai_duyet}
                        </span>
                    </td>
                    <td>
                        ${r.trang_thai_duyet !== 'DA_DUYET' ? `
                            <button class="btn btn-success btn-sm" onclick="Admin.moderateReview(${r.danh_gia_id}, 'DA_DUYET')"><i class="fas fa-check"></i> Duyệt</button>
                        ` : ''}
                        ${r.trang_thai_duyet !== 'BI_TU_CHOI' ? `
                            <button class="btn btn-danger btn-sm" onclick="Admin.moderateReview(${r.danh_gia_id}, 'BI_TU_CHOI')"><i class="fas fa-ban"></i> Ẩn</button>
                        ` : ''}
                    </td>
                </tr>
            `;
        }).join('');
    },

    moderateReview(id, status) {
        const reviews = DB.get('DANH_GIA');
        const r = reviews.find(item => item.danh_gia_id === id);
        if (r) {
            r.trang_thai_duyet = status;
            r.nguoi_duyet_id = 3;
            DB.set('DANH_GIA', reviews);
            this.renderReviews();
            this.showToast(`Đã cập nhật trạng thái bình luận thành ${status}!`, 'info');
        }
    },

    // ================= 10. TRỰC CHAT CSKH =================
    renderLiveChat() {
        const messages = DB.get('TIN_NHAN_HO_TRO');
        const container = document.getElementById('adminChatContainer');
        if (!container) return;

        container.innerHTML = messages.map(m => `
            <div style="background: ${m.nguoi_gui === 'NV_CSKH' ? '#eff6ff' : '#ffffff'}; border: 1px solid #e2e8f0; padding: 10px 14px; border-radius: 8px; align-self: ${m.nguoi_gui === 'NV_CSKH' ? 'flex-end' : 'flex-start'}; max-width: 80%;">
                <div style="font-weight: 700; font-size: 0.8rem; color: ${m.nguoi_gui === 'NV_CSKH' ? '#2563eb' : '#ea580c'};">
                    ${m.nguoi_gui === 'NV_CSKH' ? 'Nhân viên CSKH (Bạn)' : 'Khách hàng #' + m.khach_hang_id} - ${m.thoi_gian}
                </div>
                <div style="font-size: 0.9rem; margin-top: 4px;">${m.noi_dung}</div>
            </div>
        `).join('');

        container.scrollTop = container.scrollHeight;
    },

    sendStaffReply() {
        const input = document.getElementById('adminChatReplyInput');
        const text = input.value.trim();
        if (!text) return;

        const messages = DB.get('TIN_NHAN_HO_TRO');
        messages.push({
            tin_nhan_id: DB.generateId('TIN_NHAN_HO_TRO', 'tin_nhan_id'),
            khach_hang_id: 4,
            nhan_vien_id: 3,
            nguoi_gui: 'NV_CSKH',
            noi_dung: text,
            thoi_gian: new Date().toISOString().replace('T', ' ').substring(0, 19)
        });

        DB.set('TIN_NHAN_HO_TRO', messages);
        input.value = '';
        this.renderLiveChat();
        this.showToast('Đã gửi tin nhắn phản hồi tới khách hàng!', 'success');
    },

    // ================= 11. PHÊ DUYỆT VƯỢT CẤP (QUẢN LÝ) =================
    renderApprovals() {
        const cancelReqs = DB.get('YEU_CAU_HUY_DON');
        const returnReqs = DB.get('DOI_TRA');

        // Yêu cầu hủy đơn
        const tbodyCancel = document.getElementById('cancelRequestsTableBody');
        if (tbodyCancel) {
            tbodyCancel.innerHTML = cancelReqs.map(cr => `
                <tr>
                    <td><b>#YC-${cr.yc_huy_id}</b></td>
                    <td>#DH-${cr.don_hang_id}</td>
                    <td>${cr.ly_do}</td>
                    <td>${cr.ngay_tao}</td>
                    <td><span class="status-pill ${cr.trang_thai === 'DA_DUYET' ? 'pill-success' : (cr.trang_thai === 'TU_CHOI' ? 'pill-danger' : 'pill-warning')}">${cr.trang_thai}</span></td>
                    <td>
                        ${cr.trang_thai === 'CHO_DUYET' ? `
                            <button class="btn btn-success btn-sm" onclick="Admin.approveCancelOrder(${cr.yc_huy_id}, ${cr.don_hang_id}, true)"><i class="fas fa-check"></i> Chấp Thuận Hủy</button>
                            <button class="btn btn-danger btn-sm" onclick="Admin.approveCancelOrder(${cr.yc_huy_id}, ${cr.don_hang_id}, false)"><i class="fas fa-times"></i> Từ Chối</button>
                        ` : '<span style="font-size:0.8rem; color:#64748b;">Đã quyết định</span>'}
                    </td>
                </tr>
            `).join('');
        }

        // Yêu cầu đổi trả
        const tbodyReturn = document.getElementById('returnRequestsTableBody');
        if (tbodyReturn) {
            tbodyReturn.innerHTML = returnReqs.map(rr => `
                <tr>
                    <td><b>#DT-${rr.doi_tra_id}</b></td>
                    <td>#DH-${rr.don_hang_id}</td>
                    <td><span class="status-pill pill-purple">${rr.loai_yeu_cau}</span></td>
                    <td>${rr.ly_do}</td>
                    <td style="font-weight: 700; color: #ff5722;">${DB.formatMoney(rr.tien_den_bu)}</td>
                    <td><span class="status-pill ${rr.trang_thai === 'DA_DUYET' ? 'pill-success' : 'pill-warning'}">${rr.trang_thai}</span></td>
                    <td>
                        ${rr.trang_thai === 'CHO_DUYET' ? `
                            <button class="btn btn-success btn-sm" onclick="Admin.approveReturn(${rr.doi_tra_id}, true)"><i class="fas fa-check"></i> Duyệt Đền Bù</button>
                            <button class="btn btn-danger btn-sm" onclick="Admin.approveReturn(${rr.doi_tra_id}, false)"><i class="fas fa-times"></i> Từ Chối</button>
                        ` : '<span style="font-size:0.8rem; color:#64748b;">Đã duyệt</span>'}
                    </td>
                </tr>
            `).join('');
        }
    },

    approveCancelOrder(ycId, orderId, isApproved) {
        const cancelReqs = DB.get('YEU_CAU_HUY_DON');
        const orders = DB.get('DON_HANG');

        const req = cancelReqs.find(r => r.yc_huy_id === ycId);
        const order = orders.find(o => o.don_hang_id === orderId);

        if (req && order) {
            if (isApproved) {
                req.trang_thai = 'DA_DUYET';
                order.trang_thai_don = 'DA_HUY';
                this.restoreOrderInventoryAndFlashSale(order);
                this.showToast(`Quản lý đã DUYỆT hủy đơn #${order.ma_don} và hoàn tồn kho!`, 'success');
            } else {
                req.trang_thai = 'TU_CHOI';
                this.showToast(`Quản lý đã TỪ CHỐI yêu cầu hủy đơn #${order.ma_don}!`, 'warning');
            }

            req.nguoi_duyet_id = 1;
            DB.set('YEU_CAU_HUY_DON', cancelReqs);
            DB.set('DON_HANG', orders);
            this.renderApprovals();
        }
    },

    approveReturn(dtId, isApproved) {
        const returns = DB.get('DOI_TRA');
        const ret = returns.find(r => r.doi_tra_id === dtId);
        if (ret) {
            ret.trang_thai = isApproved ? 'DA_DUYET' : 'TU_CHOI';
            ret.nguoi_duyet_id = 1;
            DB.set('DOI_TRA', returns);
            this.renderApprovals();
            this.showToast(`Đã duyệt yêu cầu đổi trả #${dtId}!`, 'info');
        }
    },

    // ================= 12. CẤU HÌNH BẢNG GIÁ =================
    renderPricing() {
        const pricings = DB.get('BANG_GIA');
        const books = DB.get('TRUYEN');
        const tbody = document.getElementById('pricingTableBody');
        if (!tbody) return;

        tbody.innerHTML = pricings.map(p => {
            const book = books.find(b => b.truyen_id === p.truyen_id);
            const margin = Math.round(((p.gia_ban - p.gia_nhap) / p.gia_ban) * 100);
            return `
                <tr>
                    <td><b>#BG-${p.bang_gia_id}</b></td>
                    <td style="font-weight: 700;">${book ? book.ten_truyen : 'Truyện #' + p.truyen_id}</td>
                    <td>${DB.formatMoney(p.gia_nhap)}</td>
                    <td style="font-weight: 700; color: #ff5722;">${DB.formatMoney(p.gia_ban)}</td>
                    <td><span class="status-pill pill-success">+${margin}% Lãi</span></td>
                    <td>${p.nguoi_cau_hinh}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="Admin.editPricingPrompt(${p.bang_gia_id})"><i class="fas fa-edit"></i> Chỉnh Giá</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    editPricingPrompt(bgId) {
        const pricings = DB.get('BANG_GIA');
        const p = pricings.find(x => x.bang_gia_id === bgId);
        if (p) {
            const newCost = prompt('Nhập giá nhập mới (giá vốn):', p.gia_nhap);
            const newPrice = prompt('Nhập giá bán lẻ mới:', p.gia_ban);
            if (newCost && newPrice && !isNaN(newCost) && !isNaN(newPrice)) {
                p.gia_nhap = parseInt(newCost);
                p.gia_ban = parseInt(newPrice);
                DB.set('BANG_GIA', pricings);
                this.renderPricing();
                this.showToast('Cấu hình bảng giá đã cập nhật!', 'success');
            }
        }
    },

    // ================= 13. COMBO TRUYỆN =================
    renderCombos() {
        const combos = DB.get('COMBO');
        const tbody = document.getElementById('combosTableBody');
        if (!tbody) return;

        tbody.innerHTML = combos.map(c => `
            <tr>
                <td>#${c.combo_id}</td>
                <td><img src="${c.anh_bia}" style="width: 45px; height: 55px; object-fit: cover; border-radius: 4px;"></td>
                <td>
                    <div style="font-weight: 700;">${c.ten_combo}</div>
                    <div style="font-size: 0.8rem; color: #64748b;">${c.mo_ta}</div>
                </td>
                <td style="font-weight: 700; color: #ea580c;">${DB.formatMoney(c.gia_combo)}</td>
                <td style="text-decoration: line-through; color: #94a3b8;">${DB.formatMoney(c.gia_goc_tong)}</td>
                <td><span class="status-pill pill-success">${c.trang_thai}</span></td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="Admin.deleteCombo(${c.combo_id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    },

    openAddComboModal() {
        const body = `
            <form onsubmit="Admin.submitAddCombo(event)">
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Tên gói combo *</label>
                    <input type="text" id="cbName" class="form-control" required placeholder="VD: Combo Doraemon Đại Chiến Cả Bộ">
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Giá combo ưu đãi (VNĐ) *</label>
                        <input type="number" id="cbPrice" class="form-control" required value="200000">
                    </div>
                    <div class="form-group">
                        <label>Giá gốc tổng (VNĐ) *</label>
                        <input type="number" id="cbOriginalPrice" class="form-control" required value="260000">
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Ảnh bìa combo URL</label>
                    <input type="text" id="cbImage" class="form-control" value="images/combo_kimetsu.jpg">
                </div>
                <div class="form-group" style="margin-bottom: 16px;">
                    <label>Mô tả quà tặng hoặc ưu đãi đi kèm</label>
                    <textarea id="cbDesc" class="form-control" style="height: 60px;"></textarea>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Tạo Combo</button>
                </div>
            </form>
        `;
        this.openModal('Tạo Gói Combo Truyện Mới', body);
    },

    submitAddCombo(event) {
        event.preventDefault();
        const combos = DB.get('COMBO');
        const newCombo = {
            combo_id: DB.generateId('COMBO', 'combo_id'),
            ten_combo: document.getElementById('cbName').value.trim(),
            mo_ta: document.getElementById('cbDesc').value.trim(),
            gia_combo: parseInt(document.getElementById('cbPrice').value),
            gia_goc_tong: parseInt(document.getElementById('cbOriginalPrice').value),
            trang_thai: 'DANG_BAN',
            nguoi_tao_id: 1,
            anh_bia: document.getElementById('cbImage').value.trim(),
            danh_sach_truyen: [1, 2]
        };

        combos.push(newCombo);
        DB.set('COMBO', combos);

        this.closeModal();
        this.renderCombos();
        this.showToast(`Đã tạo combo "${newCombo.ten_combo}" thành công!`, 'success');
    },

    deleteCombo(comboId) {
        if (confirm(`Xóa combo #${comboId}?`)) {
            let combos = DB.get('COMBO');
            combos = combos.filter(c => c.combo_id !== comboId);
            DB.set('COMBO', combos);
            this.renderCombos();
            this.showToast('Đã xóa combo!', 'info');
        }
    },

    // ================= 14. THIẾT LẬP FLASH SALE =================
    renderFlashSale() {
        const flashSales = DB.get('FLASH_SALE');
        const container = document.getElementById('flashSaleConfigContent');
        if (!container || flashSales.length === 0) return;

        const fs = flashSales[0];
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 20px;">
                <div>
                    <h3 style="color: #be123c;"><i class="fas fa-bolt"></i> ${fs.ten_chuong_trinh}</h3>
                    <p style="font-size: 0.85rem; color: #64748b; margin-top: 4px;">Thời gian: từ ${fs.ngay_bat_dau} đến ${fs.ngay_ket_thuc}</p>
                </div>
                <span class="status-pill pill-danger" style="font-size: 0.85rem;"><i class="fas fa-play"></i> ĐANG DIỄN RA</span>
            </div>

            <h4 style="margin-bottom: 10px;">Sản phẩm đang áp dụng giảm giá sốc:</h4>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Mã Truyện</th>
                        <th>Giá Giảm Flash Sale</th>
                        <th>Số Lượng Mở Bán</th>
                        <th>Đã Bán</th>
                    </tr>
                </thead>
                <tbody>
                    ${fs.san_pham.map(sp => `
                        <tr>
                            <td><b>Truyện ID #${sp.truyen_id}</b></td>
                            <td style="font-weight: 700; color: #be123c;">${DB.formatMoney(sp.gia_sale)}</td>
                            <td>${sp.so_luong_gioi_han} cuốn</td>
                            <td><span class="status-pill pill-purple">${sp.da_ban} cuốn</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top: 20px; text-align: right;">
                <button class="btn btn-primary" onclick="alert('Đã đồng bộ lại đợt Flash Sale!')"><i class="fas fa-sync"></i> Làm Mới Đợt Sale</button>
            </div>
        `;
    },

    // ================= 15. QUẢN LÝ VOUCHER =================
    renderVouchers() {
        const vouchers = DB.get('VOUCHER');
        const tbody = document.getElementById('vouchersTableBody');
        if (!tbody) return;

        tbody.innerHTML = vouchers.map(v => `
            <tr>
                <td>#${v.voucher_id}</td>
                <td><span style="font-family: monospace; font-weight: 800; background: #fff7ed; color: #ea580c; padding: 3px 8px; border-radius: 4px; border: 1px dashed #fdba74;">${v.ma_code}</span></td>
                <td style="font-weight: 700; color: #16a34a;">-${DB.formatMoney(v.gia_tri_giam)}</td>
                <td>Đơn từ ${DB.formatMoney(v.don_toi_thieu)}</td>
                <td>${v.da_dung} / ${v.so_luot_su_dung} lượt</td>
                <td>${v.ngay_het_han}</td>
                <td><span class="status-pill ${v.trang_thai === 'HOAT_DONG' ? 'pill-success' : 'pill-danger'}">${v.trang_thai}</span></td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="Admin.deleteVoucher(${v.voucher_id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    },

    openAddVoucherModal() {
        const body = `
            <form onsubmit="Admin.submitAddVoucher(event)">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Mã Voucher (Code) *</label>
                        <input type="text" id="vcCode" class="form-control" style="text-transform: uppercase;" required placeholder="VD: TRIAN15K">
                    </div>
                    <div class="form-group">
                        <label>Số tiền giảm (VNĐ) *</label>
                        <input type="number" id="vcAmount" class="form-control" required value="15000">
                    </div>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Giá trị đơn tối thiểu (VNĐ) *</label>
                        <input type="number" id="vcMinOrder" class="form-control" required value="120000">
                    </div>
                    <div class="form-group">
                        <label>Số lượt sử dụng tối đa *</label>
                        <input type="number" id="vcLimit" class="form-control" required value="100">
                    </div>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 15px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Phát Hành Voucher</button>
                </div>
            </form>
        `;
        this.openModal('Tạo Mã Giảm Giá Mới', body);
    },

    submitAddVoucher(event) {
        event.preventDefault();
        const vouchers = DB.get('VOUCHER');
        const newVoucher = {
            voucher_id: DB.generateId('VOUCHER', 'voucher_id'),
            ma_code: document.getElementById('vcCode').value.trim().toUpperCase(),
            loai_giam: 'TIEN',
            gia_tri_giam: parseInt(document.getElementById('vcAmount').value),
            don_toi_thieu: parseInt(document.getElementById('vcMinOrder').value),
            so_luot_su_dung: parseInt(document.getElementById('vcLimit').value),
            da_dung: 0,
            ngay_bat_dau: '2026-01-01',
            ngay_het_han: '2026-12-31',
            trang_thai: 'HOAT_DONG'
        };

        vouchers.unshift(newVoucher);
        DB.set('VOUCHER', vouchers);

        this.closeModal();
        this.renderVouchers();
        this.showToast(`Đã tạo mã giảm giá ${newVoucher.ma_code} thành công!`, 'success');
    },

    deleteVoucher(id) {
        if (confirm(`Xóa voucher #${id}?`)) {
            let vouchers = DB.get('VOUCHER');
            vouchers = vouchers.filter(v => v.voucher_id !== id);
            DB.set('VOUCHER', vouchers);
            this.renderVouchers();
            this.showToast('Đã xóa mã voucher!', 'info');
        }
    },

    // ================= 16. ĐÁNH GIÁ HIỆU SUẤT NHÂN VIÊN =================
    renderStaffPerformance() {
        const list = DB.get('DANH_GIA_HIEU_SUAT');
        const tbody = document.getElementById('staffPerformanceTableBody');
        if (!tbody) return;

        tbody.innerHTML = list.map(item => `
            <tr>
                <td><b>${item.ky_danh_gia}</b></td>
                <td style="font-weight: 700;">${item.ten_nhan_vien}</td>
                <td><span class="status-pill pill-success" style="font-size: 0.9rem;">⭐ ${item.diem}/10</span></td>
                <td>${item.nhan_xet}</td>
            </tr>
        `).join('');
    },

    openAddStaffReviewModal() {
        const body = `
            <form onsubmit="Admin.submitStaffReview(event)">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Nhân viên được đánh giá *</label>
                        <select id="srStaff" class="form-control" required>
                            <option value="Nguyễn Ngọc Bảo Duy (NV Nội dung)">Nguyễn Ngọc Bảo Duy (NV Nội dung)</option>
                            <option value="Nguyễn Ngọc Bảo Duy (NV CSKH)">Nguyễn Ngọc Bảo Duy (NV CSKH)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Kỳ đánh giá *</label>
                        <input type="text" id="srPeriod" class="form-control" value="Tháng 11/2026" required>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Điểm hiệu suất KPI (Thang 10) *</label>
                    <input type="number" id="srScore" class="form-control" step="0.1" min="1" max="10" value="9.5" required>
                </div>
                <div class="form-group" style="margin-bottom: 16px;">
                    <label>Nhận xét cụ thể của Quản lý *</label>
                    <textarea id="srComment" class="form-control" style="height: 70px;" required placeholder="Đánh giá thái độ làm việc, tốc độ xử lý đơn và kế hoạch..."></textarea>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Lưu Kết Quả</button>
                </div>
            </form>
        `;
        this.openModal('Đánh Giá Hiệu Suất KPI Nhân Viên', body);
    },

    submitStaffReview(event) {
        event.preventDefault();
        const reviews = DB.get('DANH_GIA_HIEU_SUAT');
        const newReview = {
            dg_hieu_suat_id: DB.generateId('DANH_GIA_HIEU_SUAT', 'dg_hieu_suat_id'),
            nhan_vien_id: 2,
            ten_nhan_vien: document.getElementById('srStaff').value,
            quan_ly_id: 1,
            ky_danh_gia: document.getElementById('srPeriod').value.trim(),
            diem: parseFloat(document.getElementById('srScore').value),
            nhan_xet: document.getElementById('srComment').value.trim()
        };

        reviews.unshift(newReview);
        DB.set('DANH_GIA_HIEU_SUAT', reviews);

        this.closeModal();
        this.renderStaffPerformance();
        this.showToast('Đã lưu kết quả đánh giá KPI nhân viên thành công!', 'success');
    },

    // ================= 17. HẠNG THÀNH VIÊN & ĐIỂM TÍCH LŨY =================
    renderMembership() {
        const users = DB.get('NGUOI_DUNG');
        const orders = DB.get('DON_HANG');
        const vouchers = DB.get('VOUCHER');
        const customers = users.filter(u => u.vai_tro === 'KHACH_HANG');

        let totalPts = 0;
        let goldCount = 0;
        let silverCount = 0;
        let bronzeCount = 0;

        customers.forEach(c => {
            const pts = Number(c.diem_tich_luy) || 0;
            totalPts += pts;
            const t = DB.getTierByPoints(pts);
            if (t.id === 'VANG') goldCount++;
            else if (t.id === 'BAC') silverCount++;
            else bronzeCount++;
        });

        const elTotalUsers = document.getElementById('memTotalUsers');
        const elGold = document.getElementById('memGoldUsers');
        const elSilver = document.getElementById('memSilverUsers');
        const elBronze = document.getElementById('memBronzeUsers');
        const elTotalPts = document.getElementById('memTotalPoints');

        if (elTotalUsers) elTotalUsers.innerText = customers.length;
        if (elGold) elGold.innerText = goldCount;
        if (elSilver) elSilver.innerText = silverCount;
        if (elBronze) elBronze.innerText = bronzeCount;
        if (elTotalPts) elTotalPts.innerText = totalPts.toLocaleString('vi-VN');

        const tbody = document.getElementById('membershipTableBody');
        if (!tbody) return;

        tbody.innerHTML = customers.map(c => {
            const pts = Number(c.diem_tich_luy) || 0;
            const tier = DB.getTierByPoints(pts);

            const userOrders = orders.filter(o => o.nguoi_dung_id === c.nguoi_dung_id);
            const totalSpent = userOrders.filter(o => o.trang_thai_don !== 'DA_HUY' && o.trang_thai_don !== 'TU_CHOI').reduce((sum, o) => sum + (o.tong_tien || 0), 0);
            const userVouchers = vouchers.filter(v => v.nguoi_nhan_id === c.nguoi_dung_id);

            return `
                <tr>
                    <td>#${c.nguoi_dung_id}</td>
                    <td>
                        <div style="font-weight: 700; color: #1e293b;">${c.ho_ten}</div>
                        <div style="font-size: 0.78rem; color: #64748b;">User: @${c.ten_dang_nhap}</div>
                    </td>
                    <td>
                        <div style="font-size: 0.85rem;">${c.email}</div>
                        <div style="font-size: 0.8rem; color: #64748b;">${c.so_dien_thoai || 'N/A'}</div>
                    </td>
                    <td>
                        <span style="font-weight: 800; font-size: 1.05rem; color: #ea580c; background: #fff7ed; padding: 4px 10px; border-radius: 6px; border: 1px dashed #fdba74;">
                            ${pts} <small style="font-size: 0.75rem;">điểm</small>
                        </span>
                    </td>
                    <td>
                        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 20px; font-weight: 700; font-size: 0.82rem; background: ${tier.bg}; color: ${tier.color}; border: 1px solid ${tier.borderColor};">
                            ${tier.icon} Hạng ${tier.name}
                        </span>
                    </td>
                    <td style="font-weight: 700; color: #16a34a;">${DB.formatMoney(totalSpent)}</td>
                    <td><b>${userOrders.length}</b> đơn</td>
                    <td>
                        ${userVouchers.length > 0 ? userVouchers.map(v => `
                            <div style="font-size: 0.75rem; font-family: monospace; font-weight: 700; color: #c2410c; background: #ffedd5; padding: 2px 6px; border-radius: 4px; margin-bottom: 2px; display: inline-block;">
                                ${v.ma_code} (-${DB.formatMoney(v.gia_tri_giam)})
                            </div>
                        `).join('<br>') : '<span style="font-size: 0.78rem; color: #94a3b8;">Chưa có</span>'}
                    </td>
                    <td>
                        <button class="btn btn-primary btn-sm" onclick="Admin.openAdjustPointsModal(${c.nguoi_dung_id})" title="Cộng hoặc điều chỉnh điểm">
                            <i class="fas fa-coins"></i> Tặng/Sửa Điểm
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openAdjustPointsModal(userId) {
        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id === Number(userId));
        if (!user) return;

        const currentPoints = Number(user.diem_tich_luy) || 0;
        const currentTier = DB.getTierByPoints(currentPoints);

        const body = `
            <form onsubmit="Admin.submitAdjustPoints(event)">
                <input type="hidden" id="adjustUserId" value="${user.nguoi_dung_id}">
                <div style="margin-bottom: 16px; background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
                    <div style="font-size: 0.95rem; font-weight: 700; color: #1e293b;">${user.ho_ten} (@${user.ten_dang_nhap})</div>
                    <div style="font-size: 0.85rem; color: #64748b; margin-top: 4px;">
                        Điểm tích lũy hiện tại: <b style="color: #ea580c; font-size: 1rem;">${currentPoints} điểm</b> 
                        (Hạng: <b style="color: ${currentTier.color};">${currentTier.icon} ${currentTier.name}</b>)
                    </div>
                </div>

                <div class="form-group" style="margin-bottom: 14px;">
                    <label class="form-label">Loại Thao Tác Điểm *</label>
                    <select class="form-control" id="adjustActionType">
                        <option value="ADD">➕ Cộng thêm điểm thưởng (Mua hàng / Tri ân)</option>
                        <option value="SET">📝 Đặt lại chính xác số điểm (Ghi đè điểm mới)</option>
                        <option value="DEDUCT">➖ Trừ bớt điểm (Hoàn hàng / Vi phạm)</option>
                    </select>
                </div>

                <div class="form-group" style="margin-bottom: 14px;">
                    <label class="form-label">Số Điểm Cần Thao Tác *</label>
                    <input type="number" class="form-control" id="adjustPointsValue" min="1" max="10000" placeholder="VD: 50, 100, 150..." required>
                    <small style="color: #64748b; font-size: 0.78rem;">
                        💡 Mẹo: Nhập để vượt mốc 50đ (Hạng Bạc) hoặc 150đ (Hạng Vàng) sẽ tự động kích hoạt cấp phát Voucher thăng hạng!
                    </small>
                </div>

                <div class="form-group" style="margin-bottom: 18px;">
                    <label class="form-label">Lý Do / Ghi Chú *</label>
                    <input type="text" class="form-control" id="adjustReason" value="Quản trị viên cộng điểm thưởng tri ân khách hàng" required>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                    <button type="button" class="btn btn-secondary" onclick="Admin.closeModal()">Hủy</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-check"></i> Xác Nhận Cập Nhật Điểm</button>
                </div>
            </form>
        `;

        this.openModal(`Điều Chỉnh Điểm Tích Lũy - ${user.ho_ten}`, body);
    },

    submitAdjustPoints(event) {
        event.preventDefault();
        const userId = Number(document.getElementById('adjustUserId').value);
        const action = document.getElementById('adjustActionType').value;
        const val = Number(document.getElementById('adjustPointsValue').value) || 0;
        const reason = document.getElementById('adjustReason').value;

        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id === userId);
        if (!user) return;

        let delta = 0;
        if (action === 'ADD') {
            delta = val;
        } else if (action === 'DEDUCT') {
            delta = -val;
        } else if (action === 'SET') {
            delta = val - (Number(user.diem_tich_luy) || 0);
        }

        const res = DB.addRewardPoints(userId, delta, reason);
        this.closeModal();

        if (res.leveledUp) {
            this.showToast(`🎉 CHÚC MỪNG: Khách hàng ${user.ho_ten} đã được thăng lên ${res.newTier.icon} Hạng ${res.newTier.name} và tự động nhận Voucher ${res.issuedVoucher ? res.issuedVoucher.ma_code : ''}!`, 'success');
        } else {
            this.showToast(`Đã cập nhật điểm cho khách hàng ${user.ho_ten}! Điểm mới: ${res.newPoints} điểm.`, 'success');
        }

        this.renderMembership();
    },

    // ================= MODAL HELPER =================
    openModal(title, bodyHtml) {
        document.getElementById('adminModalTitle').innerText = title;
        document.getElementById('adminModalBody').innerHTML = bodyHtml;
        document.getElementById('adminActionModal').classList.add('active');
    },

    closeModal() {
        document.getElementById('adminActionModal').classList.remove('active');
    },

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        let icon = '<i class="fas fa-info-circle" style="color: #3b82f6;"></i>';
        if (type === 'success') icon = '<i class="fas fa-check-circle" style="color: #10b981;"></i>';
        if (type === 'danger') icon = '<i class="fas fa-exclamation-circle" style="color: #ef4444;"></i>';
        if (type === 'warning') icon = '<i class="fas fa-exclamation-triangle" style="color: #f59e0b;"></i>';

        toast.innerHTML = `
            ${icon}
            <span style="flex: 1;">${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            toast.style.transition = '0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    await DB.initAsync();
    Admin.init();

    // Đóng modal khi bấm ra ngoài vùng nội dung
    window.addEventListener('click', (e) => {
        if (e.target.classList && e.target.classList.contains('modal-overlay')) {
            Admin.closeModal();
        }
    });
});
