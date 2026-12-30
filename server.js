const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const ensureAdmin = require('./config/ensureAdmin');
const errorHandler = require('./middlewares/errorHandler');

// Nạp biến môi trường
dotenv.config();

// Khởi tạo Express App
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/contact-messages', require('./routes/contactMessages'));
app.use('/api/admin', require('./routes/admin'));

app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy API ${req.method} ${req.originalUrl}. Hãy khởi động lại máy chủ nếu vừa cập nhật mã nguồn.`,
  });
});

// Phục vụ giao diện tĩnh Frontend (client folder)
// Phục vụ file tĩnh — tắt cache cho JS/CSS để tránh browser phục vụ file cũ đã xoá
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
    }
  }
}));
// Tương thích với đường dẫn ảnh cũ đang được lưu trong dữ liệu sản phẩm.
app.use('/assets/images', express.static(path.join(publicPath, 'images')));
app.use('/uploads', express.static(path.join(publicPath, 'images/uploads')));

// Định tuyến SPA/Fallback về trang chủ nếu không phải API
app.get('*', (req, res, next) => {
  if (req.url.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Middleware xử lý lỗi toàn cục
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  const isConnected = await connectDB();
  if (isConnected) {
    try {
      await ensureAdmin();
    } catch (error) {
      console.error(`[Admin] Không thể chuẩn bị tài khoản quản trị: ${error.message}`);
    }
  }

  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`[Bình Store] Máy chủ đang chạy tại: http://localhost:${PORT}`);
    console.log(`[Bình Store] Giao diện người dùng: http://localhost:${PORT}/index.html`);
    console.log(`[Bình Store] Hệ quản trị Admin:     http://localhost:${PORT}/admin.html`);
    console.log(`====================================================`);
  });
}

startServer();
