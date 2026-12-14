package com.mangastore.repository;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.model.Order;
import com.mangastore.model.User;
import com.mangastore.model.Voucher;

import java.util.ArrayList;
import java.util.List;

/**
 * Kho dữ liệu mẫu trong bộ nhớ đồng bộ 100% với seed data của Manga Store.
 */
public class InMemoryStore {
    private final List<User> users = new ArrayList<>();
    private final List<Book> books = new ArrayList<>();
    private final List<Voucher> vouchers = new ArrayList<>();
    private final List<Order> orders = new ArrayList<>();
    private final List<FlashSaleItem> flashSaleItems = new ArrayList<>();

    public InMemoryStore() {
        reset();
    }

    public void reset() {
        users.clear();
        books.clear();
        vouchers.clear();
        orders.clear();
        flashSaleItems.clear();

        // Người dùng mẫu theo ERD
        users.add(new User(1, "admin", "baoduy.admin@mangastore.vn", "admin123",
                "Nguyễn Ngọc Bảo Duy", "0935465457", "Đà Nẵng", "QUAN_LY", 0));
        users.add(new User(2, "noidung", "baoduy.noidung@mangastore.vn", "123456",
                "Nguyễn Ngọc Bảo Duy (NV Nội dung)", "0912345678", "Hà Nội", "NV_NOI_DUNG", 0));
        users.add(new User(3, "cskh", "duy.nguyen@mangastore.vn", "123456",
                "Nguyễn Ngọc Bảo Duy (NV CSKH)", "0923456789", "Đà Nẵng", "NV_CSKH", 0));
        users.add(new User(4, "khachhang1", "an.nguyen@gmail.com", "123456",
                "Nguyễn Văn An", "0987654321", "Quận 1, TP.HCM", "KHACH_HANG", 85));
        users.add(new User(5, "khachhang2", "binh.tran@gmail.com", "123456",
                "Trần Thị Bình", "0978112233", "Hai Bà Trưng, Hà Nội", "KHACH_HANG", 190));

        // Sách mẫu
        books.add(new Book(1, "One Piece - Tập 105: Giấc Mơ Của Luffy", "Eiichiro Oda", 1,
                35000, 45000, 120, "Trận chiến tại đảo Wano khép lại mở ra kỷ nguyên mới."));
        books.add(new Book(2, "Thám Tử Lừng Danh Conan - Tập 103", "Gosho Aoyama", 2,
                30000, 35000, 85, "Cuộc chạm trán kịch tính với Tổ chức Áo Đen."));
        books.add(new Book(3, "Thanh Gươm Diệt Quỷ - Tập 1", "Koyoharu Gotouge", 1,
                35000, 45000, 95, "Hành trình Sát Quỷ Đoàn của Tanjiro."));
        books.add(new Book(4, "Jujutsu Kaisen - Tập 20", "Gege Akutami", 5,
                38000, 45000, 65, "Giai đoạn cao trào của Tử Diệt Hồi Du."));
        books.add(new Book(8, "Dragon Ball Super - Tập 1", "Akira Toriyama", 1,
                35000, 42000, 50, "Cuộc phiêu lưu mới của Goku và Vegeta."));

        // Flash Sale mẫu
        flashSaleItems.add(new FlashSaleItem(1, 25000, 50, 32));
        flashSaleItems.add(new FlashSaleItem(4, 27000, 40, 21));
        flashSaleItems.add(new FlashSaleItem(8, 22000, 30, 19));

        // Voucher mẫu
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
    public List<Order> getOrders() { return orders; }
    public List<FlashSaleItem> getFlashSaleItems() { return flashSaleItems; }

    public int nextUserId() {
        return users.stream().mapToInt(User::getNguoiDungId).max().orElse(0) + 1;
    }

    public int nextBookId() {
        return books.stream().mapToInt(Book::getTruyenId).max().orElse(0) + 1;
    }

    public int nextVoucherId() {
        return vouchers.stream().mapToInt(Voucher::getVoucherId).max().orElse(0) + 1;
    }

    public int nextOrderId() {
        return orders.stream().mapToInt(Order::getDonHangId).max().orElse(1000) + 1;
    }
}
