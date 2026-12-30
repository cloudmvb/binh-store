/**
 * HELPCENTER.JS — BÌNH STORE
 * Widget Help Center (UI Tĩnh) chuẩn theo thương hiệu GRIMMS
 * Hỗ trợ chuyển đổi mượt mà giữa các màn hình (Screen Navigation):
 *   - Screen 1: Categories (Màn hình chính)
 *   - Screen 2: Danh sách câu hỏi theo danh mục / View all / Search
 *   - Screen 3: Chi tiết nội dung câu trả lời
 */

(function () {
  'use strict';

  // State quản lý widget
  const state = {
    currentScreen: 'home', // 'home' | 'questions' | 'detail'
    currentCategory: null,  // key của category đang xem (hoặc null nếu xem all)
    currentQuestionId: null,
    isExpanded: false
  };

  // ─────────────────────────────────────────────────────────────
  // 1. Tạo cấu trúc DOM đầy đủ cho Widget
  // ─────────────────────────────────────────────────────────────
  function createWidgetHTML() {
    const root = document.createElement('div');
    root.id = 'hc-widget-root';
    root.innerHTML = `
      <!-- ── 1. NÚT TRÒN NỔI (FAB) ── -->
      <button id="hc-fab" aria-label="Open Help Center" title="Help Center">
        <svg class="hc-face" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M10.5 7H21.5C24.5 7 26.8 9.3 26.8 12.3V24.2C26.8 24.8 26 25.2 25.4 24.6C24.3 23.5 22.8 22.5 21.2 22.5H10.5C7.5 22.5 5.2 20.2 5.2 17.2V12.3C5.2 9.3 7.5 7 10.5 7Z" fill="#FFFFFF"/>
          <rect class="hc-eye hc-eye-left" x="11.5" y="12" width="2.8" height="5.8" rx="1.4" fill="#55B165"/>
          <rect class="hc-eye hc-eye-right" x="17.7" y="12" width="2.8" height="5.8" rx="1.4" fill="#55B165"/>
        </svg>
        <span class="hc-badge" id="hc-badge">1</span>
      </button>

      <!-- ── 2. KHUNG WIDGET CHÍNH ── -->
      <div id="hc-panel" role="dialog" aria-modal="true" aria-label="Help Center">

        <!-- ══════════════════════════════════════════════════════
             SCREEN 1: CATEGORIES (MÀN HÌNH CHÍNH)
             ══════════════════════════════════════════════════════ -->
        <div class="hc-screen" id="hc-screen-home">
          <!-- Header trang chủ -->
          <div class="hc-home-header">
            <div class="hc-brand">
              <img class="hc-brand-logo" src="images/logo.png" alt="Bình Store">
              <span class="hc-brand-text">BÌNH STORE</span>
            </div>
            <button class="hc-icon-btn hc-close-trigger" aria-label="Đóng Help Center" title="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <!-- Lời chào -->
          <div class="hc-greeting">
            <h1 class="hc-greeting-title">Hi 👋</h1>
            <p class="hc-greeting-sub">Chúng tôi có thể giúp gì cho bạn?</p>
          </div>

          <!-- Body cuộn -->
          <div class="hc-home-body">
            <!-- Card Contact us -->
            <div class="hc-contact-card">
              <div class="hc-contact-title">Liên hệ hỗ trợ</div>
              <div class="hc-contact-status">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#242422" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>Hỗ trợ trực tuyến · 08:30 - 21:30</span>
              </div>
              <a href="https://wa.me/84336245664" target="_blank" rel="noopener noreferrer" class="hc-whatsapp-btn" aria-label="WhatsApp Support" title="Chat on WhatsApp">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFFFFF">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
              </a>
            </div>

            <!-- Card Categories -->
            <div class="hc-categories-card">
              <div class="hc-categories-header">
                <div class="hc-categories-title">Danh mục</div>
                <button type="button" class="hc-view-all-link" id="hc-view-all-btn">Xem tất cả</button>
              </div>

              <ul class="hc-category-list" id="hc-category-list">
                <!-- 4 items được render động từ FAQ_CATEGORIES -->
              </ul>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════════════════════════════
             SCREEN 2: DANH SÁCH CÂU HỎI THEO DANH MỤC
             ══════════════════════════════════════════════════════ -->
        <div class="hc-screen is-hidden" id="hc-screen-questions">
          <!-- Header màn hình danh sách -->
          <div class="hc-screen-header">
            <div class="hc-header-left">
              <button class="hc-back-btn" id="hc-btn-back-to-home" aria-label="Quay lại Categories" title="Back">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
              </button>
              <h2 class="hc-screen-title" id="hc-questions-title">Trợ giúp</h2>
            </div>
            <div class="hc-header-actions">
              <button class="hc-icon-btn hc-expand-trigger" aria-label="Mở rộng khung" title="Expand / Restore">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <polyline points="9 21 3 21 3 15"></polyline>
                  <line x1="21" y1="3" x2="14" y2="10"></line>
                  <line x1="3" y1="21" x2="10" y2="14"></line>
                </svg>
              </button>
              <button class="hc-icon-btn hc-close-trigger" aria-label="Đóng Help Center" title="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <!-- Thanh tìm kiếm -->
          <div class="hc-search-bar">
            <span class="hc-search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A7A7A7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </span>
            <input
              type="text"
              class="hc-search-input"
              id="hc-search-input"
              placeholder="Tìm kiếm câu hỏi trợ giúp..."
              autocomplete="off"
              aria-label="Tìm kiếm câu hỏi"
            >
          </div>

          <!-- Body danh sách câu hỏi -->
          <div class="hc-questions-body">
            <div class="hc-questions-card">
              <ul class="hc-question-list" id="hc-question-list">
                <!-- Danh sách câu hỏi render bởi JS -->
              </ul>
              <div class="hc-empty-state" id="hc-empty-state" style="display:none;">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A7A7A7" stroke-width="1.5">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <p>Không tìm thấy câu hỏi phù hợp với tìm kiếm của bạn.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════════════════════════════
             SCREEN 3: CHI TIẾT CÂU TRẢ LỜI
             ══════════════════════════════════════════════════════ -->
        <div class="hc-screen is-hidden" id="hc-screen-detail">
          <!-- Header chi tiết -->
          <div class="hc-screen-header">
            <div class="hc-header-left">
              <button class="hc-back-btn" id="hc-btn-back-to-questions" aria-label="Quay lại danh sách" title="Back">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
              </button>
              <h2 class="hc-screen-title">Trợ giúp</h2>
            </div>
            <div class="hc-header-actions">
              <button class="hc-icon-btn hc-expand-trigger" aria-label="Mở rộng khung" title="Expand / Restore">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <polyline points="9 21 3 21 3 15"></polyline>
                  <line x1="21" y1="3" x2="14" y2="10"></line>
                  <line x1="3" y1="21" x2="10" y2="14"></line>
                </svg>
              </button>
              <button class="hc-icon-btn hc-close-trigger" aria-label="Đóng Help Center" title="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <!-- Body chi tiết -->
          <div class="hc-detail-body">
            <div class="hc-detail-card">
              <h3 class="hc-detail-question-title" id="hc-detail-question-title"></h3>
              <div class="hc-detail-answer-content" id="hc-detail-answer-content"></div>

              <div class="hc-detail-footer">
                <div class="hc-detail-footer-text">
                  <p>Vẫn còn thắc mắc?</p>
                  <span>Nhân viên tư vấn 8:00 – 22:00</span>
                </div>
                <a href="tel:0336245664" class="hc-call-btn">
                  <span>📞 Hotline 0336245664</span>
                </a>
              </div>
            </div>
          </div>
        </div>

      </div><!-- /#hc-panel -->
    `;

    document.body.appendChild(root);
  }

  // ─────────────────────────────────────────────────────────────
  // 2. Render Categories trên Screen 1
  // ─────────────────────────────────────────────────────────────
  function renderCategories() {
    const list = document.getElementById('hc-category-list');
    if (!list) return;

    list.innerHTML = '';

    FAQ_CATEGORIES.forEach(function (cat) {
      const li = document.createElement('li');
      li.className = 'hc-category-item';
      li.setAttribute('data-category', cat.key);
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');

      li.innerHTML = `
        <span class="hc-cat-icon" aria-hidden="true">
          <!-- Icon giỏ hàng chuẩn SVG stroke #000000 stroke-width 1.5 -->
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
        </span>
        <div class="hc-cat-info">
          <div class="hc-cat-name">${cat.label}</div>
          <div class="hc-cat-count">${cat.count} bài viết</div>
        </div>
        <span class="hc-cat-arrow" aria-hidden="true">›</span>
      `;

      li.addEventListener('click', function () {
        navigateToQuestions(cat.key);
      });

      li.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigateToQuestions(cat.key);
        }
      });

      list.appendChild(li);
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 3. Render danh sách câu hỏi trên Screen 2
  // ─────────────────────────────────────────────────────────────
  function renderQuestionList(items) {
    const list = document.getElementById('hc-question-list');
    const emptyState = document.getElementById('hc-empty-state');
    if (!list) return;

    list.innerHTML = '';

    if (!items || items.length === 0) {
      list.style.display = 'none';
      if (emptyState) emptyState.style.display = 'flex';
      return;
    }

    list.style.display = 'block';
    if (emptyState) emptyState.style.display = 'none';

    items.forEach(function (q) {
      const li = document.createElement('li');
      li.className = 'hc-question-item';
      li.setAttribute('data-id', q.id);
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');

      li.innerHTML = `
        <p class="hc-question-text">${q.question}</p>
        <span class="hc-question-arrow" aria-hidden="true">›</span>
      `;

      li.addEventListener('click', function () {
        navigateToDetail(q.id);
      });

      li.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigateToDetail(q.id);
        }
      });

      list.appendChild(li);
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 4. Chuyển đổi màn hình (Screen Navigation)
  // ─────────────────────────────────────────────────────────────
  function showScreen(screenName) {
    state.currentScreen = screenName;

    const screenHome = document.getElementById('hc-screen-home');
    const screenQuestions = document.getElementById('hc-screen-questions');
    const screenDetail = document.getElementById('hc-screen-detail');

    if (screenHome) screenHome.classList.add('is-hidden');
    if (screenQuestions) screenQuestions.classList.add('is-hidden');
    if (screenDetail) screenDetail.classList.add('is-hidden');

    if (screenName === 'home') {
      if (screenHome) screenHome.classList.remove('is-hidden');
    } else if (screenName === 'questions') {
      if (screenQuestions) screenQuestions.classList.remove('is-hidden');
    } else if (screenName === 'detail') {
      if (screenDetail) screenDetail.classList.remove('is-hidden');
    }
  }

  // Mở Screen 2 với danh mục cụ thể hoặc tất cả
  function navigateToQuestions(categoryKey) {
    state.currentCategory = categoryKey;

    const titleEl = document.getElementById('hc-questions-title');
    const searchInput = document.getElementById('hc-search-input');
    if (searchInput) searchInput.value = '';

    // Cập nhật tiêu đề màn hình 2
    if (titleEl) {
      if (categoryKey) {
        const cat = FAQ_CATEGORIES.find(function (c) { return c.key === categoryKey; });
        titleEl.textContent = cat ? cat.label : 'Trợ giúp';
      } else {
        titleEl.textContent = 'Tất cả câu hỏi';
      }
    }

    // Lọc danh sách câu hỏi theo category
    let items = FAQ_DATA;
    if (categoryKey) {
      items = FAQ_DATA.filter(function (item) {
        return item.categoryKey === categoryKey;
      });
    }

    renderQuestionList(items);
    showScreen('questions');

    const body = document.querySelector('.hc-questions-body');
    if (body) body.scrollTop = 0;
  }

  // Mở Screen 3 (Chi tiết câu hỏi)
  function navigateToDetail(questionId) {
    state.currentQuestionId = questionId;

    const q = FAQ_DATA.find(function (item) {
      return item.id === questionId;
    });
    if (!q) return;

    const titleEl = document.getElementById('hc-detail-question-title');
    const contentEl = document.getElementById('hc-detail-answer-content');

    if (titleEl) titleEl.textContent = q.question;
    if (contentEl) contentEl.innerHTML = q.answer;

    showScreen('detail');

    const body = document.querySelector('.hc-detail-body');
    if (body) body.scrollTop = 0;
  }

  // ─────────────────────────────────────────────────────────────
  // 5. Đóng / Mở Widget & Chế độ Expand
  // ─────────────────────────────────────────────────────────────
  function openPanel() {
    const panel = document.getElementById('hc-panel');
    const badge = document.getElementById('hc-badge');
    if (panel) {
      panel.classList.add('is-open');
    }
    if (badge) {
      badge.style.display = 'none';
    }
  }

  function closePanel() {
    const panel = document.getElementById('hc-panel');
    if (panel) {
      panel.classList.remove('is-open');
    }
  }

  function toggleExpand() {
    const panel = document.getElementById('hc-panel');
    if (!panel) return;
    state.isExpanded = !state.isExpanded;
    if (state.isExpanded) {
      panel.classList.add('is-expanded');
    } else {
      panel.classList.remove('is-expanded');
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 6. Xử lý Search filter trên Screen 2
  // ─────────────────────────────────────────────────────────────
  function handleSearchInput(e) {
    const q = (e.target.value || '').trim().toLowerCase();

    // Lọc trên category hiện tại nếu có, hoặc toàn bộ
    let baseItems = FAQ_DATA;
    if (state.currentCategory) {
      baseItems = FAQ_DATA.filter(function (item) {
        return item.categoryKey === state.currentCategory;
      });
    }

    if (!q) {
      renderQuestionList(baseItems);
      return;
    }

    const filtered = baseItems.filter(function (item) {
      return (
        item.question.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });

    renderQuestionList(filtered);
  }

  // ─────────────────────────────────────────────────────────────
  // 7. Gắn sự kiện (Event Listeners)
  // ─────────────────────────────────────────────────────────────
  function bindEvents() {
    // Nút FAB mở/đóng widget
    const fab = document.getElementById('hc-fab');
    if (fab) {
      fab.addEventListener('click', function () {
        const panel = document.getElementById('hc-panel');
        if (panel && panel.classList.contains('is-open')) {
          closePanel();
        } else {
          openPanel();
        }
      });
    }

    // Các nút Close ✕
    const closeButtons = document.querySelectorAll('.hc-close-trigger');
    closeButtons.forEach(function (btn) {
      btn.addEventListener('click', closePanel);
    });

    // Các nút Expand ⤢
    const expandButtons = document.querySelectorAll('.hc-expand-trigger');
    expandButtons.forEach(function (btn) {
      btn.addEventListener('click', toggleExpand);
    });

    // Nút "View all" trên Screen 1
    const viewAllBtn = document.getElementById('hc-view-all-btn');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function () {
        navigateToQuestions(null); // null = all questions
      });
    }

    // Nút quay lại Screen 1 từ Screen 2
    const backToHomeBtn = document.getElementById('hc-btn-back-to-home');
    if (backToHomeBtn) {
      backToHomeBtn.addEventListener('click', function () {
        showScreen('home');
      });
    }

    // Nút quay lại Screen 2 từ Screen 3
    const backToQuestionsBtn = document.getElementById('hc-btn-back-to-questions');
    if (backToQuestionsBtn) {
      backToQuestionsBtn.addEventListener('click', function () {
        showScreen('questions');
      });
    }

    // Input tìm kiếm
    const searchInput = document.getElementById('hc-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', handleSearchInput);
    }

    // Phím Escape đóng panel
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const panel = document.getElementById('hc-panel');
        if (panel && panel.classList.contains('is-open')) {
          closePanel();
        }
      }
    });

    // Click bên ngoài đóng panel
    document.addEventListener('click', function (e) {
      const panel = document.getElementById('hc-panel');
      const fabBtn = document.getElementById('hc-fab');
      if (
        panel &&
        panel.classList.contains('is-open') &&
        !panel.contains(e.target) &&
        fabBtn &&
        !fabBtn.contains(e.target)
      ) {
        closePanel();
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 8. Khởi chạy khi DOM sẵn sàng
  // ─────────────────────────────────────────────────────────────
  function init() {
    createWidgetHTML();
    renderCategories();
    bindEvents();
    showScreen('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
