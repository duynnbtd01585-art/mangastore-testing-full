/**
 * APP.JS - LOGIC XỬ LÝ GIAO DIỆN KHÁCH HÀNG (STOREFRONT)
 * MANGA STORE - DỰ ÁN WEBSITE BÁN TRUYỆN GIẤY
 */

const App = {
    currentCategory: null,
    currentPriceRange: 'all',
    searchQuery: '',
    sortOption: 'default',
    appliedVoucher: null,
    activeBookInModal: null,

    // Khởi chạy khi tải trang
    init() {
        this.renderDbStatus();
        this.renderRoleBar();
        this.renderHeaderAuth();
        this.renderCategoriesSidebar();
        this.renderProducts();
        this.renderFlashSale();
        this.renderCombos();
        this.updateCartBadge();
        this.initFlashSaleCountdown();
        this.initChatMessages();

        // Đóng dropdown tài khoản khi click bên ngoài
        window.addEventListener('click', (e) => {
            const menu = document.getElementById('userDropdownMenu');
            const trigger = document.getElementById('userMenuTrigger');
            if (menu && menu.classList.contains('active')) {
                if (trigger && !trigger.contains(e.target) && !menu.contains(e.target)) {
                    menu.classList.remove('active');
                }
            }
        });
    },

    renderDbStatus() {
        const badge = document.getElementById('dbConnectionBadge');
        if (!badge) return;
        if (DB.mode === 'sqlserver') {
            badge.style.background = 'rgba(16, 185, 129, 0.18)';
            badge.style.color = '#34d399';
            badge.style.border = '1px solid rgba(52, 211, 153, 0.4)';
            badge.innerHTML = `<i class="fas fa-database"></i> SQL Server: ${DB.dbInfo.database || 'MangaStoreDB'}`;
            badge.title = `Đang đồng bộ trực tiếp với SQL Server (${DB.dbInfo.server})`;
        } else {
            badge.style.background = 'rgba(245, 158, 11, 0.18)';
            badge.style.color = '#fbbf24';
            badge.style.border = '1px solid rgba(251, 191, 36, 0.4)';
            badge.innerHTML = `<i class="fas fa-hdd"></i> Chế độ LocalStorage`;
            badge.title = DB.dbInfo.error || 'Chưa kết nối SQL Server';
        }
    },

    // ================= 1. QUẢN LÝ VAI TRÒ & NGƯỜI DÙNG =================
    renderRoleBar() {
        const currentUser = DB.getCurrentUser();
        const selector = document.getElementById('roleSelector');
        const roleText = document.getElementById('currentRoleText');
        const adminBtn = document.getElementById('adminPortalBtn');

        if (currentUser && selector) {
            selector.value = currentUser.nguoi_dung_id;
            let roleName = 'Khách hàng';
            if (currentUser.vai_tro === 'QUAN_LY') roleName = 'Quản lý (Admin)';
            else if (currentUser.vai_tro === 'NV_NOI_DUNG') roleName = 'NV Nội dung';
            else if (currentUser.vai_tro === 'NV_CSKH') roleName = 'NV CSKH & Đơn hàng';

            roleText.innerText = `(Đang đăng nhập: ${roleName} - ${currentUser.ho_ten})`;

            if (currentUser.vai_tro !== 'KHACH_HANG') {
                if (adminBtn) adminBtn.style.display = 'inline-flex';
            } else {
                if (adminBtn) adminBtn.style.display = 'none';
            }
        } else {
            if (roleText) roleText.innerText = '(Chưa đăng nhập - Khách vãng lai)';
            if (adminBtn) adminBtn.style.display = 'none';
        }
    },

    // ================= 1.5 XỬ LÝ ĐĂNG NHẬP / ĐĂNG KÝ (AUTHENTICATION) =================
    renderHeaderAuth() {
        const authArea = document.getElementById('headerAuthArea');
        if (!authArea) return;

        const user = DB.getCurrentUser();
        if (user) {
            const names = user.ho_ten.trim().split(' ');
            const initial = names[names.length - 1].charAt(0).toUpperCase();
            
            let roleLabel = 'Khách hàng';
            if (user.vai_tro === 'QUAN_LY') roleLabel = 'Quản trị viên';
            else if (user.vai_tro === 'NV_NOI_DUNG') roleLabel = 'Biên tập viên';
            else if (user.vai_tro === 'NV_CSKH') roleLabel = 'CSKH';

            const userPoints = Number(user.diem_tich_luy) || 0;
            const tier = DB.getTierByPoints(userPoints);

            authArea.innerHTML = `
                <div class="user-menu-wrapper">
                    <div class="user-menu-trigger" id="userMenuTrigger" onclick="App.toggleUserDropdown()">
                        <div class="user-avatar-small">${initial}</div>
                        <div class="user-menu-info">
                            <span class="user-menu-name">${user.ho_ten}</span>
                            <div style="display: flex; align-items: center; gap: 5px;">
                                <span class="user-menu-role">${roleLabel}</span>
                                ${user.vai_tro === 'KHACH_HANG' ? `
                                    <span class="badge-tier-pill ${tier.badgeClass}" onclick="event.stopPropagation(); App.openMembershipModal();" title="Xem Thẻ thành viên & Điểm thưởng">
                                        ${tier.icon} ${tier.name} • ${userPoints}đ
                                    </span>
                                ` : ''}
                            </div>
                        </div>
                        <i class="fas fa-chevron-down" style="font-size: 0.72rem; color: #94a3b8; margin-left: 2px;"></i>
                    </div>

                    <div class="user-dropdown-menu" id="userDropdownMenu">
                        <div class="user-dropdown-header">
                            <div style="font-weight: 700; color: #1e293b; font-size: 0.9rem;">${user.ho_ten}</div>
                            <div style="font-size: 0.75rem; color: #64748b;">${user.email || user.ten_dang_nhap}</div>
                            ${user.vai_tro === 'KHACH_HANG' ? `
                                <div style="margin-top: 8px; padding: 6px 10px; background: ${tier.bg}; border: 1px solid ${tier.borderColor}; border-radius: 6px; display: flex; align-items: center; justify-content: space-between;">
                                    <span style="font-size: 0.8rem; font-weight: 700; color: ${tier.color};">${tier.icon} Hạng ${tier.name}</span>
                                    <span style="font-size: 0.8rem; font-weight: 800; color: #ea580c;">${userPoints} điểm</span>
                                </div>
                            ` : ''}
                        </div>

                        ${user.vai_tro !== 'KHACH_HANG' ? `
                            <a href="admin.html" class="user-dropdown-item" style="color: #ea580c; font-weight: 600;">
                                <i class="fas fa-tachometer-alt"></i> Vào Cổng Quản Trị (Admin)
                            </a>
                        ` : ''}

                        <button type="button" class="user-dropdown-item" onclick="App.openMembershipModal(); App.toggleUserDropdown();" style="color: #b45309; font-weight: 600;">
                            <i class="fas fa-crown" style="color: #f59e0b;"></i> Thẻ thành viên & Điểm tích lũy
                        </button>

                        <button type="button" class="user-dropdown-item" onclick="App.openOrdersModal(); App.toggleUserDropdown();">
                            <i class="fas fa-receipt"></i> Đơn hàng của tôi
                        </button>

                        <button type="button" class="user-dropdown-item" onclick="App.openAuthModal('login'); App.toggleUserDropdown();">
                            <i class="fas fa-exchange-alt"></i> Đổi tài khoản đăng nhập
                        </button>

                        <button type="button" class="user-dropdown-item" style="color: #ef4444;" onclick="App.logout()">
                            <i class="fas fa-sign-out-alt"></i> Đăng xuất
                        </button>
                    </div>
                </div>
            `;
        } else {
            authArea.innerHTML = `
                <button type="button" class="btn-auth-login" onclick="App.openAuthModal('login')">
                    <i class="fas fa-sign-in-alt"></i> Đăng Nhập
                </button>
                <button type="button" class="btn-auth-register" onclick="App.openAuthModal('register')">
                    <i class="fas fa-user-plus"></i> Đăng Ký
                </button>
            `;
        }
    },

    toggleUserDropdown() {
        const menu = document.getElementById('userDropdownMenu');
        if (menu) menu.classList.toggle('active');
    },

    openAuthModal(tab = 'login') {
        const modal = document.getElementById('authModal');
        if (modal) {
            this.switchAuthTab(tab);
            modal.classList.add('active');
        }
    },

    closeAuthModal() {
        const modal = document.getElementById('authModal');
        if (modal) modal.classList.remove('active');
    },

    switchAuthTab(tab) {
        const tabLoginBtn = document.getElementById('tabLoginBtn');
        const tabRegisterBtn = document.getElementById('tabRegisterBtn');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (tab === 'login') {
            if (tabLoginBtn) tabLoginBtn.classList.add('active');
            if (tabRegisterBtn) tabRegisterBtn.classList.remove('active');
            if (loginForm) loginForm.style.display = 'block';
            if (registerForm) registerForm.style.display = 'none';
        } else {
            if (tabLoginBtn) tabLoginBtn.classList.remove('active');
            if (tabRegisterBtn) tabRegisterBtn.classList.add('active');
            if (loginForm) loginForm.style.display = 'none';
            if (registerForm) registerForm.style.display = 'block';
        }
    },

    togglePasswordVisibility(inputId, btn) {
        const input = document.getElementById(inputId);
        if (!input) return;
        const icon = btn.querySelector('i');
        if (input.type === 'password') {
            input.type = 'text';
            if (icon) { icon.classList.remove('fa-eye'); icon.classList.add('fa-eye-slash'); }
        } else {
            input.type = 'password';
            if (icon) { icon.classList.remove('fa-eye-slash'); icon.classList.add('fa-eye'); }
        }
    },

    handleLogin(e) {
        if (e && e.preventDefault) e.preventDefault();
        const usernameInput = document.getElementById('loginUsername').value.trim();
        const passwordInput = document.getElementById('loginPassword').value.trim();

        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => 
            (u.ten_dang_nhap.toLowerCase() === usernameInput.toLowerCase() || (u.email && u.email.toLowerCase() === usernameInput.toLowerCase())) &&
            u.mat_khau_hash === passwordInput
        );

        if (!user) {
            this.showToast('Tên đăng nhập hoặc mật khẩu không chính xác!', 'danger');
            return;
        }

        if (user.trang_thai === 'KHOA') {
            this.showToast('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ CSKH!', 'danger');
            return;
        }

        DB.setCurrentUser(user);
        this.showToast(`Đăng nhập thành công! Chào mừng ${user.ho_ten}`, 'success');
        this.closeAuthModal();
        this.renderRoleBar();
        this.renderHeaderAuth();

        if (user.vai_tro !== 'KHACH_HANG') {
            setTimeout(() => {
                if (confirm(`Chào ${user.ho_ten}! Bạn có muốn chuyển ngay sang Cổng Quản Trị (Admin Portal)?`)) {
                    window.location.href = 'admin.html';
                }
            }, 300);
        }
    },

    quickLogin(username, password) {
        const usernameEl = document.getElementById('loginUsername');
        const passwordEl = document.getElementById('loginPassword');
        if (usernameEl) usernameEl.value = username;
        if (passwordEl) passwordEl.value = password;
        
        const fakeEvent = { preventDefault: () => {} };
        this.handleLogin(fakeEvent);
    },

    handleRegister(e) {
        if (e && e.preventDefault) e.preventDefault();
        const fullName = document.getElementById('regFullName').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase();
        const phone = document.getElementById('regPhone').value.trim();
        const username = document.getElementById('regUsername').value.trim().toLowerCase();
        const password = document.getElementById('regPassword').value;
        const passwordConfirm = document.getElementById('regPasswordConfirm').value;
        const address = document.getElementById('regAddress') ? document.getElementById('regAddress').value.trim() : '';

        if (password !== passwordConfirm) {
            this.showToast('Mật khẩu xác nhận không khớp! Vui lòng nhập lại.', 'warning');
            return;
        }

        if (password.length < 6) {
            this.showToast('Mật khẩu phải có tối thiểu 6 ký tự!', 'warning');
            return;
        }

        const users = DB.get('NGUOI_DUNG');

        if (users.some(u => u.ten_dang_nhap.toLowerCase() === username)) {
            this.showToast('Tên đăng nhập này đã có người sử dụng!', 'danger');
            return;
        }

        if (users.some(u => u.email && u.email.toLowerCase() === email)) {
            this.showToast('Email này đã được đăng ký tài khoản!', 'danger');
            return;
        }

        const newUser = {
            nguoi_dung_id: DB.generateId('NGUOI_DUNG', 'nguoi_dung_id'),
            ten_dang_nhap: username,
            email: email,
            mat_khau_hash: password,
            ho_ten: fullName,
            so_dien_thoai: phone,
            dia_chi: address || 'Chưa cập nhật',
            vai_tro: 'KHACH_HANG',
            trang_thai: 'HOAT_DONG',
            da_xac_thuc: true,
            diem_tich_luy: 0,
            ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        users.push(newUser);
        DB.set('NGUOI_DUNG', users);

        DB.setCurrentUser(newUser);

        this.showToast(`Đăng ký thành công! Chào mừng ${fullName} đến với Manga Store!`, 'success');
        this.closeAuthModal();
        this.renderRoleBar();
        this.renderHeaderAuth();
    },

    logout() {
        DB.setCurrentUser(null);
        this.showToast('Bạn đã đăng xuất tài khoản thành công.', 'info');
        this.renderRoleBar();
        this.renderHeaderAuth();
    },

    forgotPassword() {
        const username = prompt('Vui lòng nhập Email hoặc Tên đăng nhập của bạn để nhận mã khôi phục mật khẩu:');
        if (username) {
            this.showToast(`Mã khôi phục đã được gửi tới email liên kết với tài khoản "${username}". Vui lòng kiểm tra hộp thư!`, 'success');
        }
    },

    switchRole(userId) {
        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id == userId);
        if (user) {
            DB.setCurrentUser(user);
            this.showToast(`Đã chuyển sang vai trò: ${user.ho_ten} (${user.vai_tro})`, 'info');
            this.renderRoleBar();
            this.renderHeaderAuth();
            // Nếu là nhân viên hoặc quản lý, gợi ý vào trang Admin
            if (user.vai_tro !== 'KHACH_HANG') {
                setTimeout(() => {
                    if (confirm(`Bạn đã đăng nhập với vai trò ${user.vai_tro}. Bạn có muốn chuyển ngay sang Cổng Quản Trị (Admin Portal)?`)) {
                        window.location.href = 'admin.html';
                    }
                }, 300);
            }
        }
    },

    async resetDatabase() {
        if (confirm('Bạn có chắc chắn muốn khôi phục toàn bộ dữ liệu mẫu ban đầu theo thiết kế ERD? (Mọi đơn hàng, sách và đánh giá mới tạo sẽ được đặt lại mặc định)')) {
            await DB.resetAsync();
            this.showToast('Đã khôi phục dữ liệu mẫu thành công!', 'success');
            setTimeout(() => window.location.reload(), 600);
        }
    },

    // ================= 2. HIỂN THỊ DANH MỤC & LỌC SẢN PHẨM =================
    renderCategoriesSidebar() {
        const categories = DB.get('DANH_MUC');
        const books = DB.get('TRUYEN');
        const container = document.getElementById('categorySidebarList');
        if (!container) return;

        let html = `
            <li class="category-item ${this.currentCategory === null ? 'active' : ''}" onclick="App.filterCategory(null, this)">
                <span><i class="fas fa-th-large"></i> Tất cả thể loại</span>
                <span class="category-count">${books.length}</span>
            </li>
        `;

        categories.forEach(cat => {
            const count = books.filter(b => b.danh_muc_id === cat.danh_muc_id).length;
            const isActive = this.currentCategory === cat.danh_muc_id ? 'active' : '';
            html += `
                <li class="category-item ${isActive}" onclick="App.filterCategory(${cat.danh_muc_id}, this)">
                    <span>${cat.ten_danh_muc}</span>
                    <span class="category-count">${count}</span>
                </li>
            `;
        });

        container.innerHTML = html;
    },

    filterCategory(catId, element) {
        this.currentCategory = catId;
        // Cập nhật trạng thái active trên navbar & sidebar
        document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
        if (element) element.classList.add('active');

        this.renderCategoriesSidebar();
        this.renderProducts();
    },

    filterPrice(range, element) {
        this.currentPriceRange = range;
        document.querySelectorAll('.filter-price-btn').forEach(btn => btn.classList.remove('active'));
        if (element) element.classList.add('active');
        this.renderProducts();
    },

    handleSearch(query) {
        this.searchQuery = query.trim().toLowerCase();
        this.renderProducts();
    },

    handleSort(option) {
        this.sortOption = option;
        this.renderProducts();
    },

    // ================= 3. RENDER LƯỚI TRUYỆN =================
    renderProducts() {
        const books = DB.get('TRUYEN');
        const container = document.getElementById('productGrid');
        const countText = document.getElementById('resultCountText');
        if (!container) return;

        // Lọc theo danh mục
        let filtered = books.filter(b => {
            if (this.currentCategory !== null && b.danh_muc_id !== this.currentCategory) {
                return false;
            }
            // Lọc theo tìm kiếm
            if (this.searchQuery) {
                const matchName = b.ten_truyen.toLowerCase().includes(this.searchQuery);
                const matchAuthor = b.tac_gia.toLowerCase().includes(this.searchQuery);
                if (!matchName && !matchAuthor) return false;
            }
            // Lọc theo khoảng giá
            if (this.currentPriceRange === 'under35' && b.gia_hien_tai >= 35000) return false;
            if (this.currentPriceRange === '35to50' && (b.gia_hien_tai < 35000 || b.gia_hien_tai > 50000)) return false;
            if (this.currentPriceRange === 'over50' && b.gia_hien_tai <= 50000) return false;

            return true;
        });

        // Sắp xếp
        if (this.sortOption === 'price-asc') {
            filtered.sort((a, b) => a.gia_hien_tai - b.gia_hien_tai);
        } else if (this.sortOption === 'price-desc') {
            filtered.sort((a, b) => b.gia_hien_tai - a.gia_hien_tai);
        } else if (this.sortOption === 'rating-desc') {
            filtered.sort((a, b) => (b.so_sao_tb || 0) - (a.so_sao_tb || 0));
        }

        countText.innerText = `Đang hiển thị ${filtered.length} truyện`;

        if (filtered.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 50px 20px; background: white; border-radius: 10px; border: 1px dashed #cbd5e1;">
                    <i class="fas fa-search" style="font-size: 3rem; color: #94a3b8; margin-bottom: 15px;"></i>
                    <h3 style="font-size: 1.2rem; color: #1e293b;">Không tìm thấy truyện nào phù hợp</h3>
                    <p style="color: #64748b; font-size: 0.9rem; margin-top: 6px;">Vui lòng thử tìm với từ khóa khác hoặc bỏ các bộ lọc giá.</p>
                    <button class="btn btn-primary" style="margin-top: 15px;" onclick="App.clearAllFilters()">Xem tất cả truyện</button>
                </div>
            `;
            return;
        }

        let html = '';
        filtered.forEach(book => {
            const discountPercent = book.gia_goc > book.gia_hien_tai 
                ? Math.round(((book.gia_goc - book.gia_hien_tai) / book.gia_goc) * 100) 
                : 0;

            const isLowStock = book.so_luong_ton <= 10;

            html += `
                <div class="book-card">
                    <div class="book-badge-container">
                        ${discountPercent > 0 ? `<span class="badge-discount">-${discountPercent}%</span>` : ''}
                        ${isLowStock ? `<span class="badge-stock">Chỉ còn ${book.so_luong_ton} cuốn</span>` : ''}
                    </div>

                    <div class="book-thumb-wrapper" onclick="App.openProductModal(${book.truyen_id})">
                        <img src="${book.anh_bia}" alt="${book.ten_truyen}" class="book-thumb" loading="lazy" onerror="this.src='images/one_piece.jpg'">
                    </div>

                    <div class="book-info">
                        <div class="book-title" onclick="App.openProductModal(${book.truyen_id})" title="${book.ten_truyen}">${book.ten_truyen}</div>
                        <div class="book-author"><i class="fas fa-feather-alt"></i> ${book.tac_gia}</div>
                        <div class="book-rating">
                            <i class="fas fa-star"></i>
                            <span>${book.so_sao_tb || 5.0}</span>
                            <span class="rating-count">(${book.so_danh_gia || 10})</span>
                        </div>

                        <div class="book-price-box">
                            <span class="current-price">${DB.formatMoney(book.gia_hien_tai)}</span>
                            ${book.gia_goc > book.gia_hien_tai ? `<span class="original-price">${DB.formatMoney(book.gia_goc)}</span>` : ''}
                        </div>

                        <div class="book-card-actions">
                            <button class="btn btn-outline" onclick="App.openProductModal(${book.truyen_id})"><i class="fas fa-eye"></i> Chi tiết</button>
                            <button class="btn btn-primary btn-icon" onclick="App.quickAddToCart(${book.truyen_id})" title="Thêm vào giỏ hàng"><i class="fas fa-cart-plus"></i></button>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    clearAllFilters() {
        this.currentCategory = null;
        this.currentPriceRange = 'all';
        this.searchQuery = '';
        document.getElementById('searchInput').value = '';
        this.renderCategoriesSidebar();
        this.renderProducts();
    },

    // ================= 4. FLASH SALE & ĐẾM NGƯỢC =================
    getActiveFlashSaleItem(bookId) {
        const flashSales = DB.get('FLASH_SALE');
        if (!flashSales || flashSales.length === 0) return null;
        const currentFS = flashSales.find(fs => fs.trang_thai === 'DANG_DIEN_RA') || flashSales[0];
        if (!currentFS || !Array.isArray(currentFS.san_pham)) return null;
        const item = currentFS.san_pham.find(sp => sp.truyen_id === Number(bookId));
        if (item && item.da_ban < item.so_luong_gioi_han) {
            return item;
        }
        return null;
    },

    renderFlashSale() {
        const flashSales = DB.get('FLASH_SALE');
        const books = DB.get('TRUYEN');
        const container = document.getElementById('flashSaleContainer');
        if (!container || flashSales.length === 0) return;

        const currentFS = flashSales[0];
        let html = '';

        currentFS.san_pham.forEach(item => {
            const book = books.find(b => b.truyen_id === item.truyen_id);
            if (book) {
                const percentSold = Math.min(100, Math.round((item.da_ban / item.so_luong_gioi_han) * 100));
                const isSoldOut = item.da_ban >= item.so_luong_gioi_han;
                html += `
                    <div class="flash-card" onclick="App.openProductModal(${book.truyen_id})">
                        <img src="${book.anh_bia}" alt="${book.ten_truyen}">
                        <div class="flash-card-info">
                            <h4>${book.ten_truyen}</h4>
                            <div>
                                <div class="flash-price">${DB.formatMoney(item.gia_sale)}</div>
                                <span style="font-size: 0.8rem; text-decoration: line-through; color: #94a3b8;">${DB.formatMoney(book.gia_hien_tai)}</span>
                                <div class="flash-progress">
                                    <div class="flash-progress-bar" style="width: ${percentSold}%"></div>
                                </div>
                                <div style="font-size: 0.75rem; color: #be123c; margin-top: 2px; font-weight: 600;">${isSoldOut ? `🔥 Đã bán hết ${item.da_ban}/${item.so_luong_gioi_han}` : `Đã bán ${item.da_ban}/${item.so_luong_gioi_han}`}</div>
                            </div>
                        </div>
                    </div>
                `;
            }
        });

        container.innerHTML = html;
    },

    initFlashSaleCountdown() {
        let totalSeconds = 12 * 3600 + 45 * 60 + 30; // 12h 45m 30s
        const hoursEl = document.getElementById('cdHours');
        const minsEl = document.getElementById('cdMinutes');
        const secsEl = document.getElementById('cdSeconds');

        if (!hoursEl || !minsEl || !secsEl) return;

        setInterval(() => {
            if (totalSeconds > 0) {
                totalSeconds--;
                const h = Math.floor(totalSeconds / 3600);
                const m = Math.floor((totalSeconds % 3600) / 60);
                const s = totalSeconds % 60;

                hoursEl.innerText = h < 10 ? '0' + h : h;
                minsEl.innerText = m < 10 ? '0' + m : m;
                secsEl.innerText = s < 10 ? '0' + s : s;
            }
        }, 1000);
    },

    // ================= 5. RENDER COMBO SECTION =================
    renderCombos() {
        const combos = DB.get('COMBO');
        const container = document.getElementById('comboContainer');
        if (!container) return;

        let html = '';
        combos.forEach(combo => {
            const savings = combo.gia_goc_tong - combo.gia_combo;
            html += `
                <div class="combo-card">
                    <div class="combo-card-header">
                        <span><i class="fas fa-gift"></i> GÓI COMBO ĐẶC BIỆT</span>
                        <span style="background: rgba(255,255,255,0.25); padding: 2px 8px; border-radius: 12px; font-size: 0.75rem;">Tiết kiệm ${DB.formatMoney(savings)}</span>
                    </div>
                    <div class="combo-card-body">
                        <img src="${combo.anh_bia}" alt="${combo.ten_combo}">
                        <div class="combo-card-content">
                            <h4 style="font-size: 1rem; color: #1e293b; margin-bottom: 6px;">${combo.ten_combo}</h4>
                            <p>${combo.mo_ta}</p>
                            <div style="margin-top: auto;">
                                <div style="font-size: 1.2rem; font-weight: 800; color: #ea580c;">${DB.formatMoney(combo.gia_combo)}</div>
                                <div style="font-size: 0.85rem; color: #94a3b8; text-decoration: line-through;">Giá bìa: ${DB.formatMoney(combo.gia_goc_tong)}</div>
                            </div>
                        </div>
                    </div>
                    <div class="combo-card-footer">
                        <span style="font-size: 0.8rem; color: #16a34a; font-weight: 600;"><i class="fas fa-check"></i> Còn hàng trọn bộ</span>
                        <button class="btn btn-primary" onclick="App.addComboToCart(${combo.combo_id})"><i class="fas fa-cart-plus"></i> Mua Combo</button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    addComboToCart(comboId) {
        const combos = DB.get('COMBO');
        const combo = combos.find(c => c.combo_id === comboId);
        if (combo) {
            DB.addToCart({
                truyen_id: combo.combo_id,
                ten: combo.ten_combo,
                anh_bia: combo.anh_bia,
                don_gia: combo.gia_combo,
                so_luong: 1,
                isCombo: true
            });
            this.updateCartBadge();
            this.showToast(`Đã thêm combo "${combo.ten_combo}" vào giỏ hàng!`, 'success');
            this.openCart();
        }
    },

    // ================= 6. MODAL CHI TIẾT TRUYỆN & ĐÁNH GIÁ =================
    openProductModal(bookId) {
        const books = DB.get('TRUYEN');
        const categories = DB.get('DANH_MUC');
        const reviews = DB.get('DANH_GIA').filter(r => r.truyen_id === bookId && r.trang_thai_duyet === 'DA_DUYET');
        const book = books.find(b => b.truyen_id === bookId);

        if (!book) return;
        this.activeBookInModal = book;
        const fsItem = this.getActiveFlashSaleItem(book.truyen_id);
        const displayPrice = fsItem ? fsItem.gia_sale : book.gia_hien_tai;
        const originalPrice = fsItem ? book.gia_hien_tai : book.gia_goc;

        const category = categories.find(c => c.danh_muc_id === book.danh_muc_id);
        const modal = document.getElementById('productDetailModal');
        const titleEl = document.getElementById('modalBookTitle');
        const contentEl = document.getElementById('modalBookContent');

        titleEl.innerText = book.ten_truyen;

        // Render cấu trúc chi tiết
        contentEl.innerHTML = `
            <div class="product-modal-grid">
                <div class="product-modal-image">
                    <img src="${book.anh_bia}" alt="${book.ten_truyen}">
                    <div style="margin-top: 15px; display: flex; flex-direction: column; gap: 10px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; padding: 6px 10px; border-radius: 6px; border: 1px solid #e2e8f0;">
                            <span style="font-size: 0.85rem; font-weight: 600; color: #475569;">Số lượng:</span>
                            <div class="qty-control" style="background: #fff;">
                                <button type="button" class="qty-btn" onclick="App.changeModalQty(-1)" title="Giảm 1">-</button>
                                <input type="number" id="modalQtyInput" min="1" max="999" value="1" class="qty-input" 
                                       onchange="App.validateModalQty()" 
                                       onkeydown="if(event.key === 'Enter') this.blur();"
                                       title="Nhập trực tiếp số lượng muốn mua">
                                <button type="button" class="qty-btn" onclick="App.changeModalQty(1)" title="Tăng 1">+</button>
                            </div>
                        </div>
                        <button class="btn btn-primary" style="width: 100%;" onclick="App.addModalQtyToCart(${book.truyen_id}, true);">
                            <i class="fas fa-shopping-bag"></i> Mua Ngay Bây Giờ
                        </button>
                        <button class="btn btn-outline" style="width: 100%;" onclick="App.addModalQtyToCart(${book.truyen_id}, false);">
                            <i class="fas fa-cart-plus"></i> Thêm Vào Giỏ
                        </button>
                    </div>
                </div>

                <div class="product-modal-detail">
                    <h2>${book.ten_truyen}</h2>
                    <div class="meta-row">
                        <span><i class="fas fa-user-edit"></i> Tác giả: <b>${book.tac_gia}</b></span>
                        <span><i class="fas fa-folder"></i> Thể loại: <b>${category ? category.ten_danh_muc : 'Truyện tranh'}</b></span>
                        <span><i class="fas fa-boxes"></i> Tồn kho: <b>${book.so_luong_ton} cuốn</b></span>
                    </div>

                    <div style="display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px; flex-wrap: wrap;">
                        <span style="font-size: 1.6rem; font-weight: 800; color: #ff5722;">${DB.formatMoney(displayPrice)}</span>
                        ${originalPrice > displayPrice ? `<span style="font-size: 1.1rem; color: #94a3b8; text-decoration: line-through;">${DB.formatMoney(originalPrice)}</span>` : ''}
                        ${fsItem ? `<span style="background: #be123c; color: #fff; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 4px;"><i class="fas fa-bolt"></i> Flash Sale (Đã bán ${fsItem.da_ban}/${fsItem.so_luong_gioi_han})</span>` : ''}
                        <span style="background: #fee2e2; color: #dc2626; font-size: 0.8rem; font-weight: 700; padding: 2px 6px; border-radius: 4px;">Nguyên seal màng co</span>
                    </div>

                    <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 6px;">Tóm tắt nội dung:</h4>
                    <div class="product-desc">${book.mo_ta}</div>

                    <!-- Đánh giá & Bình luận -->
                    <div class="reviews-section">
                        <h4 style="font-size: 1rem; font-weight: 700; margin-bottom: 12px;">
                            <i class="fas fa-star" style="color: #eab308;"></i> Đánh Giá Từ Độc Giả (${reviews.length})
                        </h4>

                        <div id="reviewsContainer" style="max-height: 200px; overflow-y: auto; margin-bottom: 15px;">
                            ${reviews.length === 0 ? '<p style="font-size: 0.85rem; color: #94a3b8;">Chưa có bình luận nào. Hãy là người đầu tiên nhận xét!</p>' : ''}
                            ${reviews.map(r => `
                                <div class="review-item">
                                    <div class="review-header">
                                        <span class="review-author"><i class="fas fa-user-circle"></i> ${r.ten_nguoi_dung}</span>
                                        <span style="color: #eab308; font-size: 0.8rem;">${'★'.repeat(r.so_sao)} (${r.ngay_tao})</span>
                                    </div>
                                    <p class="review-comment">${r.noi_dung}</p>
                                </div>
                            `).join('')}
                        </div>

                        <!-- Form gửi đánh giá -->
                        <div style="background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
                            <span style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 6px;">Viết cảm nhận của bạn về tập truyện này:</span>
                            <div style="display: flex; gap: 8px; margin-bottom: 8px; align-items: center;">
                                <span style="font-size: 0.85rem;">Chọn số sao:</span>
                                <select id="reviewStarSelect" style="padding: 4px 8px; border-radius: 4px; border: 1px solid #cbd5e1; font-weight: bold;">
                                    <option value="5">⭐⭐⭐⭐⭐ (5 sao - Tuyệt vời)</option>
                                    <option value="4">⭐⭐⭐⭐ (4 sao - Rất hay)</option>
                                    <option value="3">⭐⭐⭐ (3 sao - Tạm ổn)</option>
                                </select>
                            </div>
                            <div style="display: flex; gap: 8px;">
                                <input type="text" id="reviewTextInput" placeholder="Nhập cảm nhận của bạn về bản dịch, chất lượng giấy..." class="search-input" style="border-radius: 4px; padding: 6px 10px; font-size: 0.85rem;">
                                <button class="btn btn-primary" onclick="App.submitReview(${book.truyen_id})" style="padding: 6px 14px; font-size: 0.85rem;">Gửi Đánh Giá</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modal.classList.add('active');
    },

    closeProductModal() {
        document.getElementById('productDetailModal').classList.remove('active');
    },

    changeModalQty(delta) {
        const input = document.getElementById('modalQtyInput');
        if (!input) return;
        let qty = parseInt(input.value, 10) || 1;
        qty += delta;
        if (qty < 1) qty = 1;
        if (qty > 999) qty = 999;
        input.value = qty;
    },

    validateModalQty() {
        const input = document.getElementById('modalQtyInput');
        if (!input) return 1;
        let qty = parseInt(input.value, 10);
        if (isNaN(qty) || qty < 1) qty = 1;
        if (qty > 999) qty = 999;
        input.value = qty;
        return qty;
    },

    addModalQtyToCart(bookId, openCartAfter = false) {
        const qty = this.validateModalQty();
        const books = DB.get('TRUYEN');
        const book = books.find(b => b.truyen_id === bookId);
        if (book) {
            const fsItem = this.getActiveFlashSaleItem(book.truyen_id);
            DB.addToCart({
                truyen_id: book.truyen_id,
                ten: book.ten_truyen,
                anh_bia: book.anh_bia,
                don_gia: fsItem ? fsItem.gia_sale : book.gia_hien_tai,
                so_luong: qty,
                isCombo: false
            });
            this.updateCartBadge();
            this.showToast(`Đã thêm ${qty} cuốn "${book.ten_truyen}" vào giỏ hàng!`, 'success');
            if (openCartAfter) {
                this.closeProductModal();
                this.openCart();
            }
        }
    },

    // ================= 8. GỬI ĐÁNH GIÁ MỚI =================
    submitReview(bookId) {
        const input = document.getElementById('reviewTextInput');
        const starSelect = document.getElementById('reviewStarSelect');
        const content = input.value.trim();
        const stars = parseInt(starSelect.value);

        if (!content) {
            this.showToast('Vui lòng nhập nội dung đánh giá!', 'warning');
            return;
        }

        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 4, ho_ten: 'Độc giả ẩn danh' };
        const reviews = DB.get('DANH_GIA');

        const newReview = {
            danh_gia_id: DB.generateId('DANH_GIA', 'danh_gia_id'),
            truyen_id: bookId,
            nguoi_dung_id: currentUser.nguoi_dung_id,
            ten_nguoi_dung: currentUser.ho_ten,
            so_sao: stars,
            noi_dung: content,
            trang_thai_duyet: 'DA_DUYET', // Tự duyệt để phản hồi ngay trên giao diện khách hàng
            nguoi_duyet_id: 3,
            ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        reviews.unshift(newReview);
        DB.set('DANH_GIA', reviews);

        this.showToast('Cảm ơn bạn! Đánh giá đã được đăng thành công.', 'success');
        input.value = '';
        this.openProductModal(bookId); // Refresh modal
    },

    // ================= 9. QUẢN LÝ GIỎ HÀNG (CART) =================
    toggleCart() {
        const drawer = document.getElementById('cartDrawer');
        drawer.classList.toggle('active');
        if (drawer.classList.contains('active')) {
            this.renderCartItems();
        }
    },

    openCart() {
        document.getElementById('cartDrawer').classList.add('active');
        this.renderCartItems();
    },

    quickAddToCart(bookId) {
        const books = DB.get('TRUYEN');
        const book = books.find(b => b.truyen_id === bookId);
        if (book) {
            const fsItem = this.getActiveFlashSaleItem(book.truyen_id);
            DB.addToCart({
                truyen_id: book.truyen_id,
                ten: book.ten_truyen,
                anh_bia: book.anh_bia,
                don_gia: fsItem ? fsItem.gia_sale : book.gia_hien_tai,
                so_luong: 1,
                isCombo: false
            });
            this.updateCartBadge();
            this.showToast(`Đã thêm "${book.ten_truyen}" vào giỏ hàng!`, 'success');
        }
    },

    updateCartBadge() {
        const cart = DB.getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.so_luong, 0);
        const badge = document.getElementById('cartBadge');
        if (badge) {
            badge.innerText = totalItems;
        }
    },

    renderCartItems() {
        const cart = DB.getCart();
        const container = document.getElementById('cartItemsContainer');
        if (!container) return;

        if (cart.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 10px; color: #94a3b8;">
                    <i class="fas fa-shopping-basket" style="font-size: 3rem; margin-bottom: 12px;"></i>
                    <p>Giỏ hàng của bạn đang trống.</p>
                    <button class="btn btn-primary" style="margin-top: 15px;" onclick="App.toggleCart()">Tiếp tục mua sắm</button>
                </div>
            `;
            this.updateCartTotals(0);
            return;
        }

        let html = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const lineTotal = item.don_gia * item.so_luong;
            subtotal += lineTotal;

            html += `
                <div class="cart-item">
                    <img src="${item.anh_bia}" alt="${item.ten}">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.ten}</div>
                        <div class="cart-item-price">${DB.formatMoney(item.don_gia)}</div>
                        <div class="qty-control">
                            <button type="button" class="qty-btn" onclick="App.changeCartQty(${index}, -1)" title="Giảm 1">-</button>
                            <input type="number" min="1" max="999" value="${item.so_luong}" class="qty-input" 
                                   onchange="App.setCartQty(${index}, this.value)" 
                                   onkeydown="if(event.key === 'Enter') this.blur();"
                                   title="Nhập trực tiếp số lượng bạn muốn mua">
                            <button type="button" class="qty-btn" onclick="App.changeCartQty(${index}, 1)" title="Tăng 1">+</button>
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
                        <span style="font-weight: 700; font-size: 0.9rem; color: #ff5722;">${DB.formatMoney(lineTotal)}</span>
                        <button style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 0.85rem;" onclick="App.removeCartItem(${index})" title="Xóa món này">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        this.updateCartTotals(subtotal);
    },

    setCartQty(index, value) {
        let qty = parseInt(value, 10);
        if (isNaN(qty) || qty < 1) {
            qty = 1;
        }
        if (qty > 999) {
            qty = 999;
        }
        DB.updateCartQuantity(index, qty);
        this.updateCartBadge();
        this.renderCartItems();
    },

    changeCartQty(index, delta) {
        const cart = DB.getCart();
        if (cart[index]) {
            const newQty = cart[index].so_luong + delta;
            DB.updateCartQuantity(index, newQty);
            this.updateCartBadge();
            this.renderCartItems();
        }
    },

    removeCartItem(index) {
        DB.removeFromCart(index);
        this.updateCartBadge();
        this.renderCartItems();
    },

    copyVoucher(code) {
        const input = document.getElementById('voucherInput');
        if (input) input.value = code;
        this.applyVoucher();
        this.openCart();
    },

    applyVoucher() {
        const input = document.getElementById('voucherInput');
        const statusEl = document.getElementById('voucherStatus');
        const code = input.value.trim().toUpperCase();

        if (!code) {
            statusEl.innerHTML = '<span style="color: #ef4444;">Vui lòng nhập mã giảm giá</span>';
            return;
        }

        const vouchers = DB.get('VOUCHER');
        const voucher = vouchers.find(v => v.ma_code === code && v.trang_thai === 'HOAT_DONG');
        const currentUser = DB.getCurrentUser();

        const cart = DB.getCart();
        const subtotal = cart.reduce((sum, i) => sum + (i.don_gia * i.so_luong), 0);

        if (!voucher) {
            statusEl.innerHTML = '<span style="color: #ef4444;"><i class="fas fa-times-circle"></i> Mã voucher không tồn tại hoặc đã hết hạn!</span>';
            this.appliedVoucher = null;
        } else if (voucher.nguoi_nhan_id && (!currentUser || currentUser.nguoi_dung_id !== voucher.nguoi_nhan_id)) {
            statusEl.innerHTML = '<span style="color: #ef4444;"><i class="fas fa-times-circle"></i> Voucher thăng hạng này là quà tặng riêng cho tài khoản khác!</span>';
            this.appliedVoucher = null;
        } else if (subtotal < voucher.don_toi_thieu) {
            statusEl.innerHTML = `<span style="color: #f59e0b;"><i class="fas fa-exclamation-circle"></i> Đơn hàng tối thiểu ${DB.formatMoney(voucher.don_toi_thieu)} để áp dụng mã này!</span>`;
            this.appliedVoucher = null;
        } else {
            this.appliedVoucher = voucher;
            statusEl.innerHTML = `<span style="color: #10b981;"><i class="fas fa-check-circle"></i> Áp dụng thành công: Giảm ${DB.formatMoney(voucher.gia_tri_giam)}!</span>`;
            this.showToast(`Đã áp dụng mã giảm giá ${voucher.ma_code}!`, 'success');
        }

        this.renderCartItems();
    },

    updateCartTotals(subtotal) {
        const subtotalEl = document.getElementById('cartSubtotal');
        const discountEl = document.getElementById('cartDiscount');
        const shippingEl = document.getElementById('cartShipping');
        const totalEl = document.getElementById('cartTotal');

        let discount = 0;
        if (this.appliedVoucher && subtotal >= this.appliedVoucher.don_toi_thieu) {
            discount = this.appliedVoucher.gia_tri_giam;
        }

        let shipping = subtotal > 0 ? (subtotal >= 200000 ? 0 : 20000) : 0;
        if (this.appliedVoucher && this.appliedVoucher.ma_code === 'FREESHIP') {
            shipping = 0;
        }

        const total = Math.max(0, subtotal - discount + shipping);

        if (subtotalEl) subtotalEl.innerText = DB.formatMoney(subtotal);
        if (discountEl) discountEl.innerText = '-' + DB.formatMoney(discount);
        if (shippingEl) shippingEl.innerText = shipping === 0 ? 'Miễn phí' : DB.formatMoney(shipping);
        if (totalEl) totalEl.innerText = DB.formatMoney(total);

        return { subtotal, discount, shipping, total };
    },

    // ================= 10. CHECKOUT & ĐẶT HÀNG =================
    openCheckoutModal() {
        const cart = DB.getCart();
        if (cart.length === 0) {
            this.showToast('Giỏ hàng trống! Hãy chọn truyện trước.', 'warning');
            return;
        }

        const currentUser = DB.getCurrentUser() || {};
        document.getElementById('orderRecipientName').value = currentUser.ho_ten || '';
        document.getElementById('orderPhone').value = currentUser.so_dien_thoai || '';
        document.getElementById('orderAddress').value = currentUser.dia_chi || '';

        const subtotal = cart.reduce((sum, i) => sum + (i.don_gia * i.so_luong), 0);
        const { total } = this.updateCartTotals(subtotal);
        document.getElementById('checkoutTotalAmount').innerText = DB.formatMoney(total);

        // Hiển thị điểm tích lũy dự kiến
        const pointsToEarn = Math.max(1, Math.floor(total / 10000));
        const userPoints = Number(currentUser.diem_tich_luy) || 0;
        const userTier = DB.getTierByPoints(userPoints);
        const pointsBox = document.getElementById('checkoutRewardPointsBox');
        if (pointsBox) {
            pointsBox.innerHTML = `
                <span><i class="fas fa-coins" style="color: #ea580c;"></i> Tích lũy đơn này: <b style="color: #ea580c; font-size: 0.95rem;">+${pointsToEarn} điểm</b></span>
                <span style="font-size: 0.8rem; color: #64748b;">Hạng hiện tại: <b style="color: ${userTier.color};">${userTier.icon} ${userTier.name}</b> (${userPoints}đ)</span>
            `;
        }

        // Chuẩn bị mã QR động
        this.updateQrCodeImage(total);

        document.getElementById('checkoutModal').classList.add('active');
    },

    closeCheckoutModal() {
        document.getElementById('checkoutModal').classList.remove('active');
    },

    handlePaymentMethodChange(method) {
        const qrBox = document.getElementById('qrPaymentBox');
        if (method === 'CHUYEN_KHOAN_QR') {
            qrBox.style.display = 'block';
            setTimeout(() => {
                qrBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        } else {
            qrBox.style.display = 'none';
        }
    },

    updateQrCodeImage(amount) {
        const phone = document.getElementById('orderPhone')?.value?.trim() || '';
        const cleanPhone = phone.replace(/\D/g, '');
        const transferNote = 'MANGASHOP ' + (cleanPhone ? cleanPhone.slice(-4) : 'DH');
        
        // Cập nhật số tiền hiển thị
        const amountEl = document.getElementById('qrAmountDisplay');
        if (amountEl) {
            amountEl.innerText = DB.formatMoney(amount);
        }

        // Cập nhật nội dung chuyển khoản
        const contentEl = document.getElementById('qrTransferContent');
        if (contentEl) {
            contentEl.innerText = transferNote;
        }

        // Cập nhật mã VietQR động MB Bank: MB - 0935465457 - NGUYEN DINH HAI
        const qrImg = document.getElementById('qrImageDisplay');
        if (qrImg) {
            qrImg.src = `https://img.vietqr.io/image/MB-0935465457-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(transferNote)}&accountName=NGUYEN%20DINH%20HAI`;
        }
    },

    onPhoneChange() {
        const cart = DB.getCart();
        const subtotal = cart.reduce((sum, i) => sum + (i.don_gia * i.so_luong), 0);
        const { total } = this.updateCartTotals(subtotal);
        this.updateQrCodeImage(total);
    },

    switchQrMode(mode) {
        const origBox = document.getElementById('qrOriginalContainer');
        const dynBox = document.getElementById('qrDynamicContainer');
        const btnOrig = document.getElementById('qrTabOriginal');
        const btnDyn = document.getElementById('qrTabDynamic');

        if (mode === 'original') {
            if (origBox) origBox.style.display = 'inline-block';
            if (dynBox) dynBox.style.display = 'none';
            if (btnOrig) {
                btnOrig.style.background = '#2563eb';
                btnOrig.style.color = '#ffffff';
            }
            if (btnDyn) {
                btnDyn.style.background = '#e2e8f0';
                btnDyn.style.color = '#475569';
            }
        } else {
            if (origBox) origBox.style.display = 'none';
            if (dynBox) dynBox.style.display = 'block';
            if (btnOrig) {
                btnOrig.style.background = '#e2e8f0';
                btnOrig.style.color = '#475569';
            }
            if (btnDyn) {
                btnDyn.style.background = '#2563eb';
                btnDyn.style.color = '#ffffff';
            }
        }
    },

    openQrZoom() {
        const modal = document.getElementById('qrZoomModal');
        if (modal) modal.classList.add('active');
    },

    closeQrZoom() {
        const modal = document.getElementById('qrZoomModal');
        if (modal) modal.classList.remove('active');
    },

    copyBankInfo(text, label) {
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast(`Đã sao chép ${label}: ${text}`, 'success');
            }).catch(() => {
                this.fallbackCopy(text, label);
            });
        } else {
            this.fallbackCopy(text, label);
        }
    },

    fallbackCopy(text, label) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            this.showToast(`Đã sao chép ${label}: ${text}`, 'success');
        } catch (err) {
            this.showToast(`Không thể sao chép tự động: ${text}`, 'warning');
        }
        document.body.removeChild(textarea);
    },

    submitOrder(event) {
        event.preventDefault();
        const cart = DB.getCart();
        if (cart.length === 0) return;

        const recipientName = document.getElementById('orderRecipientName').value.trim();
        const phone = document.getElementById('orderPhone').value.trim();
        const address = document.getElementById('orderAddress').value.trim();
        const note = document.getElementById('orderNote').value.trim();
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

        const subtotal = cart.reduce((sum, i) => sum + (i.don_gia * i.so_luong), 0);
        const { discount, shipping, total } = this.updateCartTotals(subtotal);

        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 4 };
        const orders = DB.get('DON_HANG');
        const orderHistory = DB.get('LICH_SU_TRANG_THAI_DON');
        const books = DB.get('TRUYEN');

        const newOrderId = DB.generateId('DON_HANG', 'don_hang_id');
        const orderCode = `DH-${new Date().getFullYear()}${('0' + (new Date().getMonth()+1)).slice(-2)}-${newOrderId}`;
        const pointsEarned = Math.max(1, Math.floor(total / 10000));

        const newOrder = {
            don_hang_id: newOrderId,
            ma_don: orderCode,
            nguoi_dung_id: currentUser.nguoi_dung_id,
            ho_ten_nguoi_nhan: recipientName,
            so_dien_thoai: phone,
            dia_chi_giao: address,
            voucher_code: this.appliedVoucher ? this.appliedVoucher.ma_code : null,
            tien_hang: subtotal,
            tien_giam: discount,
            phi_ship: shipping,
            tong_tien: total,
            diem_tich_luy_nhan: pointsEarned,
            phuong_thuc_thanh_toan: paymentMethod,
            trang_thai_thanh_toan: paymentMethod === 'CHUYEN_KHOAN_QR' ? 'DA_THANH_TOAN' : 'CHUA_THANH_TOAN',
            trang_thai_don: 'CHO_XAC_NHAN',
            ngay_dat: new Date().toISOString().replace('T', ' ').substring(0, 19),
            ghi_chu: note,
            nhan_vien_xac_nhan_id: null,
            san_pham: cart.map(i => ({
                truyen_id: i.truyen_id,
                ten_truyen: i.ten,
                don_gia: i.don_gia,
                so_luong: i.so_luong,
                isCombo: i.isCombo
            }))
        };

        // Trừ tồn kho sách & cập nhật số lượng đã bán trong Flash Sale
        const flashSales = DB.get('FLASH_SALE');
        let flashSaleUpdated = false;
        cart.forEach(cartItem => {
            if (!cartItem.isCombo) {
                const book = books.find(b => b.truyen_id === cartItem.truyen_id);
                if (book) {
                    book.so_luong_ton = Math.max(0, book.so_luong_ton - cartItem.so_luong);
                }

                // Cập nhật lượt đã bán nếu sản phẩm thuộc chương trình Flash Sale
                flashSales.forEach(fs => {
                    if (fs.trang_thai === 'DANG_DIEN_RA' && Array.isArray(fs.san_pham)) {
                        const fsItem = fs.san_pham.find(sp => sp.truyen_id === cartItem.truyen_id);
                        if (fsItem && fsItem.da_ban < fsItem.so_luong_gioi_han) {
                            fsItem.da_ban = Math.min(fsItem.so_luong_gioi_han, (fsItem.da_ban || 0) + cartItem.so_luong);
                            flashSaleUpdated = true;
                        }
                    }
                });
            }
        });
        DB.set('TRUYEN', books);
        if (flashSaleUpdated) {
            DB.set('FLASH_SALE', flashSales);
        }

        // Cập nhật lượt dùng voucher nếu có
        if (this.appliedVoucher) {
            const vouchers = DB.get('VOUCHER');
            const v = vouchers.find(x => x.ma_code === this.appliedVoucher.ma_code);
            if (v) {
                v.da_dung = (v.da_dung || 0) + 1;
                if (v.da_dung >= v.so_luot_su_dung) v.trang_thai = 'DA_DUNG_HET';
                DB.set('VOUCHER', vouchers);
            }
        }

        // Lưu đơn hàng
        orders.unshift(newOrder);
        DB.set('DON_HANG', orders);

        // Lưu lịch sử trạng thái đơn (Audit Log Timeline)
        orderHistory.push({
            ls_id: DB.generateId('LICH_SU_TRANG_THAI_DON', 'ls_id'),
            don_hang_id: newOrderId,
            nhan_vien_id: null,
            trang_thai: 'CHO_XAC_NHAN',
            ghi_chu: `Khách hàng đặt hàng qua website (${paymentMethod}) - Tích lũy +${pointsEarned} điểm`,
            thoi_gian: newOrder.ngay_dat
        });
        DB.set('LICH_SU_TRANG_THAI_DON', orderHistory);

        // Tích lũy điểm vào tài khoản khách hàng & kiểm tra thăng hạng
        let rewardResult = null;
        if (currentUser.nguoi_dung_id) {
            rewardResult = DB.addRewardPoints(currentUser.nguoi_dung_id, pointsEarned, `Mua đơn hàng ${orderCode}`);
        }

        // Xóa giỏ hàng
        DB.clearCart();
        this.appliedVoucher = null;
        this.updateCartBadge();

        this.closeCheckoutModal();
        this.toggleCart(); // đóng drawer

        // Cập nhật lại giao diện người dùng, Flash Sale & danh sách truyện ngay lập tức
        this.renderRoleBar();
        this.renderHeaderAuth();
        this.renderFlashSale();
        this.renderProducts();

        if (rewardResult && rewardResult.leveledUp) {
            this.showTierUpgradeCelebration(rewardResult);
        } else {
            this.showToast(`Đặt hàng thành công! Nhận ngay +${pointsEarned} điểm tích lũy! Mã đơn: ${orderCode}`, 'success');
            this.openOrdersModal();
        }
    },

    // ================= 11. TRA CỨU ĐƠN HÀNG & THEO DÕI =================
    openOrdersModal() {
        const currentUser = DB.getCurrentUser();
        const orders = DB.get('DON_HANG');
        const container = document.getElementById('ordersModalContent');

        // Lấy đơn hàng của người dùng hiện tại
        const userOrders = orders.filter(o => o.nguoi_dung_id === (currentUser ? currentUser.nguoi_dung_id : 4));

        if (userOrders.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #94a3b8;">
                    <i class="fas fa-box-open" style="font-size: 3rem; margin-bottom: 12px;"></i>
                    <p>Bạn chưa có đơn hàng nào.</p>
                </div>
            `;
        } else {
            let html = '';
            userOrders.forEach(order => {
                const badge = this.getStatusBadge(order.trang_thai_don);
                html += `
                    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin-bottom: 18px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                            <div>
                                <span style="font-weight: 800; color: #1e293b; font-size: 1.05rem;">#${order.ma_don}</span>
                                <span style="font-size: 0.8rem; color: #64748b; margin-left: 10px;">${order.ngay_dat}</span>
                                <span style="margin-left: 10px; font-size: 0.78rem; background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 4px; font-weight: 700;"><i class="fas fa-coins"></i> +${order.diem_tich_luy_nhan || Math.floor(order.tong_tien / 10000)} điểm</span>
                            </div>
                            <div>${badge}</div>
                        </div>

                        <div style="margin-bottom: 12px; font-size: 0.9rem;">
                            <div><b>Người nhận:</b> ${order.ho_ten_nguoi_nhan} - SĐT: ${order.so_dien_thoai}</div>
                            <div><b>Địa chỉ giao:</b> ${order.dia_chi_giao}</div>
                            <div><b>Hình thức:</b> ${order.phuong_thuc_thanh_toan === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản QR (VietQR)'} - Trạng thái: <b style="color: ${order.trang_thai_thanh_toan === 'DA_THANH_TOAN' ? '#10b981' : '#f59e0b'};">${order.trang_thai_thanh_toan === 'DA_THANH_TOAN' ? 'Đã thanh toán' : 'Chưa thanh toán'}</b></div>
                            ${order.ghi_chu ? `<div style="margin-top: 4px; color: ${order.trang_thai_don === 'TU_CHOI' ? '#dc2626' : '#475569'};"><b>Ghi chú:</b> ${order.ghi_chu}</div>` : ''}
                        </div>

                        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; margin-bottom: 12px;">
                            <span style="font-size: 0.85rem; font-weight: 700; color: #475569;">Sản phẩm trong đơn:</span>
                            <ul style="list-style: none; margin-top: 6px; font-size: 0.85rem;">
                                ${order.san_pham.map(sp => `
                                    <li style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed #f1f5f9;">
                                        <span>${sp.ten_truyen} (x${sp.so_luong})</span>
                                        <span style="font-weight: 600;">${DB.formatMoney(sp.don_gia * sp.so_luong)}</span>
                                    </li>
                                `).join('')}
                            </ul>
                            <div style="text-align: right; margin-top: 8px; font-weight: 800; font-size: 1rem; color: #ff5722;">
                                Tổng tiền: ${DB.formatMoney(order.tong_tien)}
                            </div>
                        </div>

                        <!-- Hành động của khách hàng theo Use Case: Hủy đơn, Đổi trả, Khiếu nại -->
                        <div style="display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
                            ${(order.trang_thai_don === 'CHO_XAC_NHAN' || order.trang_thai_don === 'DA_XAC_NHAN') ? `
                                <button class="btn btn-danger" style="font-size: 0.8rem; padding: 4px 10px;" onclick="App.requestCancelOrder(${order.don_hang_id})">
                                    <i class="fas fa-times-circle"></i> Yêu Cầu Hủy Đơn
                                </button>
                            ` : ''}

                            ${order.trang_thai_don === 'DA_GIAO' ? `
                                <button class="btn btn-warning" style="font-size: 0.8rem; padding: 4px 10px; color: white;" onclick="App.requestReturnOrder(${order.don_hang_id})">
                                    <i class="fas fa-undo"></i> Yêu Cầu Đổi / Trả / Đền Bù
                                </button>
                            ` : ''}

                            <button class="btn btn-outline" style="font-size: 0.8rem; padding: 4px 10px;" onclick="App.openComplaintModal(${order.don_hang_id})">
                                <i class="fas fa-exclamation-triangle"></i> Gửi Khiếu Nại
                            </button>
                        </div>
                    </div>
                `;
            });
            container.innerHTML = html;
        }

        document.getElementById('ordersModal').classList.add('active');
    },

    closeOrdersModal() {
        document.getElementById('ordersModal').classList.remove('active');
    },

    getStatusBadge(status) {
        switch (status) {
            case 'CHO_XAC_NHAN':
                return '<span style="background: #fef3c7; color: #d97706; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-clock"></i> Chờ Xác Nhận</span>';
            case 'DA_XAC_NHAN':
                return '<span style="background: #dbeafe; color: #2563eb; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-check"></i> Đã Xác Nhận</span>';
            case 'DANG_GIAO':
                return '<span style="background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-shipping-fast"></i> Đang Giao Hàng</span>';
            case 'DA_GIAO':
                return '<span style="background: #dcfce7; color: #15803d; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-box"></i> Đã Giao Thành Công</span>';
            case 'DA_HUY':
                return '<span style="background: #fee2e2; color: #b91c1c; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-ban"></i> Đã Hủy</span>';
            case 'TU_CHOI':
                return '<span style="background: #fee2e2; color: #b91c1c; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem;"><i class="fas fa-times-circle"></i> Từ Chối Duyệt</span>';
            default:
                return `<span style="background: #e2e8f0; color: #475569; padding: 4px 10px; border-radius: 12px; font-size: 0.75rem;">${status}</span>`;
        }
    },

    requestCancelOrder(orderId) {
        const reason = prompt('Vui lòng nhập lý do bạn muốn hủy đơn hàng này:');
        if (reason && reason.trim()) {
            const cancelRequests = DB.get('YEU_CAU_HUY_DON');
            cancelRequests.push({
                yc_huy_id: DB.generateId('YEU_CAU_HUY_DON', 'yc_huy_id'),
                don_hang_id: orderId,
                ly_do: reason.trim(),
                trang_thai: 'CHO_DUYET',
                nguoi_duyet_id: null,
                ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
            });
            DB.set('YEU_CAU_HUY_DON', cancelRequests);
            this.showToast('Yêu cầu hủy đơn đã gửi tới Quản lý và NV CSKH để phê duyệt!', 'info');
        }
    },

    requestReturnOrder(orderId) {
        const reason = prompt('Vui lòng nhập lý do đổi / trả / đền bù (VD: Sách rách trang, gãy gáy):');
        if (reason && reason.trim()) {
            const returnRequests = DB.get('DOI_TRA');
            returnRequests.push({
                doi_tra_id: DB.generateId('DOI_TRA', 'doi_tra_id'),
                don_hang_id: orderId,
                loai_yeu_cau: 'DEN_BU',
                ly_do: reason.trim(),
                tien_den_bu: 30000,
                trang_thai: 'CHO_DUYET',
                nguoi_duyet_id: null,
                ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
            });
            DB.set('DOI_TRA', returnRequests);
            this.showToast('Đã gửi yêu cầu đổi trả / đền bù đến bộ phận Quản lý xử lý!', 'info');
        }
    },

    openComplaintModal(orderId) {
        const content = prompt('Nhập nội dung khiếu nại của bạn:');
        if (content && content.trim()) {
            const complaints = DB.get('KHIEU_NAI');
            const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 4, ho_ten: 'Khách hàng' };
            complaints.push({
                khieu_nai_id: DB.generateId('KHIEU_NAI', 'khieu_nai_id'),
                nguoi_dung_id: currentUser.nguoi_dung_id,
                ho_ten: currentUser.ho_ten,
                don_hang_id: orderId,
                noi_dung: content.trim(),
                phan_hoi: null,
                trang_thai: 'CHO_XU_LY',
                nhan_vien_xu_ly_id: null,
                ngay_tao: new Date().toISOString().replace('T', ' ').substring(0, 19)
            });
            DB.set('KHIEU_NAI', complaints);
            this.showToast('Khiếu nại đã được chuyển đến bộ phận CSKH để giải quyết.', 'success');
        }
    },

    // ================= 12. LIVE CHAT HỖ TRỢ =================
    toggleChat() {
        const chatBox = document.getElementById('chatBox');
        chatBox.classList.toggle('active');
        if (chatBox.classList.contains('active')) {
            this.initChatMessages();
        }
    },

    initChatMessages() {
        const messages = DB.get('TIN_NHAN_HO_TRO');
        const container = document.getElementById('chatMessages');
        if (!container) return;

        let html = '';
        messages.forEach(msg => {
            const isCustomer = msg.nguoi_gui === 'KHACH_HANG';
            html += `
                <div class="chat-bubble ${isCustomer ? 'customer' : 'staff'}">
                    <div>${msg.noi_dung}</div>
                    <div style="font-size: 0.65rem; opacity: 0.7; margin-top: 3px; text-align: right;">${msg.thoi_gian.substring(11, 16)}</div>
                </div>
            `;
        });

        container.innerHTML = html;
        container.scrollTop = container.scrollHeight;
    },

    sendChatMessage() {
        const input = document.getElementById('chatInput');
        const text = input.value.trim();
        if (!text) return;

        const messages = DB.get('TIN_NHAN_HO_TRO');
        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 4 };

        const newMsg = {
            tin_nhan_id: DB.generateId('TIN_NHAN_HO_TRO', 'tin_nhan_id'),
            khach_hang_id: currentUser.nguoi_dung_id,
            nguoi_gui: 'KHACH_HANG',
            noi_dung: text,
            thoi_gian: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        messages.push(newMsg);
        DB.set('TIN_NHAN_HO_TRO', messages);
        input.value = '';
        this.initChatMessages();

        // Tự động phản hồi mẫu từ NV CSKH sau 1.5s
        setTimeout(() => {
            const replyMsg = {
                tin_nhan_id: DB.generateId('TIN_NHAN_HO_TRO', 'tin_nhan_id'),
                khach_hang_id: currentUser.nguoi_dung_id,
                nhan_vien_id: 3,
                nguoi_gui: 'NV_CSKH',
                noi_dung: 'Dạ shop đã nhận được tin nhắn của bạn. Nhân viên CSKH sẽ hỗ trợ bạn ngay lập tức ạ!',
                thoi_gian: new Date().toISOString().replace('T', ' ').substring(0, 19)
            };
            const updated = DB.get('TIN_NHAN_HO_TRO');
            updated.push(replyMsg);
            DB.set('TIN_NHAN_HO_TRO', updated);
            this.initChatMessages();
        }, 1200);
    },

    // ================= 13. TOAST THÔNG BÁO =================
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
    },

    // ================= 14. HẠNG THÀNH VIÊN, ĐIỂM TÍCH LŨY & VOUCHER TỰ ĐỘNG =================
    openMembershipModal() {
        const modal = document.getElementById('membershipModal');
        const content = document.getElementById('membershipModalContent');
        if (!modal || !content) return;

        const currentUser = DB.getCurrentUser() || { nguoi_dung_id: 4, ho_ten: 'Khách hàng', diem_tich_luy: 0 };
        const users = DB.get('NGUOI_DUNG');
        const user = users.find(u => u.nguoi_dung_id === currentUser.nguoi_dung_id) || currentUser;

        const points = Number(user.diem_tich_luy) || 0;
        const currentTier = DB.getTierByPoints(points);
        const { nextTier, neededPoints, progress } = DB.getNextTier(points);

        // Lấy danh sách voucher của user
        const allVouchers = DB.get('VOUCHER');
        const memberVouchers = allVouchers.filter(v => v.nguoi_nhan_id === user.nguoi_dung_id);

        // Lấy đơn hàng của user để hiển thị lịch sử tích điểm
        const orders = DB.get('DON_HANG');
        const userOrders = orders.filter(o => o.nguoi_dung_id === user.nguoi_dung_id);

        content.innerHTML = `
            <!-- Digital Member Card -->
            <div class="member-card-wrapper tier-card-${currentTier.id.toLowerCase()}">
                <div class="member-card-header">
                    <div class="member-card-brand">
                        <i class="fas fa-book-open"></i> MANGA STORE MEMBER
                    </div>
                    <div class="member-card-badge">
                        ${currentTier.icon} HẠNG ${currentTier.name.toUpperCase()}
                    </div>
                </div>
                <div class="member-card-body">
                    <div class="member-card-name">${user.ho_ten}</div>
                    <div class="member-card-code">Mã độc giả: #TV-${('000' + user.nguoi_dung_id).slice(-4)} | ĐT: ${user.so_dien_thoai || 'Chưa cập nhật'}</div>
                </div>
                <div class="member-card-footer">
                    <div>
                        <div class="member-card-points-label">ĐIỂM TÍCH LŨY HIỆN TẠI</div>
                        <div class="member-card-points-value">${points} <small>điểm</small></div>
                    </div>
                    <div style="text-align: right;">
                        <span class="member-card-quote">Tích 1 điểm mỗi 10.000đ mua hàng</span>
                    </div>
                </div>
            </div>

            <!-- Tiến trình thăng hạng -->
            <div class="membership-progress-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span style="font-size: 0.88rem; font-weight: 700; color: #1e293b;">
                        Tiến trình thăng hạng tiếp theo:
                    </span>
                    ${nextTier ? `
                        <span style="font-size: 0.82rem; font-weight: 700; color: #ea580c;">
                            Còn thiếu <b>${neededPoints} điểm</b> để lên ${nextTier.icon} Hạng ${nextTier.name}
                        </span>
                    ` : `
                        <span style="font-size: 0.82rem; font-weight: 700; color: #16a34a;">
                            👑 Bạn đã đạt cấp bậc thành viên cao nhất (VIP)!
                        </span>
                    `}
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${progress}%;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: #64748b; margin-top: 6px;">
                    <span>🥉 Đồng (0đ)</span>
                    <span>🥈 Bạc (50đ)</span>
                    <span>🥇 Vàng (150đ)</span>
                </div>
            </div>

            <!-- Bảng mốc hạng & Đặc quyền -->
            <div style="margin-top: 20px;">
                <h4 style="font-size: 0.95rem; font-weight: 800; color: #1e293b; margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
                    <i class="fas fa-trophy" style="color: #f59e0b;"></i> Các Mốc Hạng Thành Viên & Quyền Lợi Tự Động
                </h4>
                <div class="tiers-grid">
                    ${DB.MEMBERSHIP_TIERS.map(t => {
                        const isCurrent = t.id === currentTier.id;
                        return `
                            <div class="tier-box ${isCurrent ? 'tier-box-active' : ''}">
                                ${isCurrent ? `<div class="tier-current-tag">Hạng hiện tại</div>` : ''}
                                <div class="tier-box-icon">${t.icon}</div>
                                <div class="tier-box-title">Hạng ${t.name}</div>
                                <div class="tier-box-req">Mốc: <b>${t.minPoints}+ điểm</b></div>
                                <div class="tier-box-benefit">${t.benefit}</div>
                                ${t.voucherPrefix ? `
                                    <div class="tier-box-voucher">
                                        <i class="fas fa-gift"></i> Tự động nhận Voucher <b>-${DB.formatMoney(t.voucherDiscount)}</b>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- Kho Voucher Thăng Hạng Của Bạn -->
            <div style="margin-top: 24px;">
                <h4 style="font-size: 0.95rem; font-weight: 800; color: #1e293b; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
                    <span><i class="fas fa-ticket-alt" style="color: #ea580c;"></i> Voucher Thăng Hạng Của Bạn (${memberVouchers.length})</span>
                    <span style="font-size: 0.75rem; color: #64748b; font-weight: normal;">Tự động cấp khi thăng hạng</span>
                </h4>
                ${memberVouchers.length > 0 ? `
                    <div class="member-vouchers-list">
                        ${memberVouchers.map(v => `
                            <div class="member-voucher-item">
                                <div class="member-voucher-left">
                                    <div class="member-voucher-discount">-${DB.formatMoney(v.gia_tri_giam)}</div>
                                    <div class="member-voucher-cond">Đơn từ ${DB.formatMoney(v.don_toi_thieu)}</div>
                                </div>
                                <div class="member-voucher-mid">
                                    <div class="member-voucher-code">${v.ma_code}</div>
                                    <div class="member-voucher-desc">${v.mo_ta || 'Voucher thành viên'}</div>
                                    <div class="member-voucher-date">HSD: ${v.ngay_het_han} | Trạng thái: <span class="${v.trang_thai === 'HOAT_DONG' ? 'text-success' : 'text-danger'}" style="font-weight: 700;">${v.trang_thai === 'HOAT_DONG' ? 'Còn hiệu lực' : 'Đã sử dụng'}</span></div>
                                </div>
                                <div class="member-voucher-right">
                                    ${v.trang_thai === 'HOAT_DONG' ? `
                                        <button type="button" class="btn btn-primary btn-sm" onclick="App.useVoucherNow('${v.ma_code}')">
                                            <i class="fas fa-check"></i> Dùng Ngay
                                        </button>
                                        <button type="button" class="btn btn-outline btn-sm" onclick="App.copyVoucher('${v.ma_code}')" style="margin-top: 4px;">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                    ` : `
                                        <span class="badge-used">Đã Dùng</span>
                                    `}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 18px; text-align: center; color: #64748b; font-size: 0.85rem;">
                        <i class="fas fa-box-open" style="font-size: 1.6rem; color: #94a3b8; display: block; margin-bottom: 6px;"></i>
                        Chưa có voucher thăng hạng nào. Hãy mua thêm truyện để tích lũy điểm đạt mốc Hạng Bạc (50đ) để nhận Voucher 20k tự động nhé!
                    </div>
                `}
            </div>

            <!-- Lịch sử tích điểm từ đơn hàng -->
            <div style="margin-top: 24px;">
                <h4 style="font-size: 0.95rem; font-weight: 800; color: #1e293b; margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
                    <i class="fas fa-history" style="color: #0284c7;"></i> Lịch Sử Tích Điểm Mua Hàng
                </h4>
                <div style="max-height: 200px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
                    <table class="member-history-table">
                        <thead>
                            <tr>
                                <th>Thời Gian</th>
                                <th>Mã Đơn</th>
                                <th>Tổng Tiền</th>
                                <th>Điểm Nhận Được</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${userOrders.length > 0 ? userOrders.map(o => {
                                const pts = o.diem_tich_luy_nhan || Math.floor((o.tong_tien || 0) / 10000);
                                return `
                                    <tr>
                                        <td>${o.ngay_dat}</td>
                                        <td><b style="color: #0284c7;">#${o.ma_don}</b></td>
                                        <td>${DB.formatMoney(o.tong_tien)}</td>
                                        <td style="color: #16a34a; font-weight: 800;">+${pts} điểm</td>
                                    </tr>
                                `;
                            }).join('') : `
                                <tr>
                                    <td colspan="4" style="text-align: center; color: #94a3b8; padding: 15px;">Chưa có đơn hàng nào</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        modal.classList.add('active');
    },

    closeMembershipModal() {
        const modal = document.getElementById('membershipModal');
        if (modal) modal.classList.remove('active');
    },

    useVoucherNow(code) {
        this.closeMembershipModal();
        this.openCart();
        const input = document.getElementById('voucherInput');
        if (input) {
            input.value = code;
            this.applyVoucher();
        }
    },

    showTierUpgradeCelebration(rewardResult) {
        const modal = document.getElementById('tierUpgradeModal');
        const content = document.getElementById('tierUpgradeModalContent');
        if (!modal || !content) {
            this.showToast(`🎉 CHÚC MỪNG: Bạn đã thăng hạng lên ${rewardResult.newTier.icon} Hạng ${rewardResult.newTier.name}!`, 'success');
            return;
        }

        const newTier = rewardResult.newTier;
        const voucher = rewardResult.issuedVoucher;

        content.innerHTML = `
            <div style="text-align: center; padding: 10px 0;">
                <div style="font-size: 3.5rem; animation: bounce 1s infinite;">🎉 ${newTier.icon} 👑</div>
                <h2 style="font-size: 1.35rem; color: #1e293b; margin: 12px 0 6px 0; font-weight: 800;">
                    CHÚC MỪNG BẠN ĐÃ THĂNG HẠNG THÀNH VIÊN!
                </h2>
                <p style="color: #64748b; font-size: 0.9rem; margin-bottom: 16px;">
                    Điểm tích lũy hiện tại của bạn đã đạt <b style="color: #ea580c; font-size: 1.05rem;">${rewardResult.newPoints} điểm</b>, chính thức nâng hạng lên:
                </p>
                <div style="display: inline-block; padding: 10px 24px; background: ${newTier.bg}; border: 2px solid ${newTier.borderColor}; border-radius: 30px; font-weight: 800; font-size: 1.15rem; color: ${newTier.color}; margin-bottom: 18px; box-shadow: 0 4px 14px rgba(0,0,0,0.06);">
                    ${newTier.icon} HẠNG THÀNH VIÊN ${newTier.name.toUpperCase()}
                </div>

                ${voucher ? `
                    <div style="background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); border: 2px dashed #f97316; border-radius: 12px; padding: 16px; margin-bottom: 20px; text-align: center; position: relative;">
                        <span style="position: absolute; top: -10px; right: 20px; background: #ea580c; color: white; font-size: 0.72rem; font-weight: 700; padding: 2px 10px; border-radius: 20px; text-transform: uppercase;">Quà tặng độc quyền</span>
                        <div style="font-size: 0.85rem; color: #9a3412; font-weight: 600; margin-bottom: 4px;">Hệ thống vừa tự động phát tặng bạn Voucher:</div>
                        <div style="font-size: 1.35rem; font-family: monospace; font-weight: 900; color: #c2410c; letter-spacing: 1px; margin: 6px 0;">
                            ${voucher.ma_code}
                        </div>
                        <div style="font-size: 0.95rem; font-weight: 700; color: #16a34a;">
                            Giảm ${DB.formatMoney(voucher.gia_tri_giam)} cho đơn từ ${DB.formatMoney(voucher.don_toi_thieu)}
                        </div>
                        <div style="margin-top: 10px; display: flex; justify-content: center; gap: 8px;">
                            <button type="button" class="btn btn-primary btn-sm" onclick="App.copyVoucher('${voucher.ma_code}')">
                                <i class="fas fa-copy"></i> Sao chép mã voucher
                            </button>
                        </div>
                    </div>
                ` : ''}

                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button type="button" class="btn btn-primary" onclick="App.closeTierUpgradeModal(); App.openMembershipModal();" style="flex: 1; padding: 10px;">
                        <i class="fas fa-id-card"></i> Xem Thẻ Thành Viên & Kho Quà
                    </button>
                    <button type="button" class="btn btn-outline" onclick="App.closeTierUpgradeModal();" style="padding: 10px 18px;">
                        Đóng
                    </button>
                </div>
            </div>
        `;

        modal.classList.add('active');
    },

    closeTierUpgradeModal() {
        const modal = document.getElementById('tierUpgradeModal');
        if (modal) modal.classList.remove('active');
    },

    showPolicy(type) {
        if (type === 'doitra') {
            alert('CHÍNH SÁCH ĐỔI TRẢ:\n- Đổi mới 100% trong 7 ngày nếu sách bị lỗi in ấn, thiếu trang hoặc bung gáy.\n- Hỗ trợ đền bù tiền hoặc gửi tập mới hoàn toàn miễn phí ship.');
        } else {
            alert('CHÍNH SÁCH BẢO MẬT:\n- Cam kết bảo mật tuyệt đối thông tin họ tên, số điện thoại và địa chỉ giao hàng của khách hàng theo quy chuẩn pháp luật.');
        }
    }
};

// Khởi chạy khi DOM sẵn sàng
document.addEventListener('DOMContentLoaded', async () => {
    await DB.initAsync();
    App.init();

    // Đóng modal khi bấm ra ngoài vùng nội dung
    window.addEventListener('click', (e) => {
        if (e.target.classList && e.target.classList.contains('modal-overlay')) {
            e.target.classList.remove('active');
        }
    });
});
