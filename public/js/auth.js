/**
 * AUTH SERVICE MODULE - BÌNH STORE
 * Quản lý trạng thái phiên đăng nhập, JWT, vai trò người dùng
 */

const auth = {
  getCurrentUser() {
    const userStr = localStorage.getItem('bs_user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('bs_token');
  },

  isLoggedIn() {
    return !!this.getToken() && !!this.getCurrentUser();
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  },

  canManageProducts() {
    const user = this.getCurrentUser();
    return !!user && ['admin', 'employee'].includes(user.role);
  },

  setSession(token, user) {
    localStorage.setItem('bs_token', token);
    localStorage.setItem('bs_user', JSON.stringify(user));
    if (window.bsCart && window.bsCart.migrateGuestCartToUser) {
      window.bsCart.migrateGuestCartToUser(user);
    }
  },

  logout() {
    localStorage.removeItem('bs_token');
    localStorage.removeItem('bs_user');
    if (window.bsCart) {
      window.bsCart.updateCartBadge();
    }
    window.location.href = 'index.html';
  },

  // Cập nhật giao diện Header theo trạng thái đăng nhập
  updateHeaderAuthUI() {
    const authContainer = document.getElementById('header-auth-action');
    if (!authContainer) return;

    if (this.isLoggedIn()) {
      const user = this.getCurrentUser();
      const isAdmin = this.isAdmin();
      const canManageProducts = this.canManageProducts();
      authContainer.innerHTML = `
        <div class="user-dropdown-wrap" style="position: relative;">
          <button id="user-menu-btn" class="action-btn" title="${user.fullName}" aria-label="Tài khoản">
            <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </button>
          <div id="user-dropdown-menu" class="user-dropdown" style="display: none; position: absolute; right: 0; top: 100%; background: var(--canvas); border: var(--border-hairline); border-radius: 6px; padding: 12px; min-width: 200px; z-index: 400;">
            <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px; color: var(--ink);">${user.fullName}</div>
            <div style="font-size: 12px; color: var(--muted); margin-bottom: 12px;">${user.email}</div>
            <hr style="margin: 8px 0; border: none; border-top: var(--border-hairline);">
            ${canManageProducts ? `<a href="admin.html" style="display: block; padding: 8px 0; font-size: 13px; font-weight: 600; color: var(--primary);">⚙ QUẢN LÝ CỬA HÀNG</a>` : ''}
            <a href="account.html" style="display: block; padding: 8px 0; font-size: 13px; color: var(--body);">Lịch sử đơn hàng</a>
            <a href="javascript:void(0)" id="logout-btn" style="display: block; padding: 8px 0; font-size: 13px; color: #e53935; font-weight: 600;">Đăng xuất</a>
          </div>
        </div>
      `;

      const menuBtn = document.getElementById('user-menu-btn');
      const dropdown = document.getElementById('user-dropdown-menu');
      const logoutBtn = document.getElementById('logout-btn');

      if (menuBtn && dropdown) {
        menuBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });

        document.addEventListener('click', () => {
          dropdown.style.display = 'none';
        });
      }

      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => this.logout());
      }
    } else {
      authContainer.innerHTML = `
        <a href="login.html" class="action-btn" title="Đăng nhập" aria-label="Đăng nhập">
          <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
        </a>
      `;
    }
  },
};

window.bsAuth = auth;

document.addEventListener('DOMContentLoaded', () => {
  auth.updateHeaderAuthUI();
});
