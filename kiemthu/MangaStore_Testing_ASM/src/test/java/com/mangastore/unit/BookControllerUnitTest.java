package com.mangastore.unit;

import com.mangastore.controller.BookController;
import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.repository.InMemoryStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JUnit 5 Unit Tests for BookController (CRUD, Search & Effective Flash Sale Pricing).
 * Covers Y2/Y3 test cases: TC_BOOK_01 .. TC_BOOK_11.
 */
@DisplayName("Unit Test - BookController (Quản lý truyện CRUD)")
class BookControllerUnitTest {

    private InMemoryStore store;
    private BookController bookController;

    @BeforeEach
    void setUp() {
        store = new InMemoryStore();
        bookController = new BookController(store);
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_BOOK_01: Thêm đầu truyện mới hợp lệ lưu thành công và tự sinh giá gốc")
    void createBookValidShouldPersist() {
        int initialCount = bookController.getAllBooks().size();
        Book created = bookController.createBook(
                "One Piece - Tập 106",
                "Eiichiro Oda",
                1,
                35000,
                50,
                "Hành trình mới tại Egghead"
        );

        assertNotNull(created);
        assertTrue(created.getTruyenId() > 0);
        assertEquals(initialCount + 1, bookController.getAllBooks().size());
        assertEquals(35000, created.getGiaHienTai());
        assertEquals((int) Math.round(35000 * 1.15), created.getGiaGoc());
        assertEquals(50, created.getSoLuongTon());
        assertEquals("DANG_BAN", created.getTrangThai());
    }

    @Test
    @DisplayName("TC_BOOK_02: Thêm truyện với giá <= 0 phải báo lỗi")
    void createBookInvalidPriceShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> bookController.createBook("Naruto - Tập 1", "Kishimoto", 1, 0, 20, "Desc")
        );
    }

    @Test
    @DisplayName("TC_BOOK_03: Thêm truyện với tồn kho âm phải báo lỗi")
    void createBookNegativeStockShouldThrow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> bookController.createBook("Naruto - Tập 2", "Kishimoto", 1, 25000, -5, "Desc")
        );
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_BOOK_04: Cập nhật giá bán và tồn kho truyện thành công")
    void updateBookShouldUpdatePriceAndStock() {
        Book updated = bookController.updateBook(2, "Thám Tử Lừng Danh Conan - Tập 100 (Tái Bản)", 32000, 100);

        assertEquals("Thám Tử Lừng Danh Conan - Tập 100 (Tái Bản)", updated.getTenTruyen());
        assertEquals(32000, updated.getGiaHienTai());
        assertEquals(100, updated.getSoLuongTon());
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_BOOK_05: Xóa đầu truyện theo ID xóa khỏi kho dữ liệu")
    void deleteBookShouldRemoveFromStore() {
        Book temp = bookController.createBook("Truyện Tạm Để Xóa", "Test Author", 1, 20000, 10, "");
        int id = temp.getTruyenId();

        assertTrue(bookController.deleteBook(id));
        assertThrows(IllegalArgumentException.class, () -> bookController.getBookById(id));
    }

    @Test
    @DisplayName("TC_BOOK_06: Tìm kiếm truyện theo từ khóa không phân biệt hoa thường")
    void searchBooksCaseInsensitiveShouldReturnMatches() {
        List<Book> results = bookController.searchBooks("conan");
        assertFalse(results.isEmpty());
        assertTrue(results.stream().anyMatch(b -> b.getTenTruyen().contains("Conan")));
    }

    @Test
    @DisplayName("TC_BOOK_07: Lấy giá thực tế của truyện đang Flash Sale trả về giaSale")
    void getEffectivePriceForFlashSaleBookShouldReturnSalePrice() {
        // Truyện #1 One Piece 105 có giá thường 35,000đ nhưng Flash Sale là 25,000đ
        int effectivePrice = bookController.getEffectivePrice(1);
        assertEquals(25000, effectivePrice);

        // Truyện #2 Conan không có Flash Sale giữ nguyên giá niêm yết 30,000đ
        assertEquals(30000, bookController.getEffectivePrice(2));
    }

    @Test
    @DisplayName("TC_BOOK_08: Tạo truyện với tồn kho biên = 0 có trạng thái HET_HANG và tên trống phải báo lỗi")
    void createBookBoundaryZeroStockAndBlankTitle() {
        Book outOfStock = bookController.createBook("Bleach - Tập 74", null, 1, 1, 0, null);
        assertEquals(0, outOfStock.getSoLuongTon());
        assertEquals("HET_HANG", outOfStock.getTrangThai());
        assertEquals("Đang cập nhật", outOfStock.getTacGia());

        assertThrows(IllegalArgumentException.class,
                () -> bookController.createBook("   ", "Tác giả", 1, 25000, 10, ""));
    }

    @Test
    @DisplayName("TC_BOOK_09: Cập nhật truyện về tồn kho 0 chuyển sang HET_HANG; cập nhật/xóa ID lỗi phải ném ngoại lệ")
    void updateBookBoundaryAndInvalidOperationsShouldBehaveProperly() {
        Book updated = bookController.updateBook(2, "Conan - Bản Đặc Biệt", 32000, 0);
        assertEquals("HET_HANG", updated.getTrangThai());

        assertThrows(IllegalArgumentException.class, () -> bookController.updateBook(9999, "Tên", 20000, 5));
        assertThrows(IllegalArgumentException.class, () -> bookController.updateBook(2, "", 20000, 5));
        assertThrows(IllegalArgumentException.class, () -> bookController.updateBook(2, "Tên", 0, 5));
        assertThrows(IllegalArgumentException.class, () -> bookController.deleteBook(9999));
    }

    @Test
    @DisplayName("TC_BOOK_10: Tìm kiếm theo tác giả, từ khóa rỗng trả toàn bộ sách, không khớp trả danh sách rỗng")
    void searchBooksByAuthorEmptyAndNoMatch() {
        List<Book> byAuthor = bookController.searchBooks("Oda");
        assertEquals(1, byAuthor.size());
        assertTrue(byAuthor.get(0).getTenTruyen().contains("One Piece"));

        List<Book> allWhenBlank = bookController.searchBooks("   ");
        assertEquals(bookController.getAllBooks().size(), allWhenBlank.size());

        List<Book> none = bookController.searchBooks("KhongCoTruyenNay999");
        assertTrue(none.isEmpty());
    }

    @Test
    @DisplayName("TC_BOOK_11: Khi Flash Sale đã hết lượt (daBan == soLuongGioiHan) phải trả về giá bán thường")
    void getEffectivePriceWhenFlashSaleSoldOutShouldReturnRegularPrice() {
        FlashSaleItem fs = store.findFlashSaleByBookId(1).orElseThrow();
        fs.setDaBan(fs.getSoLuongGioiHan());

        assertFalse(fs.isAvailable());
        assertEquals(35000, bookController.getEffectivePrice(1));
    }
}
