/**
 * UI SERVICE & MICRO-INTERACTIONS MODULE - BINH STORE
 * Quan ly Navigation di dong, Toast, Search Debounce, IntersectionObserver, Card Renderer
 */

const ui = {
  // Tao thong bao Toast noi goc phai duoi
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span>${message}</span>
      <button style="background: none; border: none; color: inherit; cursor: pointer; font-size: 16px; padding: 0 4px;" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // Ham render the Card san pham chuan quy tac GRIMMS (0px, sharp edges, no box-shadow)
  renderProductCard(product) {
    const formattedPrice = window.bsCart ? window.bsCart.formatVND(product.price) : `${product.price.toLocaleString()} d`;
    const formattedOriginal = product.originalPrice 
      ? (window.bsCart ? window.bsCart.formatVND(product.originalPrice) : `${product.originalPrice.toLocaleString()} d`) 
      : '';
    const imgUrl = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : 'images/placeholder.png';
    const altImgUrl = Array.isArray(product.images) && product.images.length > 1 ? product.images[1] : null;

    return `
      <article class="product-card" data-id="${product._id}">
        <div class="product-card__image-wrap ${altImgUrl ? 'has-hover-image' : ''}">
          <a href="product.html?id=${product.slug || product._id}" style="width: 100%; height: 100%; display: block; position: relative;">
            <img src="${imgUrl}" alt="${product.name}" class="product-card__image product-card__image--primary" loading="lazy" onerror="this.onerror=null; this.src='images/placeholder.png';">
            ${altImgUrl ? `<img src="${altImgUrl}" alt="${product.name} - góc chụp khác" class="product-card__image product-card__image--hover" loading="lazy" onerror="this.onerror=null; this.src='images/placeholder.png';">` : ''}
          </a>
          ${product.isFeatured ? `<span class="product-card__badge">Nổi Bật</span>` : ''}
          <span class="product-card__badge-age">${product.ageRange || 'Mọi lứa tuổi'}</span>
          <button class="product-card__quick-add" data-id="${product._id}" title="Thêm vào giỏ hàng">
            + THÊM VÀO GIỎ
          </button>
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${product.categoryName || 'Đồ chơi lắp ráp'}</span>
          <h3 class="product-card__title">
            <a href="product.html?id=${product.slug || product._id}">${product.name}</a>
          </h3>
          <div class="product-card__price-row">
            <span class="product-card__price">${formattedPrice}</span>
            ${formattedOriginal ? `<span class="product-card__original-price">${formattedOriginal}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  },

  // ============================================================
  // SCROLL REVEAL - IntersectionObserver + Stagger + MutationObserver
  // ============================================================
  _revealObserver: null,

  initScrollReveal() {
    // Neu trinh duyet khong ho tro IntersectionObserver, hien tat ca ngay
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.product-card, .reveal-item').forEach(el => {
        el.classList.add('is-revealed');
      });
      return;
    }

    this._revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          this._revealObserver.unobserve(entry.target); // Chi can kich hoat 1 lan
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    // Quan sat cac element hien co tren trang
    this._observeAll();

    // MutationObserver: tu dong bat cac product-card moi duoc them vao DOM (render dong tu API)
    const domObserver = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType !== 1) return; // Chi xu ly Element nodes

          // Product card chinh no
          if (node.classList && node.classList.contains('product-card')) {
            this._observeElement(node, this._getCardIndexInParent(node));
          }

          // Product cards ben trong (VD: innerHTML duoc thay the ca grid)
          const cards = node.querySelectorAll ? node.querySelectorAll('.product-card') : [];
          cards.forEach((card, idx) => {
            this._observeElement(card, idx);
          });

          // Reveal items tong quat
          const revealItems = node.querySelectorAll ? node.querySelectorAll('.reveal-item') : [];
          revealItems.forEach((item, idx) => {
            this._observeElement(item, idx);
          });
        });
      });
    });

    // Theo doi toan bo body de bat moi thay doi DOM
    domObserver.observe(document.body, { childList: true, subtree: true });
  },

  _observeAll() {
    if (!this._revealObserver) return;

    // Product cards
    document.querySelectorAll('.product-card:not(.is-revealed)').forEach((card, idx) => {
      this._observeElement(card, idx);
    });

    // Reveal items tong quat
    document.querySelectorAll('.reveal-item:not(.is-revealed)').forEach((item, idx) => {
      this._observeElement(item, idx);
    });
  },

  _observeElement(el, idx = 0) {
    if (!this._revealObserver) return;
    // Tinh stagger delay theo vi tri trong hang (moi 6 element: 1 hang)
    const col = idx % 6;
    const delay = Math.min(col * 0.07, 0.35); // Toi da 0.35s
    el.style.setProperty('--reveal-delay', `${delay}s`);
    this._revealObserver.observe(el);
  },

  _getCardIndexInParent(card) {
    const parent = card.parentElement;
    if (!parent) return 0;
    return Array.from(parent.children).indexOf(card);
  },

  // Khoi tao cac su kien giao dien
  init() {
    // 1. Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (hamburger && drawer) {
      hamburger.addEventListener('click', () => {
        drawer.classList.toggle('open');
      });
      // Dong khi click ngoai
      document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !drawer.contains(e.target) && drawer.classList.contains('open')) {
          drawer.classList.remove('open');
        }
      });
    }

    // 2. Search Modal (Đã được chuyển sang Search Overlay mới)


    // 3. Xu ly nut "+ Them vao gio" nhanh tren toan trang (Event Delegation)
    document.addEventListener('click', async (e) => {
      const quickAddBtn = e.target.closest('.product-card__quick-add');
      if (quickAddBtn) {
        e.preventDefault();
        e.stopPropagation();
        const productId = quickAddBtn.getAttribute('data-id');
        try {
          const res = await window.bsApi.getProductDetail(productId);
          if (res.success && res.product) {
            window.bsCart.addItem(res.product, 1);
          }
        } catch (err) {
          console.error('Loi them nhanh gio hang:', err);
        }
      }
    });

    // 4. Newsletter form footer
    const newsletterForm = document.getElementById('footer-newsletter');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input[type="email"]');
        if (input && input.value) {
          this.showToast('Cảm ơn bạn đã đăng ký nhận bản tin từ Bình Store!', 'success');
          input.value = '';
        }
      });
    }

    // 5. Xu ly Header trong suot tai dau trang va dac lai khi cuon xuong
    const transparentHeader = document.querySelector('.site-header.is-transparent');
    if (transparentHeader) {
      const handleScroll = () => {
        if (window.scrollY > 50) {
          transparentHeader.classList.add('is-scrolled');
        } else {
          transparentHeader.classList.remove('is-scrolled');
        }
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll(); // Goi ngay luc khoi tao
    }

    // 6. Khoi tao Scroll Reveal
    this.initScrollReveal();
  },
};

window.bsUI = ui;

document.addEventListener('DOMContentLoaded', () => {
  ui.init();
});
