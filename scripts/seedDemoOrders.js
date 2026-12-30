const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

dotenv.config();

const names = [
  'Khách mẫu Minh Anh', 'Khách mẫu Hoàng Long', 'Khách mẫu Thu Hà',
  'Khách mẫu Đức Anh', 'Khách mẫu Ngọc Mai', 'Khách mẫu Gia Huy',
  'Khách mẫu Bảo Trân', 'Khách mẫu Quang Minh', 'Khách mẫu Phương Linh',
  'Khách mẫu Hải Đăng', 'Khách mẫu Khánh Vy', 'Khách mẫu Tuấn Kiệt',
];
const cities = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ'];
const statuses = ['delivered', 'delivered', 'delivered', 'delivered', 'confirmed', 'shipping', 'pending', 'cancelled'];
const paymentMethods = ['COD', 'BankTransfer', 'EWallet'];

let randomSeed = 20260927;
const random = () => {
  randomSeed = (randomSeed * 48271) % 2147483647;
  return randomSeed / 2147483647;
};

const seedDemoOrders = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });

    const existingCount = await Order.countDocuments({ isDemo: true });
    if (existingCount) {
      console.log(`Đã có ${existingCount} đơn DEMO; không tạo trùng.`);
      return;
    }

    const products = await Product.find({ images: { $exists: true, $ne: [] } }).limit(100);
    if (!products.length) throw new Error('Cần có sản phẩm trước khi tạo đơn DEMO.');

    const now = new Date();
    const orders = Array.from({ length: 72 }, (_, index) => {
      const itemCount = 1 + Math.floor(random() * 3);
      const chosenProducts = new Set();
      while (chosenProducts.size < Math.min(itemCount, products.length)) {
        chosenProducts.add(products[Math.floor(random() * products.length)]);
      }

      const items = [...chosenProducts].map(product => ({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: 1 + Math.floor(random() * 3),
        image: product.images[0],
      }));
      const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const orderStatus = statuses[Math.floor(random() * statuses.length)];
      const paymentMethod = paymentMethods[Math.floor(random() * paymentMethods.length)];
      const createdAt = new Date(now.getTime() - Math.floor(random() * 90 * 24 * 60 * 60 * 1000));
      createdAt.setHours(8 + Math.floor(random() * 13), Math.floor(random() * 60), 0, 0);

      return {
        orderCode: `DEMO-${createdAt.toISOString().slice(0, 10).replace(/-/g, '')}-${String(index + 1).padStart(3, '0')}`,
        items,
        customerInfo: {
          fullName: names[index % names.length],
          phone: `09${String(10000000 + index).slice(-8)}`,
          email: `demo.customer.${String(index + 1).padStart(3, '0')}@example.com`,
          address: `${10 + index} Đường Mẫu, ${cities[index % cities.length]}`,
          note: 'Đơn hàng dữ liệu mẫu DEMO',
        },
        paymentMethod,
        paymentStatus: orderStatus === 'delivered' ? 'paid' : (orderStatus === 'cancelled' ? 'failed' : 'pending'),
        orderStatus,
        totalAmount,
        isDemo: true,
        createdAt,
      };
    });

    await Order.insertMany(orders);
    console.log(`Đã tạo ${orders.length} đơn hàng DEMO trong 90 ngày gần đây.`);
  } catch (error) {
    console.error(`Không thể tạo đơn hàng DEMO: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDemoOrders();
