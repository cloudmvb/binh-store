/**
 * SEARCH DATA – BÌNH STORE
 * Dữ liệu điều hướng danh mục chuẩn, dịch vụ hỗ trợ và từ khóa hot
 */

window.BS_SEARCH_DATA = {
  // Gợi ý mặc định khi mở thanh tìm kiếm (chưa nhập chữ)
  defaultGroups: [
    {
      title: "DANH MỤC SẢN PHẨM",
      items: [
        { text: "Lắp Ráp Cơ Bản (Cho bé 3–6 tuổi)", url: "category.html?category=lap-rap-co-ban" },
        { text: "Mô Hình Kỹ Thuật (Cơ khí & Xe đua)", url: "category.html?category=mo-hinh-ky-thuat" },
        { text: "Mô Hình Kiến Trúc (Kỳ quan & Lâu đài)", url: "category.html?category=mo-hinh-kien-truc" },
        { text: "Robot & STEM (Mô hình sáng tạo)", url: "category.html?category=robot-stem" },
        { text: "Mô Hình Sưu Tầm (Phiên bản giới hạn)", url: "category.html?category=mo-hinh-suu-tam" },
        { text: "Phụ Kiện & Dụng Cụ (Hộp mica, kìm, nhíp, LED)", url: "category.html?category=phu-kien-lap-rap" }
      ]
    },
    {
      title: "DỊCH VỤ & TIỆN ÍCH",
      items: [
        { text: "Tra Cứu Đơn Hàng & Lịch Sử Mua Hàng", url: "account.html" },
        { text: "Giỏ Hàng & Tiến Hành Thanh Toán", url: "cart.html" },
        { text: "Liên Hệ Cửa Hàng & Hotline (Số 16 ngõ 2 Đình Quán)", url: "contact.html" },
        { text: "Về Bình Store – Triết Lý Sáng Tạo & Đồ Chơi Gỗ", url: "about.html" },
        { text: "Chính Sách Giao Hàng & Đổi Trả Toàn Quốc", url: "about.html#policy" }
      ]
    }
  ],

  // Danh sách các từ khóa hot (Trending chips)
  trendingKeywords: [
    "Cầu vồng gỗ",
    "Xe đua F1",
    "Gundam",
    "Đồng hồ cơ khí",
    "Nhà gỗ DIY",
    "Tàu buồm",
    "Hộp mica",
    "Bộ kìm cắt",
    "Robot STEM",
    "Grand Piano"
  ],

  // Danh mục có sẵn để matching realtime
  categories: [
    { name: "Lắp Ráp Cơ Bản", slug: "lap-rap-co-ban", desc: "Đồ chơi khối gỗ, hình khối đa sắc màu", url: "category.html?category=lap-rap-co-ban" },
    { name: "Mô Hình Kỹ Thuật", slug: "mo-hinh-ky-thuat", desc: "Mô hình xe đua, cơ cấu chuyển động cơ khí", url: "category.html?category=mo-hinh-ky-thuat" },
    { name: "Mô Hình Kiến Trúc", slug: "mo-hinh-kien-truc", desc: "Lâu đài Disney, tháp Eiffel, kỳ quan", url: "category.html?category=mo-hinh-kien-truc" },
    { name: "Robot & STEM", slug: "robot-stem", desc: "Khoa học, công nghệ, tư duy logic cho trẻ", url: "category.html?category=robot-stem" },
    { name: "Mô Hình Sưu Tầm", slug: "mo-hinh-suu-tam", desc: "Đàn Grand Piano, mô hình gỗ 3D cao cấp", url: "category.html?category=mo-hinh-suu-tam" },
    { name: "Phụ Kiện & Công Cụ Lắp Ráp", slug: "phu-kien-lap-rap", desc: "Hộp mica đèn trần, kìm cắt, nhíp gắp, đèn LED", url: "category.html?category=phu-kien-lap-rap" }
  ],

  // Dịch vụ của shop để matching realtime
  services: [
    { name: "Tra cứu đơn hàng", desc: "Kiểm tra tiến độ vận chuyển và đơn hàng đã đặt", url: "account.html", icon: "📦" },
    { name: "Giỏ hàng của bạn", desc: "Xem lại danh sách sản phẩm và thanh toán", url: "cart.html", icon: "🛒" },
    { name: "Liên hệ & Hỗ trợ", desc: "Hotline 0336245664 - Số 16 ngõ 2 Đình Quán, Hà Nội", url: "contact.html", icon: "📞" },
    { name: "Giới thiệu Bình Store", desc: "Thế giới đồ chơi mô hình lắp ráp chính hãng", url: "about.html", icon: "⭐" },
    { name: "Chính sách bảo hành & Đổi trả", desc: "Cam kết đổi trả trong 7 ngày, hỗ trợ linh kiện thiếu", url: "about.html#policy", icon: "🛡️" }
  ],

  // Sản phẩm sẽ được search-overlay.js tải động từ /api/products
  searchableItems: []
};
