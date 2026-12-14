package com.mangastore.controller;

import com.mangastore.model.Book;
import com.mangastore.model.FlashSaleItem;
import com.mangastore.repository.InMemoryStore;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Controller quản lý Truyện giấy (CRUD, Tìm kiếm & Giá Flash Sale thực tế).
 */
public class BookController {

    private final InMemoryStore store;

    public BookController(InMemoryStore store) {
        this.store = store;
    }

    public List<Book> getAllBooks() {
        return new ArrayList<>(store.getBooks());
    }

    public Book getBookById(int bookId) {
        return store.findBookById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đầu truyện #" + bookId));
    }

    public Book createBook(String title, String author, int categoryId, int price, int stock, String desc) {
        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Tên truyện không được để trống");
        }
        if (price <= 0) {
            throw new IllegalArgumentException("Giá bán phải lớn hơn 0");
        }
        if (stock < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không được âm");
        }

        int listPrice = (int) Math.round(price * 1.15);
        Book book = new Book(
                store.generateBookId(),
                title.trim(),
                author == null ? "Đang cập nhật" : author.trim(),
                categoryId,
                price,
                listPrice,
                stock,
                desc == null ? "" : desc.trim()
        );
        store.getBooks().add(0, book);
        return book;
    }

    public Book updateBook(int bookId, String title, int price, int stock) {
        Book book = getBookById(bookId);
        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Tên truyện không được để trống");
        }
        if (price <= 0 || stock < 0) {
            throw new IllegalArgumentException("Giá bán và tồn kho không hợp lệ");
        }
        book.setTenTruyen(title.trim());
        book.setGiaHienTai(price);
        book.setSoLuongTon(stock);
        return book;
    }

    public boolean deleteBook(int bookId) {
        Book book = getBookById(bookId);
        return store.getBooks().remove(book);
    }

    public List<Book> searchBooks(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllBooks();
        }
        String k = keyword.trim().toLowerCase();
        return store.getBooks().stream()
                .filter(b -> b.getTenTruyen().toLowerCase().contains(k)
                        || b.getTacGia().toLowerCase().contains(k))
                .toList();
    }

    public int getEffectivePrice(int bookId) {
        Book book = getBookById(bookId);
        Optional<FlashSaleItem> fs = store.findFlashSaleByBookId(bookId);
        if (fs.isPresent() && fs.get().isAvailable()) {
            return fs.get().getGiaSale();
        }
        return book.getGiaHienTai();
    }
}
