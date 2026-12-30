const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// @desc    Lấy danh sách tài khoản nhân viên
// @route   GET /api/admin/employees
// @access  Private (Admin)
exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: 'employee' })
      .select('fullName email phone createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, employees });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy thống kê và danh sách tài khoản khách hàng (chỉ đọc)
// @route   GET /api/admin/customers
// @access  Private (Admin)
exports.getCustomers = async (req, res, next) => {
  try {
    const hcmDate = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date()).filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]));
    const monthStart = new Date(Date.UTC(hcmDate.year, hcmDate.month - 1, 1) - 7 * 60 * 60 * 1000);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 500, 1), 1000);

    const [total, joinedThisMonth, withPhone, orderSummaries, allCustomerKeys, customers] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: monthStart } }),
      User.countDocuments({ role: 'customer', phone: { $exists: true, $nin: ['', null] } }),
      Order.aggregate([
        {
          $project: {
            customerKey: {
              $cond: [
                { $eq: [{ $type: '$user' }, 'objectId'] },
                { $toString: '$user' },
                {
                  $toLower: {
                    $trim: { input: { $ifNull: ['$customerInfo.email', ''] } },
                  },
                },
              ],
            },
            orderStatus: 1,
            totalAmount: 1,
          },
        },
        { $match: { customerKey: { $ne: '' } } },
        {
          $group: {
            _id: '$customerKey',
            orderCount: { $sum: 1 },
            deliveredOrderCount: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] } },
            totalSpent: {
              $sum: {
                $cond: [
                  { $eq: ['$orderStatus', 'delivered'] },
                  { $ifNull: ['$totalAmount', 0] },
                  0,
                ],
              },
            },
          },
        },
      ]),
      User.find({ role: 'customer' }).select('email').lean(),
      User.find({ role: 'customer' })
        .select('fullName email phone address createdAt')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
    ]);

    const orderSummaryByCustomer = new Map(orderSummaries.map(summary => [String(summary._id), summary]));
    const getCustomerOrderSummary = customer => {
      const accountOrders = orderSummaryByCustomer.get(String(customer._id));
      const emailOrders = orderSummaryByCustomer.get(customer.email.trim().toLowerCase());
      return {
        orderCount: (accountOrders?.orderCount || 0) + (emailOrders?.orderCount || 0),
        deliveredOrderCount: (accountOrders?.deliveredOrderCount || 0) + (emailOrders?.deliveredOrderCount || 0),
        totalSpent: (accountOrders?.totalSpent || 0) + (emailOrders?.totalSpent || 0),
      };
    };
    const customerOrderSummaries = allCustomerKeys.map(getCustomerOrderSummary);
    const customersWithOrders = customerOrderSummaries.filter(summary => summary.orderCount > 0).length;
    const totalCustomerOrders = customerOrderSummaries.reduce((totalOrders, summary) => totalOrders + summary.orderCount, 0);

    res.json({
      success: true,
      stats: {
        total,
        joinedThisMonth,
        withPhone,
        withOrders: customersWithOrders,
        totalCustomerOrders,
      },
      total,
      customers: customers.map(customer => ({
        ...customer,
        ...getCustomerOrderSummary(customer),
      })),
      truncated: total > limit,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Tạo tài khoản nhân viên
// @route   POST /api/admin/employees
// @access  Private (Admin)
exports.createEmployee = async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const phoneInput = String(req.body.phone || '').trim();
    const phone = phoneInput || undefined;

    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập họ tên, email và mật khẩu' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }
    if (phone && !/^0[35789][0-9]{8}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Số điện thoại phải gồm 10 chữ số hợp lệ' });
    }

    const existingUser = await User.findOne({ email }).select('_id');
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email này đã được sử dụng' });
    }

    const employee = await User.create({ fullName, email, password, phone, role: 'employee' });
    res.status(201).json({
      success: true,
      message: 'Đã tạo tài khoản nhân viên',
      employee: {
        _id: employee._id,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        createdAt: employee.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email này đã được sử dụng' });
    }
    next(error);
  }
};

// @desc    Xóa tài khoản nhân viên
// @route   DELETE /api/admin/employees/:id
// @access  Private (Admin)
exports.deleteEmployee = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Mã tài khoản không hợp lệ' });
    }
    const employee = await User.findOneAndDelete({ _id: req.params.id, role: 'employee' });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản nhân viên' });
    }
    res.json({ success: true, message: 'Đã xóa tài khoản nhân viên' });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy thống kê Dashboard Admin
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const hcmDate = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date()).filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]));
    const hcmMidnightUtc = Date.UTC(hcmDate.year, hcmDate.month - 1, hcmDate.day) - 7 * 60 * 60 * 1000;
    const thirtyDaysAgo = new Date(hcmMidnightUtc - 29 * 24 * 60 * 60 * 1000);

    const [totalOrders, totalProducts, totalUsers, revenueTotals, dailyRevenue, monthlyRevenue, yearlyRevenue, inventoryTotals, inventoryExtremes, recentOrders] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $type: 'date' } } },
        { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: { $ifNull: ['$totalAmount', 0] } }, averageOrder: { $avg: { $ifNull: ['$totalAmount', 0] } }, maxOrder: { $max: { $ifNull: ['$totalAmount', 0] } }, minOrder: { $min: { $ifNull: ['$totalAmount', 0] } } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $gte: thirtyDaysAgo, $type: 'date' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }, orderCount: { $sum: 1 }, revenue: { $sum: { $ifNull: ['$totalAmount', 0] } }, averageOrder: { $avg: { $ifNull: ['$totalAmount', 0] } }, maxOrder: { $max: { $ifNull: ['$totalAmount', 0] } }, minOrder: { $min: { $ifNull: ['$totalAmount', 0] } } } },
        { $sort: { _id: -1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $type: 'date' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }, orderCount: { $sum: 1 }, revenue: { $sum: { $ifNull: ['$totalAmount', 0] } }, averageOrder: { $avg: { $ifNull: ['$totalAmount', 0] } }, maxOrder: { $max: { $ifNull: ['$totalAmount', 0] } }, minOrder: { $min: { $ifNull: ['$totalAmount', 0] } } } },
        { $sort: { _id: -1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $type: 'date' } } },
        { $group: { _id: { $dateToString: { format: '%Y', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }, orderCount: { $sum: 1 }, revenue: { $sum: { $ifNull: ['$totalAmount', 0] } }, averageOrder: { $avg: { $ifNull: ['$totalAmount', 0] } }, maxOrder: { $max: { $ifNull: ['$totalAmount', 0] } }, minOrder: { $min: { $ifNull: ['$totalAmount', 0] } } } },
        { $sort: { _id: -1 } },
      ]),
      Product.aggregate([
        { $group: { _id: null, productCount: { $sum: 1 }, stockUnits: { $sum: { $ifNull: ['$stockCount', 0] } }, totalValue: { $sum: { $multiply: ['$price', { $ifNull: ['$stockCount', 0] }] } }, averageProductValue: { $avg: { $multiply: ['$price', { $ifNull: ['$stockCount', 0] }] } } } },
      ]),
      Product.aggregate([
        { $project: { name: 1, sku: 1, price: 1, stockCount: 1, inventoryValue: { $multiply: ['$price', { $ifNull: ['$stockCount', 0] }] } } },
        { $sort: { inventoryValue: -1, _id: 1 } },
        { $group: { _id: null, maxProduct: { $first: '$$ROOT' }, minProduct: { $last: '$$ROOT' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const revenue = revenueTotals[0] || { count: 0, revenue: 0, averageOrder: 0, maxOrder: null, minOrder: null };
    const inventory = inventoryTotals[0] || { productCount: 0, stockUnits: 0, totalValue: 0, averageProductValue: 0 };
    const inventoryRange = inventoryExtremes[0] || { maxProduct: null, minProduct: null };
    const dashboardRevenueResult = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = dashboardRevenueResult[0]?.total || 0;

    res.json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalUsers,
        recentOrders,
        revenueAnalytics: {
          definition: 'Doanh thu = tổng totalAmount của đơn đã giao; trung bình/cao nhất/thấp nhất tính trên giá trị đơn đã giao.',
          timezone: 'Asia/Ho_Chi_Minh',
          overall: { deliveredOrderCount: revenue.count, totalRevenue: revenue.revenue, averageDeliveredOrder: revenue.averageOrder, maxDeliveredOrder: revenue.maxOrder, minDeliveredOrder: revenue.minOrder },
          daily: dailyRevenue,
          monthly: monthlyRevenue,
          yearly: yearlyRevenue,
        },
        inventoryAnalytics: {
          definition: 'Giá trị tồn kho hiện tại = sum(price × stockCount); cực trị và trung bình tính trên giá trị tồn kho của từng sản phẩm. Đây là ảnh chụp hiện tại, không phải doanh thu theo thời gian.',
          productCount: inventory.productCount,
          stockUnits: inventory.stockUnits,
          totalValue: inventory.totalValue,
          averageProductValue: inventory.averageProductValue,
          maxProduct: inventoryRange.maxProduct,
          minProduct: inventoryRange.minProduct,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy tất cả đơn hàng (cho Admin)
// @route   GET /api/admin/orders
// @access  Private (Admin)
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.orderStatus = status;

    const skip = (page - 1) * limit;
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const [yearTotals, yearMaxOrders, yearMinOrders] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $type: 'date' } } },
        {
          $group: {
            _id: { $year: { date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
            orderCount: { $sum: 1 },
            deliveredCount: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] } },
            revenue: {
              $sum: {
                $cond: [
                  { $eq: ['$orderStatus', 'delivered'] },
                  { $ifNull: ['$totalAmount', 0] },
                  0,
                ],
              },
            },
          },
        },
        { $sort: { _id: -1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $type: 'date' } } },
        { $sort: { totalAmount: -1, createdAt: -1 } },
        { $group: { _id: { $year: { date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }, orderCode: { $first: '$orderCode' }, amount: { $first: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'delivered', createdAt: { $type: 'date' } } },
        { $sort: { totalAmount: 1, createdAt: -1 } },
        { $group: { _id: { $year: { date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }, orderCode: { $first: '$orderCode' }, amount: { $first: '$totalAmount' } } },
      ]),
    ]);
    const maxByYear = new Map(yearMaxOrders.map(item => [item._id, item]));
    const minByYear = new Map(yearMinOrders.map(item => [item._id, item]));
    const yearlyStats = yearTotals.map(item => ({
      year: item._id,
      orderCount: item.orderCount,
      deliveredCount: item.deliveredCount,
      revenue: item.revenue,
      maxOrder: maxByYear.get(item._id) || null,
      minOrder: minByYear.get(item._id) || null,
    }));

    res.json({
      success: true,
      total,
      orders,
      yearlyStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật trạng thái đơn hàng
// @route   PUT /api/admin/orders/:id/status
// @access  Private (Admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const note = String(req.body.note || '').trim();

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Mã đơn hàng không hợp lệ' });
    }
    if (orderStatus && !['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'].includes(orderStatus)) {
      return res.status(400).json({ success: false, message: 'Trạng thái đơn hàng không hợp lệ' });
    }
    if (paymentStatus && !['pending', 'paid', 'failed'].includes(paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Trạng thái thanh toán không hợp lệ' });
    }
    if (note.length > 500) {
      return res.status(400).json({ success: false, message: 'Ghi chú không được vượt quá 500 ký tự' });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    const changedAt = new Date();
    const orderStatusChanged = Boolean(orderStatus && orderStatus !== order.orderStatus);
    const paymentStatusChanged = Boolean(paymentStatus && paymentStatus !== order.paymentStatus);
    if (!orderStatusChanged && !paymentStatusChanged) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn trạng thái khác với hiện tại' });
    }

    if (orderStatusChanged) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        type: 'orderStatus',
        value: orderStatus,
        note,
        changedBy: req.user?._id,
        changedByName: req.user?.fullName || 'Quản trị viên',
        changedAt,
      });
    }
    if (paymentStatusChanged) {
      order.paymentStatus = paymentStatus;
      order.statusHistory.push({
        type: 'paymentStatus',
        value: paymentStatus,
        note,
        changedBy: req.user?._id,
        changedByName: req.user?.fullName || 'Quản trị viên',
        changedAt,
      });
    }

    await order.save();

    res.json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Tạo sản phẩm mới
