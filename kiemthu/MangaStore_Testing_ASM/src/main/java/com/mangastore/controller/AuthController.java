package com.mangastore.controller;

import com.mangastore.model.User;
import com.mangastore.repository.InMemoryStore;

/**
 * Controller xử lý Đăng nhập & Đăng ký tài khoản (tương ứng module Auth trong app.js).
 */
public class AuthController {

    private final InMemoryStore store;

    public AuthController(InMemoryStore store) {
        this.store = store;
    }

    public User login(String usernameOrEmail, String password) {
        if (usernameOrEmail == null || usernameOrEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Tên đăng nhập hoặc email không được để trống");
        }
        if (password == null || password.isEmpty()) {
            throw new IllegalArgumentException("Mật khẩu không được để trống");
        }

        String key = usernameOrEmail.trim().toLowerCase();
        User user = store.getUsers().stream()
                .filter(u -> u.getTenDangNhap().equalsIgnoreCase(key)
                        || (u.getEmail() != null && u.getEmail().equalsIgnoreCase(key)))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không đúng"));

        if (!user.getMatKhauHash().equals(password)) {
            throw new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không đúng");
        }
        if ("KHOA".equalsIgnoreCase(user.getTrangThai())) {
            throw new IllegalStateException("Tài khoản đã bị khóa");
        }
        return user;
    }

    public User register(String fullName, String email, String phone,
                         String username, String password, String address) {
        if (fullName == null || fullName.trim().isEmpty()) {
            throw new IllegalArgumentException("Họ tên không được để trống");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Email không hợp lệ");
        }
        if (username == null || username.trim().length() < 3) {
            throw new IllegalArgumentException("Tên đăng nhập phải có ít nhất 3 ký tự");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có ít nhất 6 ký tự");
        }

        String trimmedUser = username.trim();
        String trimmedEmail = email.trim();

        boolean usernameExists = store.getUsers().stream()
                .anyMatch(u -> u.getTenDangNhap().equalsIgnoreCase(trimmedUser));
        if (usernameExists) {
            throw new IllegalStateException("Tên đăng nhập đã tồn tại");
        }

        boolean emailExists = store.getUsers().stream()
                .anyMatch(u -> u.getEmail().equalsIgnoreCase(trimmedEmail));
        if (emailExists) {
            throw new IllegalStateException("Email đã được sử dụng");
        }

        User newUser = new User(
                store.generateUserId(),
                trimmedUser,
                trimmedEmail,
                password,
                fullName.trim(),
                phone == null ? "" : phone.trim(),
                address == null ? "" : address.trim(),
                "KHACH_HANG",
                0
        );
        store.getUsers().add(newUser);
        return newUser;
    }

    public User findById(int userId) {
        return store.findUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng #" + userId));
    }
}
