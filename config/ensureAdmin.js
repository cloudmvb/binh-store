const User = require('../models/User');

async function ensureAdmin() {
  const isProduction = process.env.NODE_ENV === 'production';
  const email = (process.env.ADMIN_EMAIL || (isProduction ? '' : 'admin@binhstore.vn')).trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || (isProduction ? '' : 'Admin@123');

  if (!email || !password) {
    console.warn('[Admin] Bỏ qua tạo tài khoản mặc định. Hãy cấu hình ADMIN_EMAIL và ADMIN_PASSWORD.');
    return;
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    if (existingUser.role !== 'admin') {
      console.warn(`[Admin] Email ${email} đã thuộc vai trò ${existingUser.role}; không tự ý đổi quyền.`);
      return;
    }

    console.log(`[Admin] Tài khoản quản trị đã sẵn sàng: ${email}`);
    return;
  }

  const admin = new User({
    fullName: 'Quản trị viên Bình Store',
    email,
    password,
    role: 'admin',
  });
  await admin.save();
  console.log(`[Admin] Đã tạo tài khoản quản trị: ${email}`);
}

module.exports = ensureAdmin;
