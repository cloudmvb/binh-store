const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Bạn không có quyền truy cập trang quản trị này',
  });
};

const productManagerOnly = (req, res, next) => {
  if (req.user && ['admin', 'employee'].includes(req.user.role)) return next();
  return res.status(403).json({ success: false, message: 'Bạn không có quyền quản lý sản phẩm' });
};

module.exports = { adminOnly, productManagerOnly };
