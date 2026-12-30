const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Vui lòng nhập tên sản phẩm'],
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
  },
  price: {
    type: Number,
    required: [true, 'Vui lòng nhập giá sản phẩm'],
    min: 0,
  },
  originalPrice: {
    type: Number,
    default: 0,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
  },
  categorySlug: {
    type: String,
    required: true,
  },
  categoryName: {
    type: String,
    required: true,
  },
  ageRange: {
    type: String,
    required: true,
    default: '6+ tuổi',
  },
  description: {
    type: String,
    required: [true, 'Vui lòng nhập mô tả sản phẩm'],
  },
  bullets: {
    type: [String],
    default: [],
  },
  specs: {
    pieces: { type: Number, default: 100 },
    material: { type: String, default: 'Nhựa ABS nguyên sinh cao cấp' },
    dimensions: { type: String, default: '25 x 15 x 18 cm' },
    weight: { type: String, default: '650g' },
    origin: { type: String, default: 'Chính hãng Bình Store' },
  },
  inStock: {
    type: Boolean,
    default: true,
  },
  stockCount: {
    type: Number,
    default: 50,
  },
  soldCount: {
    type: Number,
    default: 0,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  images: {
    type: [String],
    validate: [val => val.length > 0, 'Phải có ít nhất 1 ảnh sản phẩm'],
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 1,
    max: 5,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index tìm kiếm theo tên và mô tả
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
