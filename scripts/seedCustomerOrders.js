const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config();

const createRandom = seed => {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
};

const seedFromEmail = email => [...email].reduce(
  (seed, character) => Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0,
  2166136261,
);

const seedCustomerOrders = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });

    const customers = await User.find({
      role: 'customer',
      email: /^customer\.demo\.\d{3}@example\.com$/,
    }).sort({ email: 1 });

    if (customers.length !== 30) {
      throw new Error(`Cần đủ 30 tài khoản customer.demo; hiện tìm thấy ${customers.length}. Hãy chạy npm run seed:customers trước.`);
    }

    const products = await Product.find({ images: { $exists: true, $ne: [] } }).limit(100);
    if (!products.length) {
      throw new Error('Cần có sản phẩm kèm ảnh trước khi tạo đơn DEMO.');
    }

    const now = new Date();
    const existingDemoOrders = await Order.find({
      isDemo: true,
      $or: [
        { user: { $in: customers.map(customer => customer._id) } },
        { 'customerInfo.email': { $in: customers.map(customer => customer.email) } },
      ],
    }).select('user customerInfo.email orderCode').lean();
    const existingCountByCustomer = new Map();
    for (const order of existingDemoOrders) {
      const keys = [
        order.user ? String(order.user) : null,
        order.customerInfo?.email?.toLowerCase() || null,
      ].filter(Boolean);
      for (const key of keys) {
        existingCountByCustomer.set(key, Math.max(existingCountByCustomer.get(key) || 0, 0) + 1);
      }
    }

    const orders = [];
    const targetCounts = [];
    for (const customer of customers) {
      const accountNumber = customer.email.match(/\d{3}/)[0];
      const random = createRandom(seedFromEmail(customer.email));
      const targetCount = 1 + Math.floor(random() * 5);
      const existingCount = Math.max(
        existingCountByCustomer.get(String(customer._id)) || 0,
        existingCountByCustomer.get(customer.email.toLowerCase()) || 0,
      );
      targetCounts.push({ accountNumber, count: Math.max(targetCount, existingCount) });

      for (let orderIndex = existingCount; orderIndex < targetCount; orderIndex += 1) {
        const product = products[Math.floor(random() * products.length)];
        const quantity = 1 + Math.floor(random() * 3);
        const orderStatus = ['delivered', 'delivered', 'shipping', 'confirmed', 'pending'][Math.floor(random() * 5)];
        const paymentStatus = orderStatus === 'delivered' ? 'paid' : 'pending';
        const daysAgo = Math.floor(random() * 180) + 1;
        const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

        orders.push({
          orderCode: `DEMO-CUST-${accountNumber}-${String(orderIndex + 1).padStart(2, '0')}`,
          user: customer._id,
          items: [{
            product: product._id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.images[0],
          }],
          customerInfo: {
            fullName: customer.fullName,
            phone: customer.phone,
            email: customer.email,
            address: customer.address,
            note: 'Đơn hàng dữ liệu mẫu gắn với tài khoản khách DEMO',
          },
          paymentMethod: ['COD', 'BankTransfer', 'EWallet'][Math.floor(random() * 3)],
          paymentStatus,
          orderStatus,
          totalAmount: product.price * quantity,
          isDemo: true,
          createdAt,
        });
      }
    }

    if (orders.length) {
      await Order.insertMany(orders, { ordered: false });
    }

    const distribution = targetCounts.map(({ accountNumber, count }) => `${accountNumber}: ${count}`).join(', ');
    console.log(`Đã tạo thêm ${orders.length} đơn hàng DEMO; số đơn mục tiêu ngẫu nhiên (1–5) theo khách: ${distribution}`);
  } catch (error) {
    console.error(`Không thể tạo đơn hàng cho khách DEMO: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCustomerOrders();
