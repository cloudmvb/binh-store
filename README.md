# Bình Store — Nền tảng Thương mại Điện tử Mô hình Lắp ráp & Hệ Quản trị Admin

Ứng dụng Web **Full-stack E-Commerce** chuyên phân phối đồ chơi mô hình lắp ráp, được xây dựng theo kiến trúc **MVC / RESTful API** với **Node.js, Express.js, MongoDB (Mongoose)**, phân quyền bảo mật **JWT + Role-Based Access Control (RBAC)** và giao diện chuẩn **GRIMMS Design System**.

![Sơ đồ điều hướng khách hàng Bình Store](Hinh_2_6_so_do_dieu_huong_khach_hang_v2.svg)

---

## Tính năng Chính

### 1. Phân hệ Khách hàng (Storefront)
- Duyệt danh mục sản phẩm, tìm kiếm, lọc theo chủ đề/mức giá và xem chi tiết thông số mô hình, đánh giá khách hàng (`index.html`, `category.html`, `product.html`).
- Quản lý giỏ hàng, đặt hàng & thanh toán trực tuyến (`cart.html`, `checkout.html`).
- Đăng ký, đăng nhập xác thực **JWT**, quản lý hồ sơ cá nhân, theo dõi tiến độ đơn hàng và gửi phản hồi/liên hệ hỗ trợ (`login.html`, `register.html`, `account.html`, `contact.html`).

### 2. Phân hệ Quản trị & Nhân viên (`admin.html`, `staff-messages.html`)
- **Phân quyền theo vai trò (RBAC):** Tách biệt quyền hạn giữa `admin`, `employee` và `customer` qua middleware xác thực `auth.js` & `role.js`.
- **Quản lý Sản phẩm & Danh mục:** Thêm/sửa/xóa sản phẩm, tải ảnh trực tiếp (`multer`), quản lý tồn kho và trạng thái hiển thị.
- **Quản lý Đơn hàng & Khách hàng:** Duyệt đơn, cập nhật trạng thái giao vận – thanh toán, thống kê doanh thu và xử lý tin nhắn chăm sóc khách hàng.
- **Khởi tạo dữ liệu mẫu tự động:** Bộ script seed đầy đủ danh mục, sản phẩm, nhân viên, khách hàng, đơn hàng và đánh giá phục vụ kiểm thử nhanh.

---

## Công nghệ Sử dụng (Tech Stack)

- **Backend:** Node.js, Express.js (`^4.19`), RESTful API Architecture
- **Cơ sở dữ liệu:** MongoDB & Mongoose ODM (`^8.3`) — 6 Models (`User`, `Product`, `Category`, `Order`, `Review`, `ContactMessage`)
- **Bảo mật & Xác thực:** JSON Web Token (`jsonwebtoken`), mã hóa mật khẩu `bcryptjs`, phân quyền RBAC Middleware, xử lý lỗi tập trung (`errorHandler.js`)
- **Frontend:** HTML5, CSS3 (GRIMMS Design System), Vanilla JavaScript Fetch REST API

---

## Hướng dẫn Cài đặt & Khởi chạy

```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo file cấu hình môi trường .env từ mẫu .env.example
cp .env.example .env

# 3. (Tùy chọn) Khởi tạo dữ liệu mẫu vào MongoDB
npm run seed

# 4. Chạy máy chủ (mặc định tại http://localhost:5000)
npm start
```

- **Trang chủ khách hàng:** `http://localhost:5000/index.html`
- **Trang quản trị Admin:** `http://localhost:5000/admin.html`

---

## Danh mục Nhóm REST API Chính

| Endpoint Prefix | Chức năng chính |
| :--- | :--- |
| `/api/auth` | Đăng ký, đăng nhập, cấp phát JWT & lấy thông tin phiên người dùng |
| `/api/products` | Truy vấn danh sách, lọc, tìm kiếm, đánh giá & CRUD sản phẩm |
| `/api/categories` | Quản lý danh mục phân loại mô hình |
| `/api/orders` | Tạo đơn đặt hàng, tra cứu lịch sử đơn & cập nhật trạng thái xử lý |
| `/api/contact-messages` | Gửi yêu cầu hỗ trợ khách hàng & phản hồi từ nhân viên |
| `/api/admin` | Thống kê tổng quan Dashboard, quản lý tài khoản nhân sự & khách hàng |

---

**Tác giả:** Mai Văn Bình — Viện Công nghệ thông tin, Trường Đại học Tài chính – Ngân hàng Hà Nội (FBU).
