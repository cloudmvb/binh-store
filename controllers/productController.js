const Product = require('../models/Product');
const Review = require('../models/Review');
const Order = require('../models/Order');

// @desc    Lấy danh sách sản phẩm có lọc, phân trang, sắp xếp
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const { category, age, minPrice, maxPrice, search, sort, page = 1, limit = 12 } = req.query;

    const query = {};

    if (category && category !== 'all') {
      query.categorySlug = category;
    }

    if (age && age !== 'all') {
      query.ageRange = age;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { categoryName: { $regex: search, $options: 'i' } },
      ];
    }

    // Sắp xếp
    let sortOption = { createdAt: -1 }; // Mặc định mới nhất
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'sold_desc') sortOption = { soldCount: -1 };
    if (sort === 'rating_desc') sortOption = { rating: -1 };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy chi tiết 1 sản phẩm theo ID hoặc Slug
// @route   GET /api/products/:identifier
// @access  Public
exports.getProductDetail = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    let product;

    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(identifier);
    } else {
      product = await Product.findOne({ slug: identifier });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      product,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    BẮT BUỘC: Lấy 5 sản phẩm đề xuất (Có thể bạn cũng thích)
// @route   GET /api/products/:id/recommendations
// @access  Public
// Logic: lấy 5 sản phẩm khác cùng category -> cùng độ tuổi -> soldCount giảm dần, loại trừ chính sản phẩm. Bù bằng isFeatured nếu thiếu.
exports.getRecommendations = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentProduct = await Product.findById(id);

    if (!currentProduct) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm mục tiêu' });
    }

    // Chọn ngẫu nhiên tối đa 5 sản phẩm khác sản phẩm hiện tại.
    const result = await Product.aggregate([
      { $match: { _id: { $ne: currentProduct._id } } },
      { $sample: { size: 5 } },
    ]);

    res.json({
      success: true,
      count: result.length,
      recommendations: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy danh sách sản phẩm nổi bật
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    // Keep the homepage carousel in a predictable SKU order across requests/reloads.
    const products = await Product.find({ isFeatured: true }).sort({ sku: 1, _id: 1 }).limit(10);
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy sản phẩm theo 5 phân mục cho segmented tabs trang chủ
// @route   GET /api/products/category-tabs
// @access  Public
exports.getProductsForCategoryTabs = async (req, res, next) => {
  try {
    const categories = [
      'lap-rap-co-ban',
      'mo-hinh-ky-thuat',
      'mo-hinh-kien-truc',
      'robot-stem',
      'mo-hinh-suu-tam',
    ];

    const result = {};

    for (const catSlug of categories) {
      const prods = await Product.find({ categorySlug: catSlug }).limit(6);
      result[catSlug] = prods;
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Thêm đánh giá sản phẩm
// @route   POST /api/products/:id/reviews
// @access  Private — Chỉ người đã mua sản phẩm mới được đánh giá
// @desc    Thêm đánh giá sản phẩm
// @route   POST /api/products/:id/reviews
// @access  Private — Chỉ người đã mua sản phẩm mới được đánh giá
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const { id } = req.params;

    // 1. Bắt buộc phải đăng nhập
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để gửi đánh giá.',
      });
    }

    let product;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    } else {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }

    // 2. Kiểm tra người dùng đã từng mua sản phẩm này (hoặc là admin thử nghiệm)
    const isAdmin = req.user.role === 'admin';
    const purchasedOrder = await Order.findOne({
      $or: [
        { user: req.user._id },
        { 'customerInfo.email': req.user.email },
      ],
      'items.product': product._id,
      orderStatus: { $ne: 'cancelled' },
    });

    if (!purchasedOrder && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ khách hàng đã đặt mua sản phẩm này mới có thể gửi đánh giá.',
      });
    }

    // 3. Kiểm tra đã đánh giá chưa (mỗi người chỉ đánh giá 1 lần)
    const existingReview = await Review.findOne({
      product: product._id,
      user: req.user._id,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã gửi đánh giá cho sản phẩm này rồi.',
      });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      order: purchasedOrder._id,
      userName: req.user.fullName || 'Khách hàng',
      rating: Number(rating),
      comment,
      isVerifiedBuyer: true,
    });

    // Cập nhật số sao trung bình
    const allReviews = await Review.find({ product: product._id });
    const avgRating = allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;

    product.rating = parseFloat(avgRating.toFixed(1));
    product.numReviews = allReviews.length;
    await product.save();

    res.status(201).json({
      success: true,
      message: 'Cảm ơn bạn đã gửi đánh giá!',
      review,
      avgRating: product.rating,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Kiểm tra người dùng có thể đánh giá sản phẩm không
// @route   GET /api/products/:id/can-review
// @access  Public / Private
exports.checkCanReview = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.json({
        success: true,
        canReview: false,
        reason: 'not_logged_in',
        message: 'Vui lòng đăng nhập để gửi đánh giá.',
      });
    }

    const { id } = req.params;
    let product;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    } else {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }

    // Đã đánh giá rồi?
    const existingReview = await Review.findOne({ product: product._id, user: req.user._id });
    if (existingReview) {
      return res.json({
        success: true,
        canReview: false,
        reason: 'already_reviewed',
        message: 'Bạn đã đánh giá sản phẩm này rồi.',
      });
    }

    // Đã mua chưa?
    const isAdmin = req.user.role === 'admin';
    const purchasedOrder = await Order.findOne({
      $or: [
        { user: req.user._id },
        { 'customerInfo.email': req.user.email },
      ],
      'items.product': product._id,
      orderStatus: { $ne: 'cancelled' },
    });

    if (!purchasedOrder && !isAdmin) {
      return res.json({
        success: true,
        canReview: false,
        reason: 'not_purchased',
        message: 'Chỉ khách hàng đã đặt mua sản phẩm này mới có thể gửi đánh giá.',
      });
    }

    return res.json({
      success: true,
      canReview: true,
      userName: req.user.fullName,
      isAdmin,
      orderCode: purchasedOrder ? purchasedOrder.orderCode : 'Quản trị viên',
    });
  } catch (error) {
    next(error);
  }
};

