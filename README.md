# CreditFlow — SaaS Credits Platform

> Nền tảng SaaS demo quản lý credits: đăng ký tài khoản, mua gói credits qua mock payment, mở khóa tính năng và theo dõi lịch sử giao dịch.

---

## Mục lục

- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Tính năng](#tính-năng)
- [Kiến trúc](#kiến-trúc)
- [Database Schema](#database-schema)
- [Chạy với Docker](#chạy-với-docker)
- [Chạy Backend Local](#chạy-backend-local)
- [Tài khoản demo](#tài-khoản-demo)
- [API Docs](#api-docs)

---

## Screenshots

### Dashboard
![Dashboard](frontend/public/dashboard-page.png)

### Pricing — Mua Credits
![Pricing](frontend/public/pricing-page.png)

---

## Tech Stack

| Layer | Công nghệ |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | FastAPI (Python), SQLAlchemy, Alembic |
| Database | PostgreSQL |
| Auth | JWT (Bearer token) |
| DevOps | Docker, Docker Compose |

---

## Tính năng

- **Xác thực** — Đăng ký, đăng nhập, JWT protected routes
- **Pricing** — Xem và mua gói credits (Free / Starter / Creator / Business)
- **Mock Payment** — Giả lập thanh toán, idempotency key chống mua trùng
- **Mở khóa Feature** — Feature tự động unlock sau khi mua gói tương ứng
- **Dashboard** — Xem số dư credits, lịch sử giao dịch, credit logs
- **Admin** — Quản lý packages, features, xem toàn bộ transactions
- **RBAC** — Phân quyền theo Role (admin / user) và Feature permission

---

## Kiến trúc

```
Browser (React)
    │
    ▼
FastAPI Backend  ──►  PostgreSQL
    │
    └── JWT Auth
    └── Role Guard
    └── Feature Guard
    └── Mock Payment Service
```

Mỗi service chạy trong container Docker riêng biệt, giao tiếp qua internal network.

---

## Database Schema

```
users ──── credit_logs
  │
  ├──── transactions ──── packages ──── package_features ──── features
  │
  └──── user_features ──── features
```

| Bảng | Mô tả |
|---|---|
| `users` | Tài khoản, role, số dư credits |
| `packages` | Gói credits (giá, số credits, trạng thái) |
| `features` | Danh sách tính năng hệ thống |
| `package_features` | Quan hệ n-n: gói ↔ tính năng |
| `transactions` | Lịch sử thanh toán (immutable) |
| `user_features` | Tính năng đã unlock của từng user |
| `credit_logs` | Audit log biến động số dư credits |

---

## Chạy với Docker

**Yêu cầu:** Docker Desktop đang chạy.

```bash
# 1. Clone repo
git clone <repo-url>
cd Test_Full-Stack-Intern

# 2. (Tuỳ chọn) Copy env nếu muốn tuỳ chỉnh
cp backend/.env.example backend/.env

# 3. Build và khởi chạy
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |

Dừng hệ thống:
```bash
docker-compose down
```

---

## Chạy Backend Local

Dùng khi phát triển backend mà không cần Docker.

```bash
cd backend
cp .env.example .env          # cấu hình DATABASE_URL trỏ về Postgres local

alembic upgrade head          # tạo schema + indexes
python3 seed.py               # seed dữ liệu mẫu (packages, features, admin)

uvicorn app.main:app --reload --port 3001
```

Các lệnh Alembic hữu ích:

```bash
alembic current               # xem migration hiện tại
alembic history               # xem toàn bộ lịch sử migration
alembic downgrade -1          # rollback 1 bước
```

> `seed.py` chỉ insert dữ liệu mặc định, không tự tạo bảng — phải chạy `alembic upgrade head` trước.

---

## Tài khoản demo

Sau khi seed, hệ thống có sẵn các tài khoản:

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | password123 |
| User | user@example.com | password123 |

---

## API Docs

Swagger UI tự động sinh từ FastAPI:

```
http://localhost:8000/docs
```

Các nhóm endpoint chính:

```
POST  /auth/register
POST  /auth/login
GET   /auth/me

GET   /packages
POST  /credits/purchase
GET   /credits/balance
GET   /credits/logs

GET   /transactions/me
GET   /users/me/features

POST  /admin/packages
PATCH /admin/packages/:id
GET   /admin/transactions
```
