const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getCustomers,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  deleteProductImage,
  getEmployees,
  createEmployee,
  deleteEmployee,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/auth');
const { adminOnly, productManagerOnly } = require('../middlewares/role');

// Lưu ảnh tải lên trong public/images/uploads.
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../public/images/uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'prod-' + uniqueSuffix + (ext || '.jpg'));
  },
});


const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp|gif|svg/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype || extname) {
      return cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận định dạng file ảnh (jpg, png, webp...)'));
    }
  },
});

// Tất cả route admin yêu cầu đăng nhập và có role admin
router.use(protect);

router.get('/stats', adminOnly, getDashboardStats);
router.get('/orders', adminOnly, getAllOrders);
router.put('/orders/:id/status', adminOnly, updateOrderStatus);
router.get('/customers', adminOnly, getCustomers);
router.get('/employees', adminOnly, getEmployees);
router.post('/employees', adminOnly, createEmployee);
router.delete('/employees/:id', adminOnly, deleteEmployee);
router.post('/products', productManagerOnly, createProduct);
router.put('/products/:id', productManagerOnly, updateProduct);
router.delete('/products/:id', productManagerOnly, deleteProduct);
router.post('/upload', productManagerOnly, upload.any(), uploadProductImage);
router.post('/delete-image', productManagerOnly, deleteProductImage);

module.exports = router;
