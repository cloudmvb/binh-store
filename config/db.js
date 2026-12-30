const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Đã kết nối cơ sở dữ liệu thành công: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`[MongoDB] Lỗi kết nối CSDL: ${error.message}`);
    console.warn(`[MongoDB] Chế độ cảnh báo: Máy chủ vẫn tiếp tục chạy, vui lòng kiểm tra dịch vụ MongoDB.`);
    return false;
  }
};

module.exports = connectDB;
