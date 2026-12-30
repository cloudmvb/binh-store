const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config();

const firstNames = ['Minh Anh', 'Hoàng Long', 'Thu Hà', 'Đức Anh', 'Ngọc Mai', 'Gia Huy', 'Bảo Trân', 'Quang Minh', 'Phương Linh', 'Hải Đăng', 'Khánh Vy', 'Tuấn Kiệt', 'Thanh Tùng', 'Yến Nhi', 'Trọng Nghĩa'];
const lastNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Đặng', 'Bùi'];
const cities = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Huế'];
const streetNames = ['Nguyễn Trãi', 'Lê Lợi', 'Trần Hưng Đạo', 'Hoàng Diệu', 'Phan Chu Trinh', 'Điện Biên Phủ'];
const password = 'Demo@BinhStore2026';
let randomSeed = 20261007;
const random = () => {
  randomSeed = (randomSeed * 48271) % 2147483647;
  return randomSeed / 2147483647;
};

const seedCustomers = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });

    const customers = Array.from({ length: 30 }, (_, index) => {
      const accountNumber = String(index + 1).padStart(3, '0');
      const phonePrefix = ['03', '05', '07', '08', '09'][index % 5];
      const phoneNumber = String(10000000 + index * 7919).slice(-8);
      const city = cities[Math.floor(random() * cities.length)];
      const createdAt = new Date(Date.now() - Math.floor(random() * 180 * 24 * 60 * 60 * 1000));
      return {
        fullName: `${lastNames[Math.floor(random() * lastNames.length)]} ${firstNames[Math.floor(random() * firstNames.length)]}`,
        email: `customer.demo.${accountNumber}@example.com`,
        password,
        phone: `${phonePrefix}${phoneNumber}`,
        address: `${10 + Math.floor(random() * 250)} Đường ${streetNames[Math.floor(random() * streetNames.length)]}, ${city}`,
        role: 'customer',
        createdAt,
      };
    });

    const emails = customers.map(customer => customer.email);
    const existing = await User.find({ email: { $in: emails } }).select('email').lean();
    const existingEmails = new Set(existing.map(user => user.email));
    const missing = customers.filter(customer => !existingEmails.has(customer.email));
    if (missing.length) await User.create(missing);

    console.log(`Đã có ${existing.length}/30 tài khoản DEMO; tạo thêm ${missing.length}.`);
    console.log('Email: customer.demo.001@example.com đến customer.demo.030@example.com');
    console.log(`Mật khẩu dùng chung cho tài khoản DEMO: ${password}`);
  } catch (error) {
    console.error(`Không thể tạo tài khoản khách DEMO: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCustomers();
