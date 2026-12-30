/**
 * PRELOADER & ASSET PRE-CACHING CONTROLLER - BÌNH STORE
 * - Điều khiển màn hình phủ toàn trang với nền trắng & logo kéo màu thu nhỏ
 * - Tự động tải trước (preload & decode) toàn bộ hình ảnh banner, video và đồ họa
 * - Giúp trang web vận hành mượt mà, không giật lag khi người dùng thao tác
 */

(function () {
  'use strict';

  // Chỉ cho phép preloader hiển thị ở Trang chủ và Danh mục sản phẩm
  const rawPath = (window.location.pathname || '').toLowerCase();
  const isHomePage = rawPath === '' || 
                     rawPath === '/' || 
                     rawPath.endsWith('/index.html') || 
                     rawPath.endsWith('\\index.html') || 
                     rawPath.endsWith('/index');
  const isCategoryPage = rawPath.includes('category.html') || 
                         rawPath.endsWith('/category') || 
                         rawPath.includes('/category/');

  const shouldShowPreloader = isHomePage || isCategoryPage;

  if (!shouldShowPreloader) {
    // Nếu không thuộc trang chủ hoặc danh mục sản phẩm, mở khóa cuộn ngay và dọn preloader
    if (document.documentElement) {
      document.documentElement.classList.remove('is-preloading');
    }
    const removePreloaderNow = () => {
      if (document.body) {
        document.body.classList.remove('is-preloading');
      }
      const el = document.getElementById('site-preloader');
      if (el) el.remove();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', removePreloaderNow);
    } else {
      removePreloaderNow();
    }
    window.bsPreloader = {
      complete: () => {},
      getProgress: () => 100,
      preloadImages: () => {},
      isFinished: () => true
    };
    return;
  }

  // Khóa cuộn ngay lập tức từ thẻ <html> và <body> để tránh giật giao diện
  if (document.documentElement) {
    document.documentElement.classList.add('is-preloading');
  }

  const isAdminPage = window.location.pathname.includes('admin');
  let preloaderEl = null;
  let statusTextEl = null;
  let percentEl = null;
  let currentProgress = 0;
  let targetProgress = 15;
  let isWindowLoaded = false;
  let isFinished = false;
  let animFrameId = null;
  const startTime = Date.now();
  const MIN_DISPLAY_TIME = 900; // Đảm bảo người dùng quan sát hiệu ứng kéo màu đầy đủ (~0.9s)

  // Danh sách tài nguyên quan trọng cần nạp trước theo từng trang
  const criticalImageUrls = new Set([
    'images/logo.png',
    'images/placeholder.png',
    'images/banners/home-hero-wooden.png',
    'images/banners/home-hero-stem.png',
    'images/banners/home-hero-architecture.png'
  ]);

  let totalMediaCount = 0;
  let loadedMediaCount = 0;

  // Lấy hoặc liên kết preloader trong DOM
  function getPreloader() {
    if (!preloaderEl) {
      preloaderEl = document.getElementById('site-preloader');
      if (preloaderEl) {
        bindElements();
      }
    }
    return preloaderEl;
  }

  function bindElements() {
    if (!preloaderEl) return;
    statusTextEl = preloaderEl.querySelector('#preloader-status-text');
    percentEl = preloaderEl.querySelector('#preloader-percent');
  }

  // Cập nhật DOM theo giá trị tiến độ hiện tại
  function renderProgress(val) {
    const el = getPreloader();
    if (!el) return;

    const rounded = Math.min(100, Math.max(0, Math.round(val)));
    
    // Cập nhật biến CSS để kéo lớp màu qua lớp xám và dịch vệt sáng laser
    el.style.setProperty('--preloader-progress', `${val}%`);
    el.setAttribute('data-progress', rounded.toString());

    if (percentEl) {
      percentEl.textContent = `${rounded}%`;
    }

    if (statusTextEl) {
      if (isCategoryPage) {
        if (rounded < 30) {
          statusTextEl.textContent = 'Khởi tạo danh mục...';
        } else if (rounded < 65) {
          statusTextEl.textContent = 'Đang nạp bộ sưu tập mô hình...';
        } else if (rounded < 92) {
          statusTextEl.textContent = 'Đang chuẩn bị danh sách sản phẩm...';
        } else {
          statusTextEl.textContent = 'Danh mục đã sẵn sàng!';
        }
      } else {
        if (rounded < 30) {
          statusTextEl.textContent = 'Khởi tạo tài nguyên...';
        } else if (rounded < 65) {
          statusTextEl.textContent = 'Đang tải trước ảnh & video banner...';
        } else if (rounded < 92) {
          statusTextEl.textContent = 'Đang tối ưu đồ họa mượt mà...';
        } else {
          statusTextEl.textContent = 'Tất cả tài nguyên đã sẵn sàng!';
        }
      }
    }
  }

  // ==========================================================================
  // HỆ THỐNG TẢI TRƯỚC (PRELOAD & PRE-CACHE) HÌNH ẢNH VÀ VIDEO
  // ==========================================================================

  // Tải trước một hình ảnh và giải mã bất đồng bộ (decode) vào bộ nhớ GPU
  function preloadImage(url) {
    return new Promise((resolve) => {
      if (!url) return resolve();
      const img = new Image();
      img.onload = () => {
        if ('decode' in img) {
          img.decode().then(resolve).catch(resolve);
        } else {
          resolve();
        }
      };
      img.onerror = resolve; // Không chặn tiến trình nếu ảnh bị lỗi 404
      img.src = url;
    });
  }

  // Tải trước và đệm video (pre-buffer) để khi phát không bị khựng
  function preloadVideo(videoEl) {
    return new Promise((resolve) => {
      if (!videoEl) return resolve();

      // Nếu video đã có dữ liệu frame đầu tiên
      if (videoEl.readyState >= 2) {
        return resolve();
      }

      videoEl.preload = 'auto';
      videoEl.setAttribute('preload', 'auto');

      let resolved = false;
      const onReady = () => {
        if (resolved) return;
        resolved = true;
        videoEl.removeEventListener('loadeddata', onReady);
        videoEl.removeEventListener('canplay', onReady);
        videoEl.removeEventListener('error', onReady);
        resolve();
      };

      videoEl.addEventListener('loadeddata', onReady, { once: true });
      videoEl.addEventListener('canplay', onReady, { once: true });
      videoEl.addEventListener('error', onReady, { once: true });

      try {
        videoEl.load();
      } catch (err) {
        resolve();
      }

      // Giới hạn thời gian chờ tối đa 1.8s cho video trên mạng yếu
      setTimeout(onReady, 1800);
    });
  }

  // Quét toàn bộ DOM để thu thập tất cả hình ảnh và video cần nạp trước
  function collectPageMedia() {
    // 1. Quét thẻ <img> trong DOM
    document.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src');
      if (src && !src.startsWith('data:')) {
        criticalImageUrls.add(src);
      }
    });

    // 2. Quét background-image inline (ví dụ trong slider hero banner)
    document.querySelectorAll('[style*="background-image"]').forEach((el) => {
      const bgMatch = el.style.backgroundImage.match(/url\(["']?([^"']+)["']?\)/);
      if (bgMatch && bgMatch[1]) {
        criticalImageUrls.add(bgMatch[1]);
      }
    });

    // 3. Quét thẻ <video>
    const videos = Array.from(document.querySelectorAll('video'));

    totalMediaCount = criticalImageUrls.size + videos.length;
    loadedMediaCount = 0;

    const onMediaLoaded = () => {
      loadedMediaCount++;
      if (totalMediaCount > 0) {
        const mediaRatio = loadedMediaCount / totalMediaCount;
        // Đẩy mục tiêu tiến độ theo tỷ lệ tải tài nguyên thực tế (tối đa 94% trước khi hoàn tất)
        targetProgress = Math.max(targetProgress, Math.min(94, Math.round(mediaRatio * 92)));
      }
    };

    // Tiến hành tải song song các hình ảnh
    criticalImageUrls.forEach((url) => {
      preloadImage(url).then(onMediaLoaded);
    });

    // Tiến hành đệm trước các video
    videos.forEach((video) => {
      preloadVideo(video).then(onMediaLoaded);
    });
  }

  // API mở rộng cho các trang có nạp API động (như sản phẩm nổi bật, catalog)
  function preloadImages(urls) {
    if (!Array.isArray(urls) || urls.length === 0) return;
    urls.forEach((url) => {
      if (url && !criticalImageUrls.has(url)) {
        criticalImageUrls.add(url);
        totalMediaCount++;
        preloadImage(url).then(() => {
          loadedMediaCount++;
          if (totalMediaCount > 0) {
            const mediaRatio = loadedMediaCount / totalMediaCount;
            targetProgress = Math.max(targetProgress, Math.min(94, Math.round(mediaRatio * 92)));
          }
        });
      }
    });
  }

  // Vòng lặp Animation Frame giúp chuyển động mượt mà ở tần số quét cao (60Hz / 120Hz)
  function stepAnimation() {
    if (isFinished) return;

    const elapsed = Date.now() - startTime;

    // Tiến trình tự nhiên theo thời gian tải thực tế
    if (isWindowLoaded) {
      if (elapsed >= MIN_DISPLAY_TIME) {
        targetProgress = 100;
      } else {
        targetProgress = Math.min(95, 30 + (elapsed / MIN_DISPLAY_TIME) * 65);
      }
    } else {
      // Khi trang đang tải tài nguyên: tiến dần lên 88%
      targetProgress = Math.min(88, Math.max(targetProgress, 20 + (elapsed / 2200) * 68));
    }

    // Nội suy mượt mà (Lerp easing)
    const diff = targetProgress - currentProgress;
    const stepSpeed = (isWindowLoaded && targetProgress === 100) ? 0.14 : 0.085;
    currentProgress += diff * stepSpeed;

    // Kiểm tra nếu đã chạm ngưỡng kết thúc
    if (currentProgress >= 99.4 && isWindowLoaded && elapsed >= MIN_DISPLAY_TIME) {
      currentProgress = 100;
      renderProgress(100);
      completePreloader();
      return;
    }

    renderProgress(currentProgress);
    animFrameId = requestAnimationFrame(stepAnimation);
  }

  // Kết thúc preloader và mở trang web cho người dùng tương tác
  function completePreloader() {
    if (isFinished) return;
    isFinished = true;
    if (animFrameId) cancelAnimationFrame(animFrameId);

    renderProgress(100);

    const el = getPreloader();
    if (el) {
      el.classList.add('is-completed');
    }

    // Tạm dừng 160ms để người dùng ngắm trọn vẹn logo rực rỡ đầy đủ màu sắc
    setTimeout(() => {
      if (el) {
        el.classList.add('is-done');
      }

      // Mở khóa cuộn trang
      if (document.documentElement) {
        document.documentElement.classList.remove('is-preloading');
      }
      if (document.body) {
        document.body.classList.remove('is-preloading');
      }

      // Phát sự kiện toàn cục thông báo trang đã sẵn sàng
      window.dispatchEvent(new CustomEvent('sitePreloaded', { detail: { duration: Date.now() - startTime } }));

      // Sau khi animation mờ dần 0.5s hoàn tất, ẩn hẳn khỏi luồng vẽ của browser
      setTimeout(() => {
        if (el && el.parentNode) {
          el.style.display = 'none';
        }
      }, 550);
    }, 180);
  }

  // Khởi động preloader và tiến trình tải trước media
  function start() {
    getPreloader();
    collectPageMedia();
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(stepAnimation);
    }
  }

  // Lắng nghe sự kiện sẵn sàng DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (document.body) {
        document.body.classList.add('is-preloading');
      }
      start();
      targetProgress = Math.max(targetProgress, 55);
    });
  } else {
    if (document.body) {
      document.body.classList.add('is-preloading');
    }
    start();
  }

  // Lắng nghe khi toàn bộ tài nguyên (CSS, JS, hình ảnh, fonts) đã tải xong
  if (document.readyState === 'complete') {
    isWindowLoaded = true;
  } else {
    window.addEventListener('load', () => {
      isWindowLoaded = true;
    });
  }

  // Bắt đầu animation ngay tức khắc
  animFrameId = requestAnimationFrame(stepAnimation);

  // Bảo hiểm an toàn (Safety fallback timeout 4.0s)
  setTimeout(() => {
    if (!isFinished) {
      isWindowLoaded = true;
      targetProgress = 100;
      currentProgress = 100;
      completePreloader();
    }
  }, 4000);

  // Xuất API công khai
  window.bsPreloader = {
    complete: completePreloader,
    getProgress: () => currentProgress,
    preloadImages: preloadImages,
    isFinished: () => isFinished
  };
})();
