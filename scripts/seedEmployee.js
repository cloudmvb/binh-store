const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config();

const seedEmployee = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });

    const email = 'nhanvien@binhstore.vn';
    let employee = await User.findOne({ email });
    if (employee && employee.role !== 'employee') {
      throw new Error(`Email ${email} đã được dùng cho tài khoản khác; không thay đổi tài khoản đó.`);
    }

    if (!employee) {
      employee = new User({
        fullName: 'Nhân viên Bình Store',
        email,
        password: 'NhanVien@123',
        role: 'employee',
      });
      await employee.save();
    }

    console.log(`Đã sẵn sàng tài khoản nhân viên: ${email}`);
  } catch (error) {
    console.error(`Không thể tạo tài khoản nhân viên: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedEmployee();
