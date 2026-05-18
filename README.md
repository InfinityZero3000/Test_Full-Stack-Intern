# SaaS Credits Platform

Một module hệ thống web SaaS demo cho phép người dùng đăng ký, mua các gói credits qua giả lập thanh toán, xem lịch sử giao dịch và mở khóa các tính năng tuỳ theo gói đã mua.

## Tech Stack

- **Frontend**: ReactJS (Vite, TypeScript), Tailwind CSS (Dự kiến)
- **Backend**: FastAPI (Python), SQLAlchemy, Alembic
- **Database**: PostgreSQL
- **DevOps**: Docker, Docker Compose

## Tính năng chính

- **Xác thực**: Đăng ký, đăng nhập JWT.
- **Quản lý Package**: Hiển thị các gói credits đang hoạt động.
- **Mua Credits (Mock Payment)**: Giả lập thanh toán mua credits an toàn thông qua Database Transaction, xử lý Idempotency Key.
- **Mở khóa Feature**: Tính năng tự động được mở dựa trên gói credits.
- **Lịch sử giao dịch**: Lưu trữ audit tables cho Transactions và Credit Logs.
- **Kiểm soát truy cập (RBAC / Feature-based)**: Phân quyền API theo Role và kiểm tra quyền sử dụng Feature.

## Kiến trúc tổng quan

Mô hình Client-Server:
`Frontend (React)` <--> `Backend API (FastAPI)` <--> `Database (PostgreSQL)`
- Hệ thống chạy hoàn toàn biệt lập và độc lập trong các container Docker rêng biệt.

## Database Schema Overview

Bao gồm các bảng chính:
- `users`: Quản lý tài khoản và số dư credits hiện tại.
- `packages`: Các gói credits có sẵn.
- `features`: Danh sách các tính năng của hệ thống.
- `package_features`: Quan hệ n-n giữa gói và tính năng.
- `transactions`: Lịch sử giao dịch thanh toán mua gói.
- `user_features`: Danh sách quyền truy cập tính năng của user.
- `credit_logs`: Audit log ghi nhận biến động số dư credits.

## Hướng dẫn cài đặt & Chạy dự án (Local)

Dự án đã được cấu hình sẵn với Docker Compose.

**Yêu cầu môi trường:** Cài đặt sẵn Docker và Docker Compose.

1. **Clone repository:**
   ```bash
   git clone <repo-url>
   cd Test_Full-Stack-Intern
   ```

2. **Cấu hình biến môi trường:**
   Hệ thống có sẵn các file `.env.example`. Hãy copy thành `.env` nếu cần tinh chỉnh:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Khởi chạy bằng Docker Compose:**
   ```bash
   docker-compose up --build
   ```

- **Frontend** sẽ chạy tại: `http://localhost:5173`
- **Backend API** sẽ chạy tại: `http://localhost:8000`
- **Swagger API Docs**: `http://localhost:8000/docs`

## Chạy backend local

Khi chạy backend ngoài Docker, hãy áp dụng migration trước rồi mới seed dữ liệu mẫu:

```bash
cd backend
cp .env.example .env
alembic upgrade head
python3 seed.py
uvicorn app.main:app --reload --port 3001
```

Các lệnh hữu ích:

```bash
alembic current
alembic history
alembic downgrade -1
```

`alembic upgrade head` tạo schema và indexes. `seed.py` chỉ thêm dữ liệu mặc định, không tự tạo bảng nữa.
