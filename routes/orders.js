const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, addOrderReview, lookupOrder } = require('../controllers/orderController');
const { protect } = require('../middlewares/auth');

router.post('/', (req, res, next) => {
  // Cho phép cả khách có token và khách vãng lai (nếu có header token thì decode)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
}, createOrder);

router.get('/my-orders', protect, getMyOrders);
router.post('/:orderId/reviews', protect, addOrderReview);
router.get('/lookup/:orderCode', lookupOrder);

module.exports = router;
