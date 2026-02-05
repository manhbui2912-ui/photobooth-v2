# Hướng Dẫn Cài Đặt PhotoBooth Online Trên Windows

Hướng dẫn chi tiết để deploy ứng dụng PhotoBooth Online trên máy tính Windows.

## Mục Lục

1. [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
2. [Cài Đặt Môi Trường](#cài-đặt-môi-trường)
3. [Tải Mã Nguồn](#tải-mã-nguồn)
4. [Cài Đặt Dependencies](#cài-đặt-dependencies)
5. [Cấu Hình Database](#cấu-hình-database)
6. [Cấu Hình Biến Môi Trường](#cấu-hình-biến-môi-trường)
7. [Chạy Ứng Dụng](#chạy-ứng-dụng)
8. [Build Production](#build-production)
9. [Deploy với PM2](#deploy-với-pm2)
10. [Khắc Phục Sự Cố](#khắc-phục-sự-cố)

---

## Yêu Cầu Hệ Thống

- **Windows 10/11** (64-bit)
- **RAM**: Tối thiểu 4GB, khuyến nghị 8GB
- **Ổ cứng**: Tối thiểu 2GB trống
- **Kết nối Internet** (để cài đặt packages)

---

## Cài Đặt Môi Trường

### 1. Cài Đặt Node.js

1. Truy cập: https://nodejs.org/
2. Tải phiên bản **LTS** (khuyến nghị v20.x trở lên)
3. Chạy file cài đặt, chọn các tùy chọn mặc định
4. Kiểm tra cài đặt thành công:

```powershell
# Mở PowerShell hoặc Command Prompt
node --version
# Kết quả mong đợi: v20.x.x

npm --version
# Kết quả mong đợi: 10.x.x
```

### 2. Cài Đặt Git

1. Truy cập: https://git-scm.com/download/win
2. Tải và cài đặt với tùy chọn mặc định
3. Kiểm tra:

```powershell
git --version
# Kết quả mong đợi: git version 2.x.x
```

### 3. Cài Đặt PostgreSQL (Tùy chọn)

Nếu bạn muốn sử dụng database PostgreSQL:

1. Truy cập: https://www.postgresql.org/download/windows/
2. Tải và cài đặt PostgreSQL 15 hoặc mới hơn
3. Ghi nhớ mật khẩu cho user `postgres` trong quá trình cài đặt
4. Mở pgAdmin 4 (được cài kèm) để quản lý database

**Lưu ý**: Ứng dụng có thể chạy mà không cần PostgreSQL vì sử dụng lưu trữ file JSON cho frames và settings.

---

## Tải Mã Nguồn

### Cách 1: Clone từ Git Repository

```powershell
# Di chuyển đến thư mục muốn lưu project
cd C:\Projects

# Clone repository
git clone <URL_REPOSITORY> photobooth-online
cd photobooth-online
```

### Cách 2: Tải file ZIP

1. Tải file ZIP từ repository
2. Giải nén vào thư mục `C:\Projects\photobooth-online`
3. Mở PowerShell và di chuyển đến thư mục:

```powershell
cd C:\Projects\photobooth-online
```

---

## Cài Đặt Dependencies

```powershell
# Cài đặt tất cả packages
npm install

# Nếu gặp lỗi, thử:
npm install --legacy-peer-deps
```

Quá trình này có thể mất 2-5 phút tùy thuộc vào tốc độ mạng.

---

## Cấu Hình Database

### Tùy Chọn 1: Sử Dụng File JSON (Mặc định)

Ứng dụng đã được cấu hình để lưu trữ dữ liệu trong thư mục `/data`:
- `data/frames.json` - Lưu thông tin khung ảnh
- `data/topics.json` - Lưu danh mục
- `data/settings.json` - Lưu cài đặt website

Không cần cấu hình thêm.

### Tùy Chọn 2: Sử Dụng PostgreSQL

1. Mở pgAdmin 4
2. Tạo database mới tên `photobooth`
3. Cấu hình connection string trong file `.env` (xem phần tiếp theo)

---

## Cấu Hình Biến Môi Trường

### 1. Tạo file `.env`

Tạo file `.env` trong thư mục gốc của project:

```powershell
# Tạo file .env
New-Item -Path ".env" -ItemType File
```

### 2. Thêm nội dung vào file `.env`

Mở file `.env` bằng Notepad hoặc VS Code và thêm:

```env
# Cổng server (mặc định 5000)
PORT=5000

# Session Secret - Thay đổi chuỗi này thành chuỗi ngẫu nhiên của bạn
SESSION_SECRET=your-super-secret-session-key-change-this

# Admin Key - Dùng để đăng nhập Admin Dashboard
ADMIN_KEY=your-admin-password-here

# Database (nếu sử dụng PostgreSQL)
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/photobooth

# Environment
NODE_ENV=production
```

**Quan trọng**: 
- Thay `your-super-secret-session-key-change-this` bằng chuỗi ngẫu nhiên dài
- Thay `your-admin-password-here` bằng mật khẩu admin bạn muốn sử dụng

---

## Chạy Ứng Dụng

### Chế Độ Development (Phát triển)

```powershell
npm run dev
```

Ứng dụng sẽ chạy tại: http://localhost:5000

### Chế Độ Production

```powershell
# Build ứng dụng
npm run build

# Chạy production server
npm start
```

---

## Build Production

### 1. Build Frontend và Backend

```powershell
npm run build
```

Lệnh này sẽ:
- Build React frontend vào thư mục `dist/public`
- Compile TypeScript server vào `dist/index.cjs`

### 2. Kiểm tra build

```powershell
# Kiểm tra thư mục dist đã được tạo
dir dist
```

Bạn sẽ thấy:
```
dist/
├── index.cjs      # Server đã compile
└── public/        # Frontend đã build
    ├── index.html
    ├── assets/
    └── ...
```

---

## Deploy với PM2

PM2 giúp ứng dụng chạy liên tục và tự động khởi động lại khi lỗi.

### 1. Cài đặt PM2

```powershell
npm install -g pm2
```

### 2. Khởi động ứng dụng với PM2

```powershell
# Chạy ứng dụng
pm2 start dist/index.cjs --name "photobooth"

# Xem trạng thái
pm2 status

# Xem logs
pm2 logs photobooth

# Dừng ứng dụng
pm2 stop photobooth

# Khởi động lại
pm2 restart photobooth
```

### 3. Tự động khởi động khi Windows boot

```powershell
# Lưu cấu hình PM2
pm2 save

# Tạo startup script
pm2 startup
```

---

## Cấu Trúc Thư Mục Quan Trọng

```
photobooth-online/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Các trang
│   │   └── assets/         # Hình ảnh, fonts
│   └── index.html
├── server/                 # Backend Express
│   ├── index.ts            # Entry point
│   ├── routes.ts           # API routes
│   └── frames.ts           # Frame management API
├── shared/                 # Code dùng chung
│   └── schema.ts           # TypeScript types
├── data/                   # Dữ liệu JSON
│   ├── frames.json
│   ├── topics.json
│   └── settings.json
├── public/                 # Static files
│   └── frames/             # Uploaded frame images
├── dist/                   # Build output
├── .env                    # Environment variables
└── package.json
```

---

## Khắc Phục Sự Cố

### Lỗi: "npm is not recognized"

**Nguyên nhân**: Node.js chưa được thêm vào PATH

**Giải pháp**:
1. Mở System Properties > Advanced > Environment Variables
2. Thêm đường dẫn Node.js vào PATH (thường là `C:\Program Files\nodejs`)
3. Khởi động lại PowerShell

### Lỗi: "EACCES permission denied"

**Giải pháp**:
```powershell
# Chạy PowerShell với quyền Administrator
# Click chuột phải vào PowerShell > Run as Administrator
```

### Lỗi: Port 5000 đang được sử dụng

**Giải pháp**:
```powershell
# Tìm process đang dùng port 5000
netstat -ano | findstr :5000

# Kill process (thay PID bằng số tìm được)
taskkill /PID <PID> /F

# Hoặc đổi port trong file .env
PORT=3000
```

### Lỗi: Không thể upload frame

**Nguyên nhân**: Thư mục `public/frames` chưa tồn tại hoặc không có quyền ghi

**Giải pháp**:
```powershell
# Tạo thư mục
mkdir public\frames

# Kiểm tra quyền ghi
icacls public\frames
```

### Lỗi: Camera không hoạt động

**Nguyên nhân**: Browser cần HTTPS để truy cập camera (trừ localhost)

**Giải pháp**:
- Khi chạy local, sử dụng `http://localhost:5000`
- Khi deploy public, cần cấu hình HTTPS (sử dụng Nginx + Let's Encrypt)

### Lỗi: Admin Dashboard không đăng nhập được

**Kiểm tra**:
1. Đảm bảo `ADMIN_KEY` đã được set trong file `.env`
2. Khởi động lại server sau khi thay đổi `.env`
3. Kiểm tra rate limiting (chờ 1 phút nếu nhập sai quá 5 lần)

---

## Cấu Hình Nâng Cao

### Sử Dụng Nginx làm Reverse Proxy

Nếu bạn muốn deploy public với domain:

1. Cài đặt Nginx for Windows
2. Cấu hình file `nginx.conf`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Cấu Hình HTTPS với Let's Encrypt

Để camera hoạt động trên domain public, bạn cần HTTPS:

1. Cài đặt Certbot
2. Chạy: `certbot --nginx -d your-domain.com`

---

## Hỗ Trợ

Nếu gặp vấn đề:
1. Kiểm tra logs: `pm2 logs photobooth`
2. Kiểm tra console browser (F12 > Console)
3. Đảm bảo tất cả dependencies đã được cài đặt đúng

---

## Tóm Tắt Các Lệnh Quan Trọng

```powershell
# Cài đặt
npm install

# Chạy development
npm run dev

# Build production
npm run build

# Chạy production
npm start

# PM2 commands
pm2 start dist/index.cjs --name "photobooth"
pm2 status
pm2 logs photobooth
pm2 restart photobooth
pm2 stop photobooth
```

---

*Cập nhật lần cuối: Tháng 2, 2026*
