/**
 * CART SERVICE MODULE - BÌNH STORE
 * Quản lý giỏ hàng lưu trữ localStorage, tính toán AJAX realtime, hiệu ứng nhảy số bounce & toast
 */

const cart = {
  // Lấy key lưu trữ theo tài khoản người dùng
  getStorageKey() {
    try {
      const userStr = localStorage.getItem('bs_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        const userId = user.id || user._id || user.email;
        if (userId) {
          return `bs_cart_items_${userId}`;
        }
      }
    } catch (e) {}
    return 'bs_cart_items_guest';
  },

  getItems() {
    try {
      const key = this.getStorageKey();
      let items = localStorage.getItem(key);
      // Tương thích ngược: nếu là khách và có dữ liệu từ key cũ bs_cart_items thì chuyển sang
      if (!items && key === 'bs_cart_items_guest') {
        const legacyItems = localStorage.getItem('bs_cart_items');
        if (legacyItems) {
          items = legacyItems;
          localStorage.setItem(key, legacyItems);
        }
      }
      return items ? JSON.parse(items) : [];
    } catch (e) {
      return [];
    }
  },

  saveItems(items) {
    localStorage.setItem(this.getStorageKey(), JSON.stringify(items));
    this.updateCartBadge();
  },

  // Chuyển và gộp giỏ hàng khách vào giỏ hàng tài khoản khi đăng nhập
  migrateGuestCartToUser(user) {
    if (!user) return;
    const userId = user.id || user._id || user.email;
    if (!userId) return;

    const guestKey = 'bs_cart_items_guest';
    const legacyKey = 'bs_cart_items';
    const userKey = `bs_cart_items_${userId}`;

    try {
      const guestRaw = localStorage.getItem(guestKey) || localStorage.getItem(legacyKey);
      if (guestRaw) {
        const guestItems = JSON.parse(guestRaw);
        if (Array.isArray(guestItems) && guestItems.length > 0) {
          const userItems = JSON.parse(localStorage.getItem(userKey) || '[]');
          
          guestItems.forEach((gItem) => {
            const idx = userItems.findIndex((u) => u.productId === gItem.productId);
            if (idx > -1) {
              userItems[idx].quantity += gItem.quantity;
            } else {
              userItems.push(gItem);
            }
          });

          localStorage.setItem(userKey, JSON.stringify(userItems));
        }
        localStorage.removeItem(guestKey);
        localStorage.removeItem(legacyKey);
      }
    } catch (err) {
      console.error('Lỗi hợp nhất giỏ hàng tài khoản:', err);
    }

    this.updateCartBadge();
  },

  addItem(product, quantity = 1) {
    const items = this.getItems();
    const existingIndex = items.findIndex(
      (item) => item.productId === (product._id || product.id || product.productId)
    );

    const qtyToAdd = Math.max(1, parseInt(quantity, 10));

    if (existingIndex > -1) {
      items[existingIndex].quantity += qtyToAdd;
    } else {
      items.push({
        productId: product._id || product.id,
        name: product.name,
        price: product.price,
        image: Array.isArray(product.images) ? product.images[0] : (product.image || ''),
        categoryName: product.categoryName || 'Đồ chơi lắp ráp',
        quantity: qtyToAdd,
      });
    }

    this.saveItems(items);
    this.triggerBadgeBounce();

    if (window.bsUI && window.bsUI.showToast) {
      window.bsUI.showToast(`Đã thêm "${product.name}" vào giỏ hàng!`, 'success');
    }
  },

  updateQuantity(productId, quantity) {
    let items = this.getItems();
    const newQty = parseInt(quantity, 10);

    if (newQty <= 0) {
      this.removeItem(productId);
      return;
    }

    const item = items.find((i) => i.productId === productId);
    if (item) {
      item.quantity = newQty;
      this.saveItems(items);
    }
  },

  removeItem(productId) {
    let items = this.getItems();
    items = items.filter((i) => i.productId !== productId);
    this.saveItems(items);

    if (window.bsUI && window.bsUI.showToast) {
      window.bsUI.showToast('Đã xóa sản phẩm khỏi giỏ hàng', 'info');
    }
  },

  clearCart() {
    localStorage.removeItem(this.getStorageKey());
    this.updateCartBadge();
  },

  getCount() {
    const items = this.getItems();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getTotal() {
    const items = this.getItems();
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  formatVND(amount) {
    const locale = document.documentElement.lang === 'en' ? 'en-US' : 'vi-VN';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  },

  updateCartBadge() {
    const badge = document.getElementById('header-cart-badge');
    if (!badge) return;
    const count = this.getCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
  },

  triggerBadgeBounce() {
    const badge = document.getElementById('header-cart-badge');
    if (!badge) return;
    badge.classList.remove('bounce');
    void badge.offsetWidth; // Force reflow
    badge.classList.add('bounce');
    setTimeout(() => badge.classList.remove('bounce'), 350);
  },
};

window.bsCart = cart;

document.addEventListener('DOMContentLoaded', () => {
  cart.updateCartBadge();
});
