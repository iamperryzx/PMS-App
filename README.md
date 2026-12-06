# PMS Enterprise Pro

PMS Enterprise Pro là ứng dụng desktop hỗ trợ quản lý hoạt động khách sạn, được xây dựng bằng Electron. Ứng dụng có giao diện tiếng Việt và đồng bộ dữ liệu theo cơ sở trên cloud.

## Tải và cài đặt

1. Mở [GitHub Releases](https://github.com/iamperryzx/PMS-App/releases/latest).
2. Tải file cài đặt Windows mới nhất có tên dạng `PMS-Enterprise-Setup-<phiên-bản>.exe`.
3. Chạy file vừa tải và làm theo hướng dẫn cài đặt.
4. Mở ứng dụng, đăng nhập bằng tài khoản được cấp và chọn cơ sở cần quản lý.

Ứng dụng cần kết nối Internet để đăng nhập và đồng bộ dữ liệu cloud.

## Tính năng

- Sơ đồ phòng, theo dõi tình trạng lưu trú và thao tác nhận/trả phòng.
- Quản lý hạng phòng, giá theo khung giờ và danh sách phòng.
- Quản lý kho hàng, hóa đơn và lịch sử giao dịch.
- Báo cáo doanh thu, sổ thu/chi và bộ lọc thời gian.
- Quản lý nhiều cơ sở và tài khoản nhân viên theo quyền được cấp.
- Cập nhật ứng dụng từ GitHub Releases; có thể kiểm tra cập nhật trong ứng dụng.

## Cập nhật ứng dụng

Ứng dụng đã cài đặt tự kiểm tra phiên bản mới sau khi khởi động và định kỳ. Người dùng cũng có thể chọn **Kiểm tra cập nhật** trong ứng dụng. Khi có bản mới, làm theo thông báo để tải và cài đặt.

## Dành cho nhà phát triển

Yêu cầu: Node.js và npm. Workflow phát hành trên GitHub Actions sử dụng Node.js 24.

```bash
git clone https://github.com/iamperryzx/PMS-App.git
cd PMS-App
npm ci
npm start
```

Tạo bộ cài Windows:

```bash
# Bộ cài NSIS
npm run dist:win:installer

# Bộ cài NSIS và bản portable
npm run dist:win
```

Các file build được tạo trong thư mục `release/`. Cập nhật chỉ hoạt động trong bản ứng dụng đã cài đặt; khi chạy bằng `npm start`, chức năng cập nhật bị tắt.

## Cơ sở dữ liệu

Các script SQL dành cho quản trị viên backend Supabase:

1. [`supabase-setup.sql`](./supabase-setup.sql)
2. [`supabase-username-migration.sql`](./supabase-username-migration.sql)
3. [`supabase-staff-management-migration.sql`](./supabase-staff-management-migration.sql)

Chỉ chạy các script này khi thiết lập hoặc cập nhật backend theo hướng dẫn ghi trong từng file. Người dùng cài ứng dụng không cần chạy SQL. Mã khởi tạo chủ sở hữu được tạo trong quá trình thiết lập cần được giữ riêng tư cho đến khi kích hoạt tài khoản chủ sở hữu đầu tiên.

## Báo lỗi

Nếu gặp lỗi, hãy tạo [GitHub Issue](https://github.com/iamperryzx/PMS-App/issues) và mô tả các bước để tái hiện lỗi. Không đăng mật khẩu, mã khởi tạo, token hoặc dữ liệu khách hàng trong issue.
