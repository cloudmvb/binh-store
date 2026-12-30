const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Product = require('../models/Product');
const Review = require('../models/Review');

dotenv.config();

const sampleComments = [
  "Sản phẩm rất đẹp, đóng gói cẩn thận, ghép chắc chắn lắm!",
  "Chất lượng tuyệt vời, con mình mê mẩn nguyên cả buổi tối.",
  "Giao hàng siêu nhanh, shop tư vấn nhiệt tình 10/10.",
  "Mảnh ghép mịn màng, không có bavia, sơn gỗ/nhựa an toàn không mùi.",
  "Lắp ráp xong nhìn vô cùng ấn tượng và sang trọng trên bàn làm việc.",
  "Chi tiết tinh xảo, hướng dẫn rõ ràng từng bước.",
  "Rất hài lòng! Hàng chuẩn chính hãng Bình Store.",
  "Giá cả tương xứng chất lượng. Sẽ ủng hộ shop thêm nhiều bộ khác.",
  "Mô hình hoàn thiện cứng cáp, các khớp chuyển động trơn tru.",
  "Trải nghiệm tuyệt vời, đóng gói rất kỹ càng chống va đập."
];

const reviewerNames = [
  "Nguyễn Văn An", "Trần Thị Mai", "Lê Hoàng Nam", "Phạm Minh Trí",
  "Đỗ Thị Thu", "Vũ Quốc Bảo", "Đặng Linh Nhi", "Bùi Tấn Phát",
  "Hoàng Đức Anh", "Ngô Phương Thảo", "Nguyễn Hải Yến", "Trịnh Tiến Dũng"
];

const connectDB = require('../config/db');

const seedReviews = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/binh_store';
    await mongoose.connect(mongoUri);
    console.log('Đã kết nối MongoDB thành công');

    const products = await Product.find();
    console.log(`Tìm thấy ${products.length} sản phẩm. Đang tạo đánh giá...`);

    let totalReviewsCreated = 0;

    for (const product of products) {
      // Xóa đánh giá cũ nếu có để tạo lại đồng bộ
      await Review.deleteMany({ product: product._id });

      // Tạo ngẫu nhiên 3 đến 6 đánh giá cho mỗi sản phẩm
      const count = Math.floor(Math.random() * 4) + 3;
      let sumRating = 0;

      for (let i = 0; i < count; i++) {
        const rating = Math.random() > 0.2 ? 5 : 4; // phần lớn là 4-5 sao
        sumRating += rating;
        const userName = reviewerNames[Math.floor(Math.random() * reviewerNames.length)];
        const comment = sampleComments[Math.floor(Math.random() * sampleComments.length)];

        await Review.create({
          product: product._id,
          userName,
          rating,
          comment,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000)
        });
        totalReviewsCreated++;
      }

      product.rating = parseFloat((sumRating / count).toFixed(1));
      product.numReviews = count;
      await product.save();
    }

    console.log(`Đã tạo thành công ${totalReviewsCreated} đánh giá cho tất cả sản phẩm!`);
    process.exit(0);
  } catch (error) {
    console.error('Lỗi seed đánh giá:', error);
    process.exit(1);
  }
};

seedReviews();
