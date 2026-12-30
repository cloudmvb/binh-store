const crypto = require('crypto');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config();

const employeeAccounts = Array.from({ length: 5 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');
  return {
    fullName: `Nhân viên Bình Store ${number}`,
    email: `nhanvien${number}@binhstore.vn`,
  };
});

async function seedEmployees() {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });

    let createdCount = 0;
    for (const account of employeeAccounts) {
      const existingUser = await User.findOne({ email: account.email }).select('role');
      if (existingUser) {
        if (existingUser.role !== 'employee') {
          throw new Error(`Email ${account.email} đã được dùng cho vai trò ${existingUser.role}.`);
        }
        console.log(`Đã tồn tại, bỏ qua: ${account.email}`);
        continue;
      }

      const password = `Bs${crypto.randomBytes(12).toString('base64url')}!`;
      await User.create({ ...account, password, role: 'employee' });
      createdCount += 1;
      console.log(`Tài khoản mới: ${account.email} | Mật khẩu tạm: ${password}`);
    }

    console.log(`Hoàn tất. Tạo mới ${createdCount}/5 tài khoản nhân viên.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedEmployees().catch(error => {
  console.error(`Không thể tạo tài khoản nhân viên: ${error.message}`);
  process.exitCode = 1;
});