// @route   POST /api/admin/products
// @access  Private (Admin)
exports.createProduct = async (req, res, next) => {
  try {
    const productData = req.body;
    // Tự sinh SKU nếu chưa có
    if (!productData.sku) {
      productData.sku = 'BS-' + Math.floor(10000 + Math.random() * 90000);
    }
    // Tự sinh slug nếu chưa có
    if (!productData.slug) {
      productData.slug = productData.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Tạo sản phẩm mới thành công',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật sản phẩm
// @route   PUT /api/admin/products/:id
// @access  Private (Admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }

    res.json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// Helper xóa file ảnh vật lý khỏi ổ cứng
const removePhysicalImageFile = async (imagePath) => {
  if (!imagePath || typeof imagePath !== 'string') return;

  const normalizedPath = imagePath.replace(/^\/+/, '');
  const productsPrefix = normalizedPath.startsWith('assets/images/products/')
    ? 'assets/images/products/'
    : normalizedPath.startsWith('images/products/') ? 'images/products/'
      : normalizedPath.startsWith('images/uploads/') ? 'images/uploads/'
      : normalizedPath.startsWith('uploads/') ? 'uploads/' : null;
  if (!productsPrefix) return;
  const pathVariants = [imagePath, normalizedPath, `/${normalizedPath}`];
  if (await Product.exists({ images: { $in: pathVariants } })) return;
  
  // Chỉ xóa ảnh trong public/images/products hoặc public/images/uploads.
  const relativePath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  const fileName = path.basename(relativePath);
  
  if (fileName) {
    const uploadFolder = (productsPrefix === 'images/uploads/' || productsPrefix === 'uploads/')
      ? '../public/images/uploads'
      : '../public/images/products';
    const fullPath = path.join(__dirname, uploadFolder, fileName);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
        console.log(`[File System] Đã xóa file ảnh vật lý: ${fileName}`);
      } catch (err) {
        console.error(`[File System Error] Không thể xóa file ${fileName}:`, err);
      }
    }
  }
};

// @desc    Xóa sản phẩm (Tự động xóa cả các file ảnh đính kèm trên ổ cứng)
// @route   DELETE /api/admin/products/:id
// @access  Private (Admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }

    // Xóa tất cả file ảnh của sản phẩm khỏi ổ cứng
    const imagesToCheck = product.images && Array.isArray(product.images) ? [...product.images] : [];
    await Product.findByIdAndDelete(req.params.id);
    for (const image of imagesToCheck) await removePhysicalImageFile(image);

    res.json({
      success: true,
      message: 'Đã xóa sản phẩm và các file ảnh đính kèm thành công',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Tải ảnh sản phẩm lên máy chủ (hỗ trợ chọn 1 hoặc nhiều ảnh)
// @route   POST /api/admin/upload
// @access  Private (Admin)
exports.uploadProductImage = async (req, res, next) => {
  try {
    const files = req.files || (req.file ? [req.file] : []);
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất 1 file ảnh để tải lên' });
    }
    const filePaths = files.map(f => `images/uploads/${f.filename}`);
    res.json({
      success: true,
      message: `Tải ${files.length} ảnh lên thành công`,
      filePath: filePaths[0],
      filePaths,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa 1 file ảnh cụ thể khỏi ổ cứng
// @route   DELETE /api/admin/delete-image
// @access  Private (Admin)
exports.deleteProductImage = async (req, res, next) => {
  try {
    const { imagePath } = req.body;
    if (!imagePath) {
      return res.status(400).json({ success: false, message: 'Thiếu đường dẫn ảnh cần xóa' });
    }

    await removePhysicalImageFile(imagePath);

    res.json({
      success: true,
      message: 'Đã xóa file ảnh khỏi máy chủ thành công',
    });
  } catch (error) {
    next(error);
  }
};
