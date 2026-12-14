package com.mangastore.repository;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.model.Order;
import com.mangastore.model.User;
import com.mangastore.model.Voucher;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-memory data repository seeded identically to INITIAL_DATA in webapp/js/data.js.
 */
public class InMemoryStore {

    private final List<User> users = new ArrayList<>();
    private final List<Book> books = new ArrayList<>();
    private final List<Voucher> vouchers = new ArrayList<>();
    private final List<FlashSaleItem> flashSaleItems = new ArrayList<>();
    private final List<Order> orders = new ArrayList<>();

    private final AtomicInteger nextUserId = new AtomicInteger(6);
    private final AtomicInteger nextBookId = new AtomicInteger(13);
    private final AtomicInteger nextVoucherId = new AtomicInteger(7);
    private final AtomicInteger nextOrderId = new AtomicInteger(103);

    public InMemoryStore() {
        seedUsers();
        seedBooks();
        seedFlashSale();
        seedVouchers();
    }

    private void seedUsers() {
        users.add(new User(1, "admin", "admin@mangastore.vn", "admin123",
                "Nguyễn Ngọc Bảo Duy", "0901000001", "Hà Nội", "QUAN_LY", 0));
        users.add(new User(2, "noidung", "noidung@mangastore.vn", "123456",
                "Nguyễn Ngọc Bảo Duy", "0901000002", "Hà Nội", "NV_NOI_DUNG", 0));
        users.add(new User(3, "cskh", "cskh@mangastore.vn", "123456",
                "Nguyễn Ngọc Bảo Duy", "0901000003", "Hà Nội", "NV_CSKH", 0));
        users.add(new User(4, "khachhang1", "an@gmail.com", "123456",
                "Nguyễn Văn An", "0901234567", "45 Đường Láng, Hà Nội", "KHACH_HANG", 85));
        users.add(new User(5, "khachhang2", "binh@gmail.com", "123456",
                "Trần Thị Bình", "0907654321", "120 Nguyễn Huệ, TP.HCM", "KHACH_HANG", 190));
    }

    private void seedBooks() {
        books.add(new Book(1, "One Piece - Tập 105: Giấc Mơ Của Luffy", "Eiichiro Oda", 1, 35000, 40000, 120,
                "Hành trình băng Mũ Rơm tại đảo tương lai Egghead."));
        books.add(new Book(2, "Thám Tử Lừng Danh Conan - Tập 100", "Gosho Aoyama", 1, 30000, 35000, 85,
                "Tập đặc biệt kỷ niệm 100 tập với nhiều bí ẩn về Tổ chức Áo Đen."));
        books.add(new Book(3, "Doraemon - Truyện Ngắn - Tập 1", "Fujiko F. Fujio", 2, 35000, 35000, 95,
                "Những câu chuyện kinh điển cùng mèo máy Doraemon."));
        books.add(new Book(4, "Jujutsu Kaisen - Chú Thuật Hồi Chiến - Tập 20", "Gege Akutami", 1, 38000, 42000, 65,
                "Trận chiến tử thần tại kết giới Sendai."));
        books.add(new Book(8, "Dragon Ball Super - 7 Viên Ngọc Rồng Siêu Cấp - Tập 1", "Akira Toriyama", 1, 35000, 39000, 50,
                "Cuộc đối đầu cùng Thần Hủy Diệt Beerus."));
    }

    private void seedFlashSale() {
        flashSaleItems.add(new FlashSaleItem(1, 25000, 50, 32));
        flashSaleItems.add(new FlashSaleItem(4, 27000, 40, 21));
        flashSaleItems.add(new FlashSaleItem(8, 22000, 30, 19));
    }

    private void seedVouchers() {
        vouchers.add(new Voucher(1, "MANGA10K", 10000, 80000, 100, 14, null));
        vouchers.add(new Voucher(2, "SALE20K", 20000, 150000, 50, 28, null));
        vouchers.add(new Voucher(3, "VIP50K", 50000, 350000, 30, 8, null));
        vouchers.add(new Voucher(4, "FREESHIP", 25000, 100000, 200, 65, null));
        vouchers.add(new Voucher(5, "BAC20K-AN", 20000, 100000, 1, 0, 4));
        vouchers.add(new Voucher(6, "VANG50K-BINH", 50000, 200000, 1, 0, 5));
    }

    public List<User> getUsers() { return users; }
    public List<Book> getBooks() { return books; }
    public List<Voucher> getVouchers() { return vouchers; }
    public List<FlashSaleItem> getFlashSaleItems() { return flashSaleItems; }
    public List<Order> getOrders() { return orders; }

    public int generateUserId() { return nextUserId.getAndIncrement(); }
    public int generateBookId() { return nextBookId.getAndIncrement(); }
    public int generateVoucherId() { return nextVoucherId.getAndIncrement(); }
    public int generateOrderId() { return nextOrderId.getAndIncrement(); }

    public Optional<User> findUserById(int id) {
        return users.stream().filter(u -> u.getNguoiDungId() == id).findFirst();
    }

    public Optional<Book> findBookById(int id) {
        return books.stream().filter(b -> b.getTruyenId() == id).findFirst();
    }

    public Optional<Voucher> findVoucherByCode(String code) {
        if (code == null) return Optional.empty();
        String trimmed = code.trim();
        return vouchers.stream().filter(v -> v.getMaCode().equalsIgnoreCase(trimmed)).findFirst();
    }

    public Optional<FlashSaleItem> findFlashSaleByBookId(int bookId) {
        return flashSaleItems.stream().filter(fs -> fs.getTruyenId() == bookId).findFirst();
    }

    public Optional<Order> findOrderById(int id) {
        return orders.stream().filter(o -> o.getDonHangId() == id).findFirst();
    }
}
