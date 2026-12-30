const ContactMessage = require('../models/ContactMessage');
const mongoose = require('mongoose');

exports.createContactMessage = async (req, res, next) => {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ success: false, message: 'Họ tên phải có từ 2 đến 120 ký tự.' });
    }
    if (phone.length < 8 || phone.length > 30) {
      return res.status(400).json({ success: false, message: 'Số điện thoại không hợp lệ.' });
    }
    if (email.length > 254 || !emailPattern.test(email)) {
      return res.status(400).json({ success: false, message: 'Email không hợp lệ.' });
    }
    if (message.length < 1 || message.length > 3000) {
      return res.status(400).json({ success: false, message: 'Nội dung tin nhắn phải có tối đa 3000 ký tự.' });
    }

    const savedMessage = await ContactMessage.create({ fullName, phone, email, message });
    res.status(201).json({
      success: true,
      message: 'Cảm ơn bạn! Bình Store đã nhận được tin nhắn.',
      contactMessage: { id: savedMessage.id },
    });
  } catch (error) {
    next(error);
  }
};

exports.getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    const unreadCount = await ContactMessage.countDocuments({ isRead: false });
    res.json({ success: true, messages, unreadCount });
  } catch (error) {
    next(error);
  }
};

exports.markContactMessageRead = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Mã tin nhắn không hợp lệ.' });
    }

    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true },
    );
    if (!message) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin nhắn.' });
    }
    res.json({ success: true, message: 'Đã đánh dấu tin nhắn đã đọc.' });
  } catch (error) {
    next(error);
  }
};
