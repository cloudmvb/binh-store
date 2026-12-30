const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String, required: true },
});

const orderStatusHistorySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['orderStatus', 'paymentStatus'],
    required: true,
  },
  value: { type: String, required: true },
  note: { type: String, default: '' },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  changedByName: { type: String, default: '' },
  changedAt: { type: Date, default: Date.now },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderCode: {
    type: String,
    unique: true,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  items: [orderItemSchema],
  customerInfo: {
    fullName: {
      type: String,
      required: [true, 'Vui lòng nhập họ và tên người nhận'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Vui lòng nhập số điện thoại'],
      match: [/^(0[3|5|7|8|9])+([0-9]{8})$/, 'Số điện thoại phải gồm 10 chữ số hợp lệ (ví dụ: 0336245664)'],
    },
    email: {
      type: String,
      required: [true, 'Vui lòng nhập email'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email không đúng định dạng'],
    },
    address: {
      type: String,
      required: [true, 'Vui lòng nhập địa chỉ giao hàng'],
    },
    note: {
      type: String,
      default: '',
    },
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'BankTransfer', 'EWallet'],
    default: 'COD',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending',
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
    default: 'pending',
  },
  statusHistory: {
    type: [orderStatusHistorySchema],
    default: [],
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  voucherCode: {
    type: String,
    default: '',
  },
  isDemo: {
    type: Boolean,
    default: false,
    index: true,
  },
  discountAmount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Order', orderSchema);
