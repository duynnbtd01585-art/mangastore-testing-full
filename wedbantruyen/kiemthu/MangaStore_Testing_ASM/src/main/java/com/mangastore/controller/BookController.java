package com.mangastore.controller;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.repository.InMemoryStore;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Controller quản lý Truyện (CRUD, Tìm kiếm, Lọc giá/danh mục, Giá Flash Sale).
 */
public class BookController {
    private final InMemoryStore store;

    public BookController(InMemoryStore store) {
        this.store = store;
    }

    public List<Book> getAllBooks() {
        return store.getBooks();
    }

    public Book getBookById(int bookId) {
        return store.getBooks().stream()
                .filter(b -> b.getTruyenId() == bookId)
                .findFirst()
                .orElse(null);
    }

    public Book createBook(String title, String author, int categoryId, int price, int stock, String desc) {
        if (title == null || title.isBlank() || author == null || author.isBlank()) {
            throw new IllegalArgumentException("Tên truyện và tác giả không được để trống");
        }
        if (price <= 0) {
            throw new IllegalArgumentException("Giá bán phải lớn hơn 0");
        }
        if (stock < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không được âm");
        }

        int originalPrice = (int) Math.round(price * 1.15);
        Book book = new Book(store.nextBookId(), title.trim(), author.trim(), categoryId, price, originalPrice, stock, desc);
        store.getBooks().add(0, book);
        return book;
    }

    public Book updateBook(int bookId, String title, int price, int stock) {
        Book book = getBookById(bookId);
        if (book == null) {
            throw new IllegalArgumentException("Không tìm thấy truyện #" + bookId);
        }
        if (title != null && !title.isBlank()) {
            book.setTenTruyen(title.trim());
        }
        if (price <= 0) {
            throw new IllegalArgumentException("Giá bán phải lớn hơn 0");
        }
        if (stock < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không được âm");
        }
        book.setGiaHienTai(price);
        book.setSoLuongTon(stock);
        return book;
    }

    public boolean deleteBook(int bookId) {
        return store.getBooks().removeIf(b -> b.getTruyenId() == bookId);
    }

    public List<Book> searchBooks(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return store.getBooks();
        }
        String q = keyword.trim().toLowerCase();
        return store.getBooks().stream()
                .filter(b -> b.getTenTruyen().toLowerCase().contains(q)
                        || b.getTacGia().toLowerCase().contains(q))
                .collect(Collectors.toList());
    }

    public int getEffectivePrice(int bookId) {
        Book book = getBookById(bookId);
        if (book == null) {
            throw new IllegalArgumentException("Không tìm thấy truyện #" + bookId);
        }
        return store.getFlashSaleItems().stream()
                .filter(fs -> fs.getTruyenId() == bookId && fs.isAvailable())
                .mapToInt(FlashSaleItem::getGiaSale)
                .findFirst()
                .orElse(book.getGiaHienTai());
    }
}
