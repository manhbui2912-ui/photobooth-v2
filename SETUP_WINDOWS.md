# Hướng dẫn thiết lập dự án trên máy Windows

Tài liệu này hướng dẫn bạn cách cài đặt và chạy dự án này trên môi trường Windows cục bộ.

## 1. Yêu cầu hệ thống
Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt các công cụ sau:
- **Node.js**: Phiên bản 20 trở lên. (Tải tại [nodejs.org](https://nodejs.org/))
- **PostgreSQL**: Phiên bản 15 trở lên. (Tải tại [postgresql.org](https://www.postgresql.org/download/windows/))
- **Git**: Để tải mã nguồn. (Tải tại [git-scm.com](https://git-scm.com/))

## 2. Cài đặt PostgreSQL
1. Chạy trình cài đặt PostgreSQL.
2. Trong quá trình cài đặt, hãy ghi nhớ mật khẩu của người dùng `postgres`.
3. Sau khi cài đặt, mở **pgAdmin 4** hoặc **SQL Shell (psql)**.
4. Tạo một cơ sở dữ liệu mới cho dự án:
   ```sql
   CREATE DATABASE photobooth_db;
   ```

## 3. Tải mã nguồn và cài đặt thư viện
1. Mở Command Prompt hoặc PowerShell.
2. Di chuyển đến thư mục bạn muốn lưu dự án:
   ```bash
   cd path/to/your/projects
   ```
3. Tải mã nguồn (nếu bạn đã có mã nguồn trên máy, bỏ qua bước này).
4. Di chuyển vào thư mục dự án:
   ```bash
   cd rest-express
   ```
5. Cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```

## 4. Cấu hình biến môi trường
Tạo một tệp tin tên là `.env` ở thư mục gốc của dự án và thêm nội dung sau:

```env
DATABASE_URL=postgresql://postgres:MAT_KHAU_CUA_BAN@localhost:5432/photobooth_db
NODE_ENV=development
SESSION_SECRET=your_secret_key_here
```
*Thay thế `MAT_KHAU_CUA_BAN` bằng mật khẩu PostgreSQL bạn đã thiết lập.*

## 5. Khởi tạo cơ sở dữ liệu
Chạy lệnh sau để tạo các bảng trong cơ sở dữ liệu:
```bash
npm run db:push
```

## 6. Chạy ứng dụng
Để chạy ứng dụng ở chế độ phát triển:
```bash
npm run dev
```

Sau khi chạy lệnh, ứng dụng sẽ khả dụng tại:
- Frontend & Backend: [http://localhost:5000](http://localhost:5000)

## 7. Các lệnh hữu ích
- `npm run build`: Xây dựng dự án cho môi trường sản xuất.
- `npm run start`: Chạy dự án sau khi đã build.
- `npm run check`: Kiểm tra lỗi TypeScript.

## Lưu ý về SQL
Dự án sử dụng **Drizzle ORM** để tương tác với PostgreSQL. Mọi thay đổi về cấu trúc dữ liệu nên được thực hiện trong tệp `shared/schema.ts`, sau đó chạy `npm run db:push` để cập nhật cơ sở dữ liệu.
