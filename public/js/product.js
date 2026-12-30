/**
 * PRODUCT DETAIL PAGE LOGIC - BÌNH STORE
 * 1. Hiển thị chi tiết sản phẩm 2 cột, dải 5 thumbnail, zoom ảnh scale(1.03)
 * 2. BẮT BUỘC: 5 SẢN PHẨM ĐỀ XUẤT ("CÓ THỂ BẠN CŨNG THÍCH") kèm Carousel kéo chuột
 * 3. Tabs underline thông số kỹ thuật, đánh giá và mua hàng
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    window.location.href = 'category.html';
    return;
  }

  try {
    const data = await window.bsApi.getProductDetail(productId);
    if (!data.success || !data.product) {
      alert('Không tìm thấy thông tin sản phẩm');
      window.location.href = 'category.html';
      return;
    }

    const product = data.product;
    renderProductDetails(product);
    renderReviews(data.reviews || []);

    // BẮT BUỘC: Lấy và hiển thị 5 sản phẩm đề xuất
    loadRecommendations(product._id);

    // Khởi tạo khu vực đánh giá (kiểm tra quyền đánh giá: chỉ người đã mua)
    initReviewSection(product);

  } catch (error) {
    console.error('Lỗi tải sản phẩm:', error);
  }
});

function renderProductDetails(product) {
  document.title = `${product.name} | Bình Store`;

  // Breadcrumb
  const breadcrumb = document.getElementById('product-breadcrumb');
  if (breadcrumb) {
    breadcrumb.innerHTML = `
      <a href="index.html">Trang chủ</a> / 
      <a href="category.html?category=${product.categorySlug}">${product.categoryName}</a> / 
      <span>${product.name}</span>
    `;
  }

  // Gallery: Ảnh chính & dải 5 thumbnail
  const mainImg = document.getElementById('main-product-img');
  const thumbsContainer = document.getElementById('product-thumbnails-container');

  const images = Array.isArray(product.images) && product.images.length > 0 
    ? product.images 
    : ['images/placeholder.png'];

  if (mainImg) {
    mainImg.src = images[0];
    mainImg.alt = product.name;
    mainImg.onerror = function() {
      this.onerror = null;
      this.src = 'images/placeholder.png';
    };
  }

  if (thumbsContainer) {
    thumbsContainer.innerHTML = images.slice(0, 5).map((img, idx) => `
      <div class="thumbnail-item ${idx === 0 ? 'active' : ''}" data-src="${img}">
        <img src="${img}" alt="Thumbnail ${idx + 1}" onerror="this.onerror=null; this.src='images/placeholder.png';">
      </div>
    `).join('');

    const thumbs = thumbsContainer.querySelectorAll('.thumbnail-item');
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        if (mainImg) {
          mainImg.src = thumb.getAttribute('data-src');
        }
      });
    });
  }

  setupProductImageViewer(mainImg, images);

  // Thông tin bên phải
  const titleEl = document.getElementById('product-title');
  if (titleEl) titleEl.textContent = product.name;

  const skuEl = document.getElementById('product-sku');
  if (skuEl) skuEl.textContent = `MÃ SKU: ${product.sku}`;

  const priceEl = document.getElementById('product-price');
  if (priceEl) {
    priceEl.textContent = window.bsCart.formatVND(product.price);
  }

  const stockEl = document.getElementById('product-stock-status');
  if (stockEl) {
    stockEl.textContent = product.inStock ? `Còn hàng (${product.stockCount} sản phẩm)` : 'Tạm hết hàng';
    if (!product.inStock) stockEl.style.color = '#e53935';
  }

  // Bullets đặc điểm
  const bulletsEl = document.getElementById('product-bullets-list');
  if (bulletsEl) {
    bulletsEl.innerHTML = (product.bullets || []).map(b => `<li>${b}</li>`).join('');
  }

  // Bộ chọn số lượng
  const qtyInput = document.getElementById('product-qty-input');
  const btnMinus = document.getElementById('qty-minus-btn');
  const btnPlus = document.getElementById('qty-plus-btn');

  if (btnMinus && qtyInput) {
    btnMinus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value, 10) || 1;
      if (val > 1) qtyInput.value = val - 1;
    });
  }
  if (btnPlus && qtyInput) {
    btnPlus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value, 10) || 1;
      if (val < product.stockCount) qtyInput.value = val + 1;
    });
  }

  // Nút THÊM VÀO GIỎ
  const btnAddToCart = document.getElementById('btn-add-to-cart');
  if (btnAddToCart) {
    btnAddToCart.addEventListener('click', () => {
      const qty = parseInt(qtyInput ? qtyInput.value : 1, 10);
      window.bsCart.addItem(product, qty);
    });
  }

  // Nút MUA NGAY
  const btnBuyNow = document.getElementById('btn-buy-now');
  if (btnBuyNow) {
    btnBuyNow.addEventListener('click', () => {
      const qty = parseInt(qtyInput ? qtyInput.value : 1, 10);
      window.bsCart.addItem(product, qty);
      window.location.href = 'checkout.html';
    });
  }

  // Tabs nội dung chi tiết
  const tabDesc = document.getElementById('tab-content-desc');
  if (tabDesc) tabDesc.innerHTML = `<p>${product.description}</p>`;

  const tabSpecs = document.getElementById('tab-content-specs');
  if (tabSpecs && product.specs) {
    tabSpecs.innerHTML = `
      <table style="width: 100%; border-collapse: collapse;">
        <tr style="border-bottom: var(--border-hairline);"><td style="padding: 10px; font-weight: 600;">Số lượng mảnh ghép</td><td style="padding: 10px;">${product.specs.pieces} chi tiết</td></tr>
        <tr style="border-bottom: var(--border-hairline);"><td style="padding: 10px; font-weight: 600;">Chất liệu</td><td style="padding: 10px;">${product.specs.material}</td></tr>
        <tr style="border-bottom: var(--border-hairline);"><td style="padding: 10px; font-weight: 600;">Kích thước mô hình</td><td style="padding: 10px;">${product.specs.dimensions}</td></tr>
        <tr style="border-bottom: var(--border-hairline);"><td style="padding: 10px; font-weight: 600;">Trọng lượng</td><td style="padding: 10px;">${product.specs.weight}</td></tr>
        <tr style="border-bottom: var(--border-hairline);"><td style="padding: 10px; font-weight: 600;">Xuất xứ & Thương hiệu</td><td style="padding: 10px;">${product.specs.origin}</td></tr>
      </table>
    `;
  }

  // Underline Tab switching
  const tabBtns = document.querySelectorAll('.tabs-underline__btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-panel').forEach(p => p.style.display = 'none');
      const activePanel = document.getElementById(`tab-content-${target}`);
      if (activePanel) activePanel.style.display = 'block';
    });
  });
}

// BẮT BUỘC: Tải chính xác 5 sản phẩm đề xuất
async function loadRecommendations(productId) {
  const container = document.getElementById('recommendations-track');
  if (!container) return;

  try {
    const res = await window.bsApi.getRecommendations(productId);
    if (res.success && res.recommendations && res.recommendations.length > 0) {
      // Đảm bảo hiển thị đúng 5 card
      container.innerHTML = res.recommendations.map(p => window.bsUI.renderProductCard(p)).join('');
      // Khởi tạo drag-to-scroll cho container đề xuất
      const dragWrap = container.closest('.carousel-drag-container');
      if (dragWrap && window.initDragScroll) {
        window.initDragScroll(dragWrap);
      }
    }
  } catch (err) {
    console.error('Lỗi tải 5 sản phẩm đề xuất:', err);
  }
}

function setupProductImageViewer(mainImg, images) {
  const imageWrap = mainImg && mainImg.closest('.product-main-image-wrap');
  if (!imageWrap) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'product-image-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Ảnh sản phẩm phóng to');
  lightbox.innerHTML = `
    <button class="product-image-lightbox__nav product-image-lightbox__prev" type="button" aria-label="Ảnh trước">&#8249;</button>
    <button class="product-image-lightbox__close" type="button" aria-label="Đóng ảnh">&times;</button>
    <img class="product-image-lightbox__image" alt="">
    <button class="product-image-lightbox__nav product-image-lightbox__next" type="button" aria-label="Ảnh tiếp theo">&#8250;</button>
    <span class="product-image-lightbox__hint">Nhấn Esc hoặc bấm bên ngoài để đóng</span>
  `;
  document.body.appendChild(lightbox);
  const lightboxImage = lightbox.querySelector('img');
  const closeButton = lightbox.querySelector('.product-image-lightbox__close');
  const previousButton = lightbox.querySelector('.product-image-lightbox__prev');
  const nextButton = lightbox.querySelector('.product-image-lightbox__next');
  let activeImageIndex = 0;

  const showImage = index => {
    activeImageIndex = (index + images.length) % images.length;
    lightboxImage.src = images[activeImageIndex];
    lightboxImage.alt = mainImg.alt;
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('image-lightbox-open');
  };

  mainImg.addEventListener('click', () => {
    const currentIndex = images.indexOf(mainImg.getAttribute('src'));
    showImage(currentIndex < 0 ? 0 : currentIndex);
    lightbox.classList.add('is-open');
    document.body.classList.add('image-lightbox-open');
    closeButton.focus();
  });
  closeButton.addEventListener('click', closeLightbox);
  previousButton.addEventListener('click', () => showImage(activeImageIndex - 1));
  nextButton.addEventListener('click', () => showImage(activeImageIndex + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showImage(activeImageIndex - 1);
    if (event.key === 'ArrowRight') showImage(activeImageIndex + 1);
  });
}

function renderReviews(reviews) {
  const container = document.getElementById('reviews-list-container');
  if (!container) return;

  if (reviews.length === 0) {
    container.innerHTML = '<p class="caption-xs" style="color: var(--muted); padding: 12px 0;">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên sở hữu và đánh giá sản phẩm!</p>';
    return;
  }

  container.innerHTML = reviews.map(r => `
    <div style="padding: var(--space-16) 0; border-bottom: var(--border-hairline);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <strong style="font-size: 14px; color: var(--ink);">${r.userName || 'Khách hàng'}</strong>
          ${r.isVerifiedBuyer ? '<span style="background: #e8f5e9; color: #2e7d32; font-size: 11px; padding: 2px 6px; border-radius: 4px; font-weight: 600;">✔ Đã mua hàng</span>' : ''}
          <span style="font-size: 12px; color: var(--muted);">${new Date(r.createdAt).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-US' : 'vi-VN')}</span>
        </div>
        <span style="color: #ff9800; font-size: 14px; letter-spacing: 2px;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
      </div>
      <p style="font-size: 14px; margin: 0; color: var(--body); line-height: 1.6;">${r.comment}</p>
    </div>
  `).join('');
}

async function initReviewSection(product) {
  const container = document.getElementById('review-action-area');
  if (!container) return;

  const currentUrl = encodeURIComponent(window.location.href);

  // 1. Kiểm tra trạng thái đăng nhập
  const token = localStorage.getItem('bs_token');
  if (!token) {
    container.innerHTML = `
      <div style="background: var(--surface); padding: var(--space-20); border-radius: var(--radius-md); border: var(--border-hairline); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
        <div>
          <div style="font-weight: 700; color: var(--ink); margin-bottom: 4px; font-size: 15px;">🔒 Bạn muốn đánh giá sản phẩm này?</div>
          <div style="font-size: 13px; color: var(--muted);">Chỉ khách hàng đã đặt mua sản phẩm tại Bình Store mới có thể gửi đánh giá.</div>
        </div>
        <a href="login.html?redirect=${currentUrl}" class="btn btn-primary" style="padding: 10px 20px; font-size: 13px;">ĐĂNG NHẬP ĐỂ ĐÁNH GIÁ</a>
      </div>
    `;
    return;
  }

  // 2. Kiểm tra điều kiện đánh giá từ server
  container.innerHTML = `
    <div style="background: var(--surface); padding: var(--space-20); border-radius: var(--radius-md); border: var(--border-hairline); text-align: center; color: var(--muted); font-size: 13px;">
      Đang kiểm tra quyền gửi đánh giá...
    </div>
  `;

  try {
    const res = await window.bsApi.checkCanReview(product._id);
    if (!res.canReview) {
      if (res.reason === 'already_reviewed') {
        container.innerHTML = `
          <div style="background: #f1f8e9; padding: var(--space-20); border-radius: var(--radius-md); border: 1px solid #c8e6c9;">
            <div style="font-weight: 700; color: #2e7d32; margin-bottom: 4px; font-size: 15px;">✔ Bạn đã gửi đánh giá cho sản phẩm này</div>
            <div style="font-size: 13px; color: #33691e;">Cảm ơn bạn đã đóng góp phản hồi quý giá giúp cộng đồng người mua hàng!</div>
          </div>
        `;
      } else if (res.reason === 'not_purchased') {
        container.innerHTML = `
          <div style="background: var(--surface); padding: var(--space-20); border-radius: var(--radius-md); border: var(--border-hairline);">
            <div style="font-weight: 700; color: var(--ink); margin-bottom: 4px; font-size: 15px;">🛍️ Đánh giá dành riêng cho khách hàng đã mua sản phẩm</div>
            <div style="font-size: 13px; color: var(--muted); line-height: 1.5;">Bạn chỉ có thể gửi đánh giá sau khi đã đặt hàng thành công sản phẩm này tại Bình Store. Hãy trải nghiệm sản phẩm để để lại nhận xét nhé!</div>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div style="background: var(--surface); padding: var(--space-20); border-radius: var(--radius-md); border: var(--border-hairline); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
            <div>
              <div style="font-weight: 700; color: var(--ink); margin-bottom: 4px; font-size: 15px;">🔒 Bạn muốn đánh giá sản phẩm này?</div>
              <div style="font-size: 13px; color: var(--muted);">${res.message || 'Vui lòng đăng nhập bằng tài khoản đã mua hàng để gửi nhận xét.'}</div>
            </div>
            <a href="login.html?redirect=${currentUrl}" class="btn btn-primary" style="padding: 10px 20px; font-size: 13px;">ĐĂNG NHẬP</a>
          </div>
        `;
      }
      return;
    }

    // 3. Đủ điều kiện: Hiển thị form đánh giá
    const userFullName = res.userName || (window.bsAuth && window.bsAuth.getCurrentUser()?.fullName) || 'Khách hàng';
    container.innerHTML = `
      <div style="background: var(--surface); padding: var(--space-24); border-radius: var(--radius-md); border: var(--border-hairline);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-16); flex-wrap: wrap; gap: 8px;">
          <h3 class="heading-xs" style="margin: 0;">VIẾT ĐÁNH GIÁ CỦA BẠN</h3>
          <span style="background: #e8f5e9; color: #2e7d32; font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 4px;">
            ✔ Người mua đã xác thực ${res.orderCode ? `(Đơn: ${res.orderCode})` : ''}
          </span>
        </div>
        <form id="review-form">
          <div style="margin-bottom: var(--space-12);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Người đánh giá</label>
            <input type="text" id="review-name" class="form-input" value="${userFullName}" readonly style="background: rgba(0,0,0,0.03); cursor: not-allowed;">
          </div>
          <div style="margin-bottom: var(--space-12);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Điểm đánh giá</label>
            <select id="review-rating" class="form-input" required>
              <option value="5">5 Sao - Rất tuyệt vời ★★★★★</option>
              <option value="4">4 Sao - Tốt ★★★★☆</option>
              <option value="3">3 Sao - Bình thường ★★★☆☆</option>
              <option value="2">2 Sao - Kém ★★☆☆☆</option>
              <option value="1">1 Sao - Rất kém ★☆☆☆☆</option>
            </select>
          </div>
          <div style="margin-bottom: var(--space-16);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Nội dung cảm nhận</label>
            <textarea id="review-comment" class="form-input" rows="4" required placeholder="Chia sẻ cảm nhận thực tế về chất lượng khớp nối, màu sắc, hướng dẫn lắp ráp..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary" id="btn-submit-review">GỬI ĐÁNH GIÁ</button>
        </form>
      </div>
    `;

    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = document.getElementById('btn-submit-review');
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'ĐANG GỬI...';

        const rating = document.getElementById('review-rating').value;
        const comment = document.getElementById('review-comment').value.trim();

        try {
          const addRes = await window.bsApi.addReview(product._id, { rating, comment });
          if (addRes.success) {
            alert('Cảm ơn bạn đã gửi đánh giá sản phẩm thành công!');
            // Tải lại chi tiết để cập nhật danh sách đánh giá
            const updated = await window.bsApi.getProductDetail(product._id);
            if (updated.success) {
              renderReviews(updated.reviews || []);
            }
            // Khởi tạo lại để hiển thị trạng thái đã đánh giá
            initReviewSection(product);
          } else {
            alert(addRes.message || 'Lỗi khi gửi đánh giá');
          }
        } catch (err) {
          console.error(err);
          alert(err.message || 'Không thể gửi đánh giá. Vui lòng kiểm tra lại kết nối!');
        } finally {
          btnSubmit.disabled = false;
          btnSubmit.textContent = 'GỬI ĐÁNH GIÁ';
        }
      });
    }
  } catch (err) {
    console.error('Lỗi kiểm tra quyền đánh giá:', err);
    // Nếu người dùng đã đăng nhập, cho phép hiển thị form trực tiếp (máy chủ sẽ xác thực khi gửi)
    const currentUser = (window.bsAuth && window.bsAuth.getCurrentUser()) || { fullName: 'Khách hàng' };
    container.innerHTML = `
      <div style="background: var(--surface); padding: var(--space-24); border-radius: var(--radius-md); border: var(--border-hairline);">
        <h3 class="heading-xs" style="margin-bottom: var(--space-16);">VIẾT ĐÁNH GIÁ CỦA BẠN</h3>
        <form id="review-form">
          <div style="margin-bottom: var(--space-12);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Người đánh giá</label>
            <input type="text" id="review-name" class="form-input" value="${currentUser.fullName || 'Khách hàng'}" readonly style="background: rgba(0,0,0,0.03); cursor: not-allowed;">
          </div>
          <div style="margin-bottom: var(--space-12);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Điểm đánh giá</label>
            <select id="review-rating" class="form-input" required>
              <option value="5">5 Sao - Rất tuyệt vời ★★★★★</option>
              <option value="4">4 Sao - Tốt ★★★★☆</option>
              <option value="3">3 Sao - Bình thường ★★★☆☆</option>
              <option value="2">2 Sao - Kém ★★☆☆☆</option>
              <option value="1">1 Sao - Rất kém ★☆☆☆☆</option>
            </select>
          </div>
          <div style="margin-bottom: var(--space-16);">
            <label style="display: block; font-weight: 600; margin-bottom: 4px;">Nội dung cảm nhận</label>
            <textarea id="review-comment" class="form-input" rows="4" required placeholder="Chia sẻ cảm nhận thực tế về chất lượng khớp nối, màu sắc, hướng dẫn lắp ráp..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary" id="btn-submit-review">GỬI ĐÁNH GIÁ</button>
        </form>
      </div>
    `;

    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = document.getElementById('btn-submit-review');
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'ĐANG GỬI...';

        const rating = document.getElementById('review-rating').value;
        const comment = document.getElementById('review-comment').value.trim();

        try {
          const addRes = await window.bsApi.addReview(product._id, { rating, comment });
          if (addRes.success) {
            alert('Cảm ơn bạn đã gửi đánh giá sản phẩm thành công!');
            const updated = await window.bsApi.getProductDetail(product._id);
            if (updated.success) {
              renderReviews(updated.reviews || []);
            }
            initReviewSection(product);
          } else {
            alert(addRes.message || 'Lỗi khi gửi đánh giá');
          }
        } catch (submitErr) {
          console.error(submitErr);
          alert(submitErr.message || 'Không thể gửi đánh giá. Vui lòng thử lại!');
        } finally {
          btnSubmit.disabled = false;
          btnSubmit.textContent = 'GỬI ĐÁNH GIÁ';
        }
      });
    }
  }
}
