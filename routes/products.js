const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductDetail,
  getRecommendations,
  getFeaturedProducts,
  getProductsForCategoryTabs,
  addReview,
  checkCanReview,
} = require('../controllers/productController');

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware xác thực danh tính nếu client gửi kèm token
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'binhstore_secret_jwt_key_2026');
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {
      req.user = null;
    }
  }
  next();
};

router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category-tabs', getProductsForCategoryTabs);
router.get('/:id/recommendations', getRecommendations); // BẮT BUỘC: 5 sản phẩm đề xuất
router.get('/:id/can-review', optionalAuth, checkCanReview);
router.get('/:identifier', getProductDetail);
router.post('/:id/reviews', optionalAuth, addReview);

module.exports = router;
