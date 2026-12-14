package com.mangastore.controller;

import com.mangastore.model.User;
import com.mangastore.repository.InMemoryStore;

/**
 * Controller xử lý xác thực tài khoản (Đăng nhập, Đăng ký, Chuyển vai trò).
 */
public class AuthController {
    private final InMemoryStore store;

    public AuthController(InMemoryStore store) {
        this.store = store;
    }

    public User login(String usernameOrEmail, String password) {
        if (usernameOrEmail == null || usernameOrEmail.isBlank() || password == null || password.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu");
        }
        String key = usernameOrEmail.trim().toLowerCase();
        return store.getUsers().stream()
                .filter(u -> (u.getTenDangNhap().equalsIgnoreCase(key) || u.getEmail().equalsIgnoreCase(key))
                        && u.getMatKhauHash().equals(password)
                        && "HOAT_DONG".equals(u.getTrangThai()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Tên đăng nhập/Email hoặc mật khẩu không chính xác"));
    }

    public User register(String fullName, String email, String phone, String username, String password, String address) {
        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Họ tên không được để trống");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Email không hợp lệ");
        }
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Tên đăng nhập không được để trống");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có tối thiểu 6 ký tự");
        }

        String normalizedUser = username.trim().toLowerCase();
        String normalizedEmail = email.trim().toLowerCase();

        boolean duplicateUsername = store.getUsers().stream()
                .anyMatch(u -> u.getTenDangNhap().equalsIgnoreCase(normalizedUser));
        if (duplicateUsername) {
            throw new IllegalStateException("Tên đăng nhập này đã có người sử dụng");
        }

        boolean duplicateEmail = store.getUsers().stream()
                .anyMatch(u -> u.getEmail().equalsIgnoreCase(normalizedEmail));
        if (duplicateEmail) {
            throw new IllegalStateException("Email này đã được đăng ký tài khoản");
        }

        User newUser = new User(
                store.nextUserId(),
                normalizedUser,
                normalizedEmail,
                password,
                fullName.trim(),
                phone != null ? phone.trim() : "",
                (address != null && !address.isBlank()) ? address.trim() : "Chưa cập nhật",
                "KHACH_HANG",
                0
        );
        store.getUsers().add(newUser);
        return newUser;
    }

    public User findById(int userId) {
        return store.getUsers().stream()
                .filter(u -> u.getNguoiDungId() == userId)
                .findFirst()
                .orElse(null);
    }
}
