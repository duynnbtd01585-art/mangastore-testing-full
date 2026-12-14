@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo ========================================================
echo   KHỞI ĐỘNG HỆ THỐNG WEBSITE BÁN TRUYỆN GIẤY (NHÓM 11)
echo   Backend: Node.js Express + Microsoft SQL Server
echo ========================================================
if not exist "node_modules" (
    echo Đang cài đặt thư viện Node.js lần đầu...
    call npm install
)
echo Đang mở trình duyệt tại địa chỉ http://localhost:8080 ...
echo Nhấn Ctrl+C để dừng máy chủ web.
echo ========================================================
start http://localhost:8080
node server.js
pause
