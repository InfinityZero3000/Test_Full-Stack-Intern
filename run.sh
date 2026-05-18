#!/bin/bash

# Bắt tín hiệu Ctrl+C (SIGINT) để tự động tắt tất cả các container
trap "echo -e '\nBắt tín hiệu dừng, tiến hành tắt tất cả các dịch vụ...'; docker compose down; exit 0" SIGINT SIGTERM

echo "Dọn dẹp các process đang chiếm dụng port 5432, 3001, 5173..."
for port in 5432 3001 5173; do
    pid=$(lsof -t -i:$port 2>/dev/null)
    if [ ! -z "$pid" ]; then
        echo "Kills quá trình đang chạy ở port $port (PID: $pid)..."
        kill -9 $pid
    fi
done

# Dừng môi trường cũ nếu có
echo "Stopping any existing containers..."
docker compose down

# Copy các file .env nếu chưa có
echo "Setting up environment variables..."
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo "Created backend/.env"
fi

if [ ! -f "frontend/.env" ]; then
    cp frontend/.env.example frontend/.env
    echo "Created frontend/.env"
fi

# Build và khởi chạy các service bằng docker-compose trong background
echo "Building and starting containers. This might take a while..."
docker compose up --build -d

# Đợi vài giây để đảm bảo database init xong
echo "Waiting for the database to be ready..."
sleep 5

# Chạy database migrations
echo "Applying database migrations..."
docker compose exec backend alembic upgrade head

# Seed dữ liệu mặc định vào database
echo "Seeding the database..."
docker compose exec backend python seed.py

echo "=========================================================="
echo "SaaS Credits Platform has been started successfully!"
echo "✨ Frontend          : http://localhost:5173"
echo "🚀 Backend API Docs  : http://localhost:3001/docs"
echo "=========================================================="
echo "Đang hiển thị log của dự án. Ấn Ctrl+C để dừng và tắt tất cả dịch vụ."

# Hiển thị log trực tiếp (Ctrl+C ở đây sẽ kích hoạt trap)
docker-compose logs -f
