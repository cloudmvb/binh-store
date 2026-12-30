const express = require('express');
const {
  createContactMessage,
  getContactMessages,
  markContactMessageRead,
} = require('../controllers/contactMessageController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

function requireStaff(req, res, next) {
  if (!req.user || !['admin', 'employee'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Chỉ nhân viên cửa hàng mới được xem tin nhắn khách hàng.' });
  }
  next();
}

router.post('/', createContactMessage);
router.get('/', protect, requireStaff, getContactMessages);
router.patch('/:id/read', protect, requireStaff, markContactMessageRead);

module.exports = router;
