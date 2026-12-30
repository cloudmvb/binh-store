const Order = require('../models/Order');
const Product = require('../models/Product');
const Review = require('../models/Review');
const vouchers = require('../public/js/vouchers');
const { randomInt } = require('crypto');

// Tạo mã đơn hàng duy nhất dạng BS-YYYYMMDD-XXXX
const generateOrderCode = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `BS-${dateStr}-${randomStr}`;
};

// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Public / Private
exports.createOrder = async (req, res, next) => {
  try {
    const { items, customerInfo, paymentMethod, voucherCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Giỏ hàng của bạn đang trống' });
    }

    if (!customerInfo) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền thông tin người nhận hàng' });
    }

    const { fullName, phone, email, address, note } = customerInfo;

    // Validate họ tên
    if (!fullName || fullName.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Họ và tên người nhận phải có ít nhất 2 ký tự' });
    }

    // Validate số điện thoại (10 chữ số)
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phone || !phoneRegex.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại không hợp lệ. Vui lòng nhập 10 chữ số hợp lệ (ví dụ: 0336245664)',
      });
    }

    // Validate email
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Email không đúng định dạng' });
    }

    // Validate địa chỉ
    if (!address || address.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Địa chỉ nhận hàng cần ghi rõ ràng (tối thiểu 5 ký tự)' });
    }

    const normalizedVoucherCode = voucherCode ? String(voucherCode).trim().toUpperCase() : '';
    const selectedVoucher = normalizedVoucherCode ? vouchers[normalizedVoucherCode] : null;
    if (normalizedVoucherCode && !selectedVoucher) {
      return res.status(400).json({ success: false, message: 'Mã voucher không hợp lệ hoặc đã hết hạn.' });
    }

    // Tính tổng tiền và cập nhật số lượng tồn kho
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId || item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Không tìm thấy sản phẩm mã ${item.productId}` });
      }

      const itemQty = Math.max(1, parseInt(item.quantity, 10));
      totalAmount += product.price * itemQty;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: itemQty,
        image: product.images[0] || '',
      });

      // Tăng soldCount và giảm stockCount
      product.soldCount += itemQty;
      product.stockCount = Math.max(0, product.stockCount - itemQty);
      if (product.stockCount === 0) product.inStock = false;
      await product.save();
    }

    let appliedDiscount = 0;
    if (selectedVoucher && selectedVoucher.type === 'percent') {
      appliedDiscount = Math.round(totalAmount * (selectedVoucher.value / 100));
    } else if (selectedVoucher && selectedVoucher.type === 'fixed') {
      appliedDiscount = Math.min(totalAmount, selectedVoucher.value);
    }
    const finalAmount = Math.max(0, totalAmount - appliedDiscount);

    const order = await Order.create({
      orderCode: generateOrderCode(),
      user: req.user ? req.user._id : null,
      items: orderItems,
      customerInfo: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        note: note ? note.trim() : '',
      },
      paymentMethod: paymentMethod || 'COD',
      voucherCode: normalizedVoucherCode,
      discountAmount: appliedDiscount,
      totalAmount: finalAmount,
    });

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công!',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy lịch sử đơn hàng của người dùng hiện tại
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    const productIds = [...new Set(orders.flatMap(order => order.items.map(item => String(item.product))))];
    const reviews = await Review.find({
      user: req.user._id,
      product: { $in: productIds },
    }).select('product rating comment createdAt');
    const reviewsByProduct = new Map(reviews.map(review => [String(review.product), review]));
    const ordersWithReviews = orders.map(order => {
      const orderData = order.toObject();
      orderData.items = orderData.items.map(item => ({
        ...item,
        review: reviewsByProduct.get(String(item.product)) || null,
      }));
      return orderData;
    });
    res.json({ success: true, count: orders.length, orders: ordersWithReviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Đánh giá sản phẩm trong đơn đã giao và nhận voucher nếu đạt từ 4 sao
// @route   POST /api/orders/:orderId/reviews
// @access  Private
exports.addOrderReview = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { productId, rating, comment } = req.body;
    const numericRating = Number(rating);
    const trimmedComment = typeof comment === 'string' ? comment.trim() : '';

    if (!/^[0-9a-fA-F]{24}$/.test(orderId) || !/^[0-9a-fA-F]{24}$/.test(String(productId || ''))) {
      return res.status(400).json({ success: false, message: 'Đơn hàng hoặc sản phẩm không hợp lệ.' });
    }
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Số sao đánh giá phải từ 1 đến 5.' });
    }
    if (!trimmedComment || trimmedComment.length > 1000) {
      return res.status(400).json({ success: false, message: 'Nhận xét phải có từ 1 đến 1000 ký tự.' });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng của bạn.' });
    }
    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Bạn chỉ có thể đánh giá sau khi đơn hàng được giao thành công.' });
    }

    const orderItem = order.items.find(item => String(item.product) === String(productId));
    if (!orderItem) {
      return res.status(400).json({ success: false, message: 'Sản phẩm không thuộc đơn hàng này.' });
    }

    const existingReview = await Review.findOne({ product: productId, user: req.user._id });
    if (existingReview) {
      return res.status(409).json({ success: false, message: 'Bạn đã đánh giá sản phẩm này rồi.' });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      order: order._id,
      userName: req.user.fullName || 'Khách hàng',
      rating: numericRating,
      comment: trimmedComment,
      isVerifiedBuyer: true,
    });

    const productReviews = await Review.find({ product: productId }).select('rating');
    const averageRating = productReviews.reduce((sum, item) => sum + item.rating, 0) / productReviews.length;
    await Product.findByIdAndUpdate(productId, {
      rating: Number(averageRating.toFixed(1)),
      numReviews: productReviews.length,
    });

    const voucher = numericRating >= 4
      ? Object.entries(vouchers)[randomInt(Object.keys(vouchers).length)]
      : null;

    res.status(201).json({
      success: true,
      message: 'Cảm ơn bạn đã đánh giá sản phẩm.',
      review: {
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      },
      voucher: voucher ? { code: voucher[0], ...voucher[1] } : null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Tra cứu đơn hàng bằng mã đơn hàng (cho cả khách vãng lai)
// @route   GET /api/orders/lookup/:orderCode
// @access  Public
exports.lookupOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderCode: req.params.orderCode });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng với mã này' });
    }
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};
