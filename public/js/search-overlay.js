/**
 * SEARCH OVERLAY JS – BÌNH STORE
 * Xử lý Bật/Tắt Overlay, Tìm kiếm Realtime thông minh theo logic:
 * 1. Danh mục chuẩn xác (category.html?category=...)
 * 2. Dịch vụ & Tiện ích (account, cart, contact, about)
 * 3. Sản phẩm trực quan kèm ảnh thật, giá tiền thật và link ID thật (product.html?id=...)
 * 4. Hỗ trợ phím Enter & Tìm kiếm toàn diện trên trang Danh Mục
 */

(function () {
  'use strict';

  // 1. Tạo HTML cho Overlay và inject vào body
  function injectSearchOverlay() {
    if (document.getElementById('bs-search-overlay')) return;

    const overlayHtml = `
      <div id="bs-search-overlay" role="dialog" aria-modal="true" aria-label="Tìm kiếm sản phẩm và dịch vụ">
        <!-- Thanh Tìm Kiếm Phía Trên -->
        <div class="so-bar">
          <div class="so-icon-search">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </div>
          <input 
            type="text" 
            id="so-input" 
            class="so-input" 
            placeholder="Tìm sản phẩm, danh mục, phụ kiện, tra cứu đơn hàng..." 
            autocomplete="off"
            aria-label="Nhập từ khóa tìm kiếm"
          />
          <button type="button" id="so-btn-close" class="so-btn-close" aria-label="Đóng tìm kiếm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Phần Gợi Ý & Kết Quả -->
        <div class="so-suggestions">
          <div class="so-suggestions-inner" id="so-content">
            <!-- Nội dung sẽ được render động bằng JS -->
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', overlayHtml);
  }

  // 2. Render danh sách mặc định khi chưa nhập gì
  function renderDefaultSuggestions() {
    const contentEl = document.getElementById('so-content');
    if (!contentEl || !window.BS_SEARCH_DATA) return;

    const data = window.BS_SEARCH_DATA;
    let html = '';

    // Render các nhóm gợi ý (Danh mục & Dịch vụ)
    (data.defaultGroups || []).forEach((group) => {
      html += `
        <div class="so-group">
          <div class="so-group-title">${escapeHtml(group.title)}</div>
          <ul class="so-group-list">
      `;

      group.items.forEach((item) => {
        html += `
          <li>
            <a href="${item.url}" class="so-item">
              <svg class="so-item-arrow" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
              <span>${escapeHtml(item.text)}</span>
            </a>
          </li>
        `;
      });

      html += `
          </ul>
        </div>
      `;
    });

    // Render Trending Chips
    if (data.trendingKeywords && data.trendingKeywords.length > 0) {
      html += `
        <div class="so-trending">
          <div class="so-trending-title">TỪ KHÓA TÌM KIẾM PHỔ BIẾN</div>
          <div class="so-trending-chips">
      `;

      data.trendingKeywords.forEach((keyword) => {
        html += `
          <button type="button" class="so-chip" data-keyword="${escapeHtml(keyword)}">
            ${escapeHtml(keyword)}
          </button>
        `;
      });

      html += `
          </div>
        </div>
      `;
    }

    contentEl.innerHTML = html;
    bindChipEvents();
  }

  // 3. Render kết quả khi gõ text
  function renderSearchResults(query) {
    const contentEl = document.getElementById('so-content');
    if (!contentEl || !window.BS_SEARCH_DATA) return;

    const queryClean = query.trim().toLowerCase();
    if (!queryClean) {
      renderDefaultSuggestions();
      return;
    }

    const data = window.BS_SEARCH_DATA;
    const items = data.searchableItems || [];
    const categories = data.categories || [];
    const services = data.services || [];

    // Lọc sản phẩm
    const matchedProducts = items.filter(item => 
      item.name.toLowerCase().includes(queryClean) || 
      item.category.toLowerCase().includes(queryClean)
    );

    // Lọc danh mục phù hợp
    const matchedCategories = categories.filter(cat => 
      cat.name.toLowerCase().includes(queryClean) || 
      cat.desc.toLowerCase().includes(queryClean) ||
      cat.slug.includes(queryClean)
    );

    // Lọc dịch vụ phù hợp
    const matchedServices = services.filter(srv => 
      srv.name.toLowerCase().includes(queryClean) || 
      srv.desc.toLowerCase().includes(queryClean)
    );

    const hasResults = matchedProducts.length > 0 || matchedCategories.length > 0 || matchedServices.length > 0;

    if (!hasResults) {
      contentEl.innerHTML = `
        <div class="so-no-results">
          <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <p>Không tìm thấy kết quả phù hợp cho "<strong>${escapeHtml(query)}</strong>"</p>
          <p style="font-size: 13px; margin-top: 8px;">Thử tìm với các từ khóa: <em>"Cầu vồng"</em>, <em>"Gundam"</em>, <em>"Xe đua"</em>, <em>"Đồng hồ"</em>, <em>"Kìm"</em>...</p>
          <div style="margin-top: 20px;">
            <a href="category.html?search=${encodeURIComponent(queryClean)}" class="btn btn-primary" style="padding: 10px 22px; font-size: 13px; border-radius: 99px;">
              Tìm kiếm toàn bộ cửa hàng cho "${escapeHtml(query)}" &rarr;
            </a>
          </div>
        </div>
      `;
      return;
    }

    let html = '';

    // Khối 1: Danh mục gợi ý phù hợp
    if (matchedCategories.length > 0) {
      html += `
        <div class="so-group">
          <div class="so-group-title">DANH MỤC PHÙ HỢP (${matchedCategories.length})</div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px;">
      `;
      matchedCategories.forEach(cat => {
        html += `
          <a href="${cat.url}" class="so-meta-item">
            <div>
              <div class="so-meta-title">📁 ${highlightMatch(cat.name, queryClean)}</div>
              <div class="so-meta-desc">${escapeHtml(cat.desc)}</div>
            </div>
            <span style="color: var(--primary, #1E6B35); font-weight: 700; font-size: 14px;">&rarr;</span>
          </a>
        `;
      });
      html += `
          </div>
        </div>
      `;
    }

    // Khối 2: Dịch vụ & Tiện ích phù hợp
    if (matchedServices.length > 0) {
      html += `
        <div class="so-group">
          <div class="so-group-title">DỊCH VỤ & TIỆN ÍCH (${matchedServices.length})</div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px;">
      `;
      matchedServices.forEach(srv => {
        html += `
          <a href="${srv.url}" class="so-meta-item">
            <div>
              <div class="so-meta-title">${srv.icon || 'ℹ️'} ${highlightMatch(srv.name, queryClean)}</div>
              <div class="so-meta-desc">${escapeHtml(srv.desc)}</div>
            </div>
            <span style="color: var(--primary, #1E6B35); font-weight: 700; font-size: 14px;">&rarr;</span>
          </a>
        `;
      });
      html += `
          </div>
        </div>
      `;
    }

    // Khối 3: Sản phẩm khớp từ khóa
    if (matchedProducts.length > 0) {
      html += `
        <div class="so-group">
          <div class="so-group-title">SẢN PHẨM KHỚP TỪ KHÓA (${matchedProducts.length})</div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
      `;

      matchedProducts.slice(0, 8).forEach(item => {
        const highlightedName = highlightMatch(item.name, queryClean);
        const formattedPrice = item.price ? Number(item.price).toLocaleString('vi-VN') + ' đ' : '';
        const imgSrc = item.image || 'images/logo.png';

        html += `
          <a href="${item.url}" class="so-product-item">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}" class="so-product-thumb" onerror="this.src='images/logo.png'">
            <div class="so-product-info">
              <div class="so-product-name">${highlightedName}</div>
              <div class="so-product-meta">
                <span class="so-product-cat">${escapeHtml(item.category)}</span>
                ${formattedPrice ? `<span class="so-product-price">${formattedPrice}</span>` : ''}
              </div>
            </div>
            <svg class="so-item-arrow" style="opacity: 1;" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
        `;
      });

      html += `
          </div>
          <div style="margin-top: 14px; text-align: center;">
            <a href="category.html?search=${encodeURIComponent(queryClean)}" class="btn btn-outline" style="padding: 10px 24px; font-size: 13px; font-weight: 700; border-radius: 99px;">
              Xem tất cả ${matchedProducts.length} kết quả trên trang danh mục &rarr;
            </a>
          </div>
        </div>
      `;
    }

    contentEl.innerHTML = html;
  }

  // Tải danh sách sản phẩm thật từ API để kết quả tìm kiếm luôn chuẩn xác
  async function fetchLiveProducts() {
    try {
      const res = await fetch('/api/products?limit=100');
      const data = await res.json();
      if (data && data.success && Array.isArray(data.products) && data.products.length > 0) {
        if (!window.BS_SEARCH_DATA) window.BS_SEARCH_DATA = {};
        window.BS_SEARCH_DATA.searchableItems = data.products.map(p => ({
          id: p._id,
          name: p.name,
          category: p.categoryName || 'Mô hình',
          categorySlug: p.categorySlug || '',
          price: p.price,
          image: (p.images && p.images.length > 0) ? p.images[0] : 'images/logo.png',
          url: `product.html?id=${p._id}`
        }));
      }
    } catch (e) {
      console.warn('[Search] Không thể kết nối API sản phẩm:', e);
    }
  }

  // Bind event cho Trending Chips
  function bindChipEvents() {
    const chips = document.querySelectorAll('#bs-search-overlay .so-chip');
    const inputEl = document.getElementById('so-input');
    chips.forEach(chip => {
      chip.addEventListener('click', function () {
        const keyword = this.getAttribute('data-keyword');
        if (inputEl && keyword) {
          inputEl.value = keyword;
          renderSearchResults(keyword);
          inputEl.focus();
        }
      });
    });
  }

  // Utility highlight từ khóa khớp
  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
    return escapeHtml(text).replace(regex, '<mark>$1</mark>');
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // 4. Các hàm Bật / Đóng Overlay
  function openOverlay() {
    const overlay = document.getElementById('bs-search-overlay');
    const inputEl = document.getElementById('so-input');
    if (!overlay) return;

    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden'; // Khóa scroll trang sau

    if (inputEl) {
      inputEl.value = '';
      renderDefaultSuggestions();
      setTimeout(() => inputEl.focus(), 100);
    }
  }

  function closeOverlay() {
    const overlay = document.getElementById('bs-search-overlay');
    if (!overlay) return;

    overlay.classList.remove('is-open');
    document.body.style.overflow = ''; // Mở lại scroll
  }

  // 5. Khởi tạo & Đăng ký Sự kiện
  function init() {
    injectSearchOverlay();
    fetchLiveProducts();

    const overlay = document.getElementById('bs-search-overlay');
    const closeBtn = document.getElementById('so-btn-close');
    const inputEl = document.getElementById('so-input');

    // Nút đóng
    if (closeBtn) {
      closeBtn.addEventListener('click', closeOverlay);
    }

    // Đóng bằng phím ESC
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
        closeOverlay();
      }
    });

    // Lắng nghe sự kiện gõ phím tìm kiếm & Enter
    if (inputEl) {
      inputEl.addEventListener('input', function () {
        renderSearchResults(this.value);
      });
      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          const val = this.value.trim();
          if (val) {
            window.location.href = `category.html?search=${encodeURIComponent(val)}`;
          }
        }
      });
    }

    // Đăng ký mở overlay cho nút search trên Header
    document.addEventListener('click', function (e) {
      const searchTrigger = e.target.closest('#search-toggle-btn, .search-btn, [data-action="open-search"]');
      if (searchTrigger) {
        e.preventDefault();
        openOverlay();
      }
    });
  }

  // Chạy khi DOM đã sẵn sàng
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export hàm ra window để trigger từ nơi khác nếu cần
  window.BinhStoreSearch = {
    open: openOverlay,
    close: closeOverlay,
    sync: fetchLiveProducts
  };

})();
