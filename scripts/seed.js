const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Review = require('../models/Review');
const connectDB = require('../config/db');

dotenv.config();

const categoriesData = [
  {
    name: 'Lắp Ráp Cơ Bản',
    slug: 'lap-rap-co-ban',
    description: 'Các bộ mô hình xếp hình khối gỗ tự nhiên rực rỡ sắc màu dành riêng cho độ tuổi mầm non 3-6 tuổi.',
    order: 1
  },
  {
    name: 'Mô Hình Kỹ Thuật',
    slug: 'mo-hinh-ky-thuat',
    description: 'Dòng sản phẩm mô hình truyền động cơ khí, bánh răng, trục xoay dành cho học sinh từ 7-12 tuổi.',
    order: 2
  },
  {
    name: 'Mô Hình Kiến Trúc',
    slug: 'mo-hinh-kien-truc',
    description: 'Tái hiện các công trình kỳ quan thế giới tinh xảo tỉ lệ chuẩn dành cho thanh thiếu niên 12-16 tuổi.',
    order: 3
  },
  {
    name: 'Robot & STEM',
    slug: 'robot-stem',
    description: 'Mô hình robot lập trình, cảm biến tự động và cơ điện tử dành cho độ tuổi 16+ đam mê sáng tạo.',
    order: 4
  },
  {
    name: 'Mô Hình Sưu Tầm',
    slug: 'mo-hinh-suu-tam',
    description: 'Những tuyệt tác mô hình lắp ráp siêu cấp trên 1000 chi tiết dành riêng cho người sưu tầm chuyên nghiệp 18+.',
    order: 5
  },
  {
    name: 'Phụ Kiện & Công Cụ Lắp Ráp',
    slug: 'phu-kien-lap-rap',
    description: 'Bộ công cụ, nhíp gắp, keo dán chuyên dụng, đèn LED trang trí và hộp trưng bày mô hình cao cấp.',
    order: 6
  }
];

const productsData = [
  // 1. LẮP RÁP CƠ BẢN (3-6 tuổi)
  {
    name: 'Bộ Lắp Ráp Cầu Vồng Gỗ Tự Nhiên GRIMMS Style',
    slug: 'bo-lap-rap-cau-vong-go-tu-nhien',
    sku: 'BS-CB001',
    price: 320000,
    originalPrice: 420000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: 'Bộ xếp hình vòng cung cầu vồng 12 sắc thái rực rỡ, sử dụng gỗ tự nhiên an toàn tuyệt đối và nước sơn hữu cơ không độc hại.',
    bullets: [
      'Gỗ dẻ gai tự nhiên sấy khô tiêu chuẩn Châu Âu',
      'Sơn nước hữu cơ an toàn cho bé',
      'Kích thích phát triển trí tuệ không gian và sáng tạo'
    ],
    images: [
      'assets/images/products/prod-1790202612942-80132067.png',
      'assets/images/products/prod-1790202612959-189556423.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 42,
    stock: 25
  },
  {
    name: 'Hộp Khối Xếp Hình Vui Học Đa Sắc Màu 80 Chi Tiết',
    slug: 'hop-khoi-xep-hinh-vui-hoc-da-sac-mau',
    sku: 'BS-CB002',
    price: 260000,
    originalPrice: 320000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: '80 khối hình học cơ bản với góc bo nhẵn mịn, nâng cao khả năng cầm nắm và nhận thức hình khối.',
    bullets: [
      '80 chi tiết hình học cơ bản phối màu pastel',
      'Góc cạnh được mài nhẵn 100%, không dằm gỗ',
      'Kèm thùng lưu trữ quai xách tiện dụng'
    ],
    images: [
      'assets/images/products/prod-1790202658197-971383555.png',
      'assets/images/products/prod-1790202658214-414863900.png'
    ],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 19,
    stock: 40
  },
  {
    name: 'Đoàn Tàu Số Học Lắp Ráp Thông Minh Cho Bé',
    slug: 'doan-tau-so-hoc-lap-rap-thong-minh',
    sku: 'BS-CB003',
    price: 290000,
    originalPrice: 350000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: 'Mô hình đoàn tàu kéo bằng gỗ tích hợp các toa chở con số từ 0-9. Giúp bé học đếm số và nhận biết màu sắc.',
    bullets: [
      'Tích hợp 10 toa số đếm kéo linh hoạt',
      'Bánh xe trơn trượt mượt mà',
      'Phát triển tư duy logic toán học đầu đời'
    ],
    images: [
      'assets/images/products/prod-1790202796023-644055988.png',
      'assets/images/products/prod-1790202796040-181351409.png'
    ],
    isFeatured: true,
    rating: 4.8,
    reviewCount: 31,
    stock: 18
  },
  {
    name: 'Bảng Xếp Hình Nông Trại Vui Vẻ Cùng Động Vật',
    slug: 'bang-xep-hinh-nong-trai-vui-ve',
    sku: 'BS-CB004',
    price: 190000,
    originalPrice: 240000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: 'Bảng ghép hình gỗ với các mảnh ghép hình động vật nông trại dễ thương. Giúp bé rèn luyện sự khéo léo.',
    bullets: [
      'Gỗ ép tự nhiên cao cấp không mùi',
      'Hình in sắc nét, chịu được va đập tốt',
      'Mảnh ghép cỡ lớn an toàn chống nuốt'
    ],
    images: [
      'assets/images/products/prod-1790226307496-940338036.png',
      'assets/images/products/prod-1790226307513-121508109.png'
    ],
    isFeatured: false,
    rating: 4.6,
    reviewCount: 14,
    stock: 50
  },
  {
    name: 'Khu Vườn Hoa Lắp Ghép Sáng Tạo 65 Chi Tiết',
    slug: 'khu-vuon-hoa-lap-ghep-sang-tao',
    sku: 'BS-CB005',
    price: 310000,
    originalPrice: 380000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: 'Bộ mô hình cho phép bé tự do phối cánh hoa, đài hoa và cành lá tạo nên khu vườn sinh thái.',
    bullets: [
      '65 chi tiết hoa và lá linh hoạt kết nối',
      'Chất liệu nhựa ABS nguyên sinh an toàn',
      'Giúp bé nhận biết cấu trúc thực vật'
    ],
    images: [
      'assets/images/products/prod-1790226363331-984241018.png',
      'assets/images/products/prod-1790226363360-177879785.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 27,
    stock: 30
  },
  {
    name: 'Bộ Khối Xếp Tháp Nghiêng Cân Bằng Sensory',
    slug: 'bo-khoi-xep-thap-nghieng-can-bang',
    sku: 'BS-CB006',
    price: 280000,
    originalPrice: 340000,
    categorySlug: 'lap-rap-co-ban',
    categoryName: 'Lắp Ráp Cơ Bản',
    ageRange: '3-6 tuổi',
    description: 'Trò chơi xếp tháp cân bằng rèn luyện tính kiên nhẫn, sự khéo léo của các ngón tay.',
    bullets: [
      'Gỗ Beech cao cấp với độ đằm chắc',
      'Sơn pastel nhã nhặn kích thích thị giác',
      'Dành cho cả bé chơi độc lập hoặc cùng bố mẹ'
    ],
    images: [
      'assets/images/products/prod-1790226397536-38703665.png',
      'assets/images/products/prod-1790226397550-973501428.png'
    ],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 22,
    stock: 35
  },

  // 2. MÔ HÌNH KỸ THUẬT (7-12 tuổi)
  {
    name: 'Xe Cần Cẩu Thủy Lực Hạng Nặng Kỹ Thuật Cao',
    slug: 'xe-can-cau-thuy-luc-hang-nang',
    sku: 'BS-KT001',
    price: 650000,
    originalPrice: 780000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Mô hình xe cẩu công trình trang bị hệ thống xilanh hơi truyền động thật. Cần cẩu xoay 360 độ.',
    bullets: [
      'Hệ thống bơm xilanh hơi hoạt động chân thật',
      'Hơn 550 chi tiết bánh răng cơ khí',
      'Mô phỏng 100% nguyên lý xe cẩu thực tế'
    ],
    images: [
      'assets/images/products/prod-1790226465386-143497208.png',
      'assets/images/products/prod-1790226465405-996823327.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 65,
    stock: 15
  },
  {
    name: 'Siêu Xe Đua F1 Động Cơ V8 Piston Chuyển Động',
    slug: 'sieu-xe-dua-f1-dong-co-v8',
    sku: 'BS-KT002',
    price: 720000,
    originalPrice: 850000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Mô hình xe đua Công thức 1 đường nét khí động học với động cơ V8 piston di chuyển nhịp nhàng.',
    bullets: [
      'Động cơ V8 piston hoạt động liên kết bánh sau',
      'Hệ thống treo giảm xóc độc lập 4 bánh',
      'Tỉ lệ chuẩn 1:14 chi tiết sắc nét'
    ],
    images: [
      'assets/images/products/prod-1790226503179-67902063.png',
      'assets/images/products/prod-1790226503197-127887465.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 88,
    stock: 20
  },
  {
    name: 'Máy Xúc Bánh Xích Cơ Học Xoay 360 Độ',
    slug: 'may-xuc-banh-xich-co-hoc',
    sku: 'BS-KT003',
    price: 580000,
    originalPrice: 690000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Mô hình máy xúc bánh xích điều khiển cơ học bằng tay quay bánh răng. Thân máy xoay 360 độ.',
    bullets: [
      'Bánh xích di chuyển linh hoạt trên nhiều địa hình',
      'Cơ cấu trục vít & bánh răng truyền lực tải nặng',
      '480 chi tiết lắp ráp tỉ mỉ'
    ],
    images: [
      'assets/images/products/prod-1790226578913-472364579.png',
      'assets/images/products/prod-1790226578932-297763476.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 34,
    stock: 12
  },
  {
    name: 'Máy Bay Trực Thăng Cứu Hộ Cánh Quạt Kép',
    slug: 'may-bay-truc-thang-cuu-ho',
    sku: 'BS-KT004',
    price: 610000,
    originalPrice: 730000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Mô hình trực thăng cứu hộ với 2 bộ cánh quạt đồng trục xoay ngược chiều, cửa khoang cứu hộ gập mở.',
    bullets: [
      'Cơ cấu truyền động bánh răng nón đồng trục',
      'Dây tời thả móc cứu hộ linh hoạt',
      'Thiết kế khí động học hiện đại'
    ],
    images: [
      'assets/images/products/prod-1790226607700-105224392.png',
      'assets/images/products/prod-1790226607724-773104021.png'
    ],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 29,
    stock: 22
  },
  {
    name: 'Xe Địa Hình Bánh Lớn Vượt Chướng Ngại Vật 4x4',
    slug: 'xe-dia-hinh-4x4-monster-truck',
    sku: 'BS-KT005',
    price: 690000,
    originalPrice: 820000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Mô hình xe off-road bánh gai khổng lồ trang bị vi sai cầu sau, khớp lò xo giảm xóc cỡ lớn.',
    bullets: [
      'Lốp cao su đúc nguyên khối chống trơn trượt',
      'Hệ thống lò xo giảm xóc hành trình dài',
      'Khung gầm vi sai 4 bánh chịu lực'
    ],
    images: [
      'assets/images/products/prod-1790226634526-547503868.png',
      'assets/images/products/prod-1790226634547-986870373.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 45,
    stock: 14
  },
  {
    name: 'Tàu Hỏa Hơi Nước Cổ Điển Piston Chuyển Động',
    slug: 'tau-hoa-hoi-nuoc-co-dien',
    sku: 'BS-KT006',
    price: 640000,
    originalPrice: 760000,
    categorySlug: 'mo-hinh-ky-thuat',
    categoryName: 'Mô Hình Kỹ Thuật',
    ageRange: '7-12 tuổi',
    description: 'Tái hiện đầu máy tàu hỏa hơi nước thế kỷ 19 với hệ thống thanh đẩy piston liên kết bánh xe.',
    bullets: [
      'Thanh truyền piston kim loại đẩy bánh tàu',
      'Kèm 2m đường ray xe lửa liên kết',
      'Toa chứa than cổ điển chi tiết'
    ],
    images: [
      'assets/images/products/prod-1790226677931-753755890.png',
      'assets/images/products/prod-1790226677947-25839714.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 38,
    stock: 19
  },

  // 3. MÔ HÌNH KIẾN TRÚC (12-16 tuổi)
  {
    name: 'Mô Hình Tháp Eiffel Paris Tinh Xảo 1000 Chi Tiết',
    slug: 'mo-hinh-thap-eiffel-paris',
    sku: 'BS-KTU001',
    price: 890000,
    originalPrice: 1100000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Tuyệt tác tái hiện ngọn tháp Eiffel biểu tượng của kinh đô ánh sáng Paris với kiến trúc thép đan vòm.',
    bullets: [
      'Cao 58cm với hơn 1000 mảnh ghép tỉ mỉ',
      'Mô phỏng chính xác khung thép vòm đan',
      'Trang bị bộ đèn LED chiếu sáng ban đêm'
    ],
    images: [
      'assets/images/products/prod-1790226736888-262858572.png',
      'assets/images/products/prod-1790226736906-561932539.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 112,
    stock: 10
  },
  {
    name: 'Cầu Tháp Luân Đôn Tower Bridge Biểu Tượng Nước Anh',
    slug: 'cau-thap-luan-don-tower-bridge',
    sku: 'BS-KTU002',
    price: 950000,
    originalPrice: 1200000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Mô hình cây cầu Tower Bridge bên sông Thames với 2 ngọn tháp tân cổ điển.',
    bullets: [
      'Nhịp cầu trung tâm nâng hạ cơ khí độc đáo',
      'Tái hiện lối kiến trúc Gothic Anh Quốc',
      'Độ chi tiết mài dũa độ phân giải cao'
    ],
    images: [
      'assets/images/products/prod-1790226763415-401086171.png',
      'assets/images/products/prod-1790226763435-117759462.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 76,
    stock: 8
  },
  {
    name: 'Lâu Đài Cổ Tích Neuschwanstein Nước Đức',
    slug: 'lau-dai-co-tich-neuschwanstein',
    sku: 'BS-KTU003',
    price: 1050000,
    originalPrice: 1350000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Lâu đài Neuschwanstein kiệt tác cổ tích nước Đức với các chóp tháp nhọn cao vút.',
    bullets: [
      '1280 chi tiết kiến trúc Bavaria tráng lệ',
      'Cấu trúc nhiều tầng tháo rời linh hoạt',
      'Hệ thống mái ngói xám xanh sống động'
    ],
    images: [
      'assets/images/products/prod-1790226815037-545404071.png',
      'assets/images/products/prod-1790226815056-869216477.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 54,
    stock: 12
  },
  {
    name: 'Đấu Trường La Mã Colosseum Cổ Đại',
    slug: 'dau-truong-la-ma-colosseum',
    sku: 'BS-KTU004',
    price: 980000,
    originalPrice: 1250000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Mô hình đấu trường Colosseum hình elip huyền thoại của đế chế La Mã.',
    bullets: [
      'Mô phỏng tỉ mỉ các dãy cột vòm La Mã cổ',
      'Tái hiện khu vực ngầm dưới lòng đấu trường',
      'Màu gạch cổ phong hóa sang trọng'
    ],
    images: [
      'assets/images/products/prod-1790226843405-799323869.png',
      'assets/images/products/prod-1790226843425-263691225.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 61,
    stock: 9
  },
  {
    name: 'Nhà Phố Cà Phê Paris Lãng Mạn Tích Hợp Đèn LED',
    slug: 'nha-pho-ca-phe-paris-led',
    sku: 'BS-KTU005',
    price: 820000,
    originalPrice: 990000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Căn nhà phố phong cách Pháp 3 tầng tích hợp tiệm cà phê tầng 1, ban công hoa rực rỡ.',
    bullets: [
      'Nội thất chi tiết quầy pha chế, bàn ghế',
      'Công tắc LED nguồn USB bật mở tiện lợi',
      'Phù hợp decor bàn học & không gian sống'
    ],
    images: [
      'assets/images/products/prod-1790226866289-681517378.png',
      'assets/images/products/prod-1790226866308-160838457.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 43,
    stock: 16
  },
  {
    name: 'Khu Phố Cổ Hội An Nhà Cổ Mái Ngói Rêu Phong',
    slug: 'khu-pho-co-hoi-an-nha-co',
    sku: 'BS-KTU006',
    price: 850000,
    originalPrice: 1050000,
    categorySlug: 'mo-hinh-kien-truc',
    categoryName: 'Mô Hình Kiến Trúc',
    ageRange: '12-16 tuổi',
    description: 'Mô hình độc quyền nét văn hóa Việt Nam tái hiện dãy nhà cổ Hội An tường vàng mái ngói âm dương.',
    bullets: [
      'Mái ngói âm dương chuẩn nét kiến trúc di sản',
      'Trang bị dàn đèn lồng mini thắp sáng',
      'Chất liệu gỗ sấy cao cấp phối gạch cổ'
    ],
    images: [
      'assets/images/products/prod-1790226892503-528887630.png',
      'assets/images/products/prod-1790226892524-487336495.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 95,
    stock: 14
  },

  // 4. ROBOT & STEM (16+ tuổi)
  {
    name: 'Robot Thám Hiểm Lập Trình Thông Minh 3 Trong 1',
    slug: 'robot-tham-hiem-lap-trinh-3-in-1',
    sku: 'BS-RB001',
    price: 1250000,
    originalPrice: 1500000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Bộ lắp ráp robot thông minh tích hợp vi điều khiển Bluetooth, 3 hình dạng biến hình.',
    bullets: [
      'Mạch điều khiển kết nối Bluetooth 5.0',
      'Lập trình kéo thả Scratch & Python',
      'Cảm biến theo vạch đường & né vật cản'
    ],
    images: [
      'assets/images/products/prod-1790226926276-33793682.png',
      'assets/images/products/prod-1790226926294-307758001.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 52,
    stock: 10
  },
  {
    name: 'Cánh Tay Robot Công Nghiệp 4 Bậc Tự Do Thủy Lực',
    slug: 'canh-tay-robot-cong-nghiep-4-dof',
    sku: 'BS-RB002',
    price: 1100000,
    originalPrice: 1380000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Cánh tay robot cơ khí 4 trục chuyển động điều khiển bằng tay gạt bơm piston nước thủy lực.',
    bullets: [
      'Không dùng pin, vận hành hoàn toàn bằng áp suất nước',
      'Góc xoay đế 270 độ, tầm gắp vươn xa 40cm',
      'Bộ điều khiển 4 tay gạt độc lập'
    ],
    images: [
      'assets/images/products/prod-1790226962356-600497469.png',
      'assets/images/products/prod-1790226962377-893479252.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 37,
    stock: 12
  },
  {
    name: 'Bộ Lắp Ráp Xe Năng Lượng Mặt Trời Tự Động STEM',
    slug: 'xe-nang-luong-mat-troi-stem',
    sku: 'BS-RB003',
    price: 450000,
    originalPrice: 550000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Mô hình xe đua xanh trang bị tấm pin năng lượng mặt trời quang điện.',
    bullets: [
      'Tấm pin quang điện Silicon hiệu suất cao',
      'Động cơ DC tiết kiệm năng lượng',
      'Giáo dục ý thức năng lượng sạch tái tạo'
    ],
    images: [
      'assets/images/products/prod-1790226988349-516427037.png',
      'assets/images/products/prod-1790226988369-325641418.png'
    ],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 28,
    stock: 25
  },
  {
    name: 'Robot Nhện 8 Chân Cảm Biến Tránh Vật Cản Siêu Âm',
    slug: 'robot-nhen-8-chan-cam-bien-sieu-am',
    sku: 'BS-RB004',
    price: 1350000,
    originalPrice: 1650000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Mô hình robot bionic bước đi bằng 8 chân linh hoạt, mắt tích hợp cảm biến siêu âm.',
    bullets: [
      '12 động cơ Servo điều khiển khớp chân sinh học',
      'Mắt cảm biến siêu âm phát hiện vật cản 200cm',
      'Khung hợp kim nhôm định hình bền bỉ'
    ],
    images: [
      'assets/images/products/prod-1790227030001-214747653.png',
      'assets/images/products/prod-1790227030020-725234253.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 41,
    stock: 7
  },
  {
    name: 'Trạm Khí Tượng Dự Báo Thời Tiết STEM Tự Động',
    slug: 'tram-khi-tuong-du-bao-thoi-tiet-stem',
    sku: 'BS-RB005',
    price: 880000,
    originalPrice: 1080000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Mô hình trạm đo thời tiết tích hợp cảm biến nhiệt độ, độ ẩm, áp suất khí quyển.',
    bullets: [
      'Màn hình hiển thị điện tử LCD 1602',
      'Cánh quạt đo tốc độ gió quang học chính xác',
      'Hỗ trợ xuất dữ liệu ra máy tính'
    ],
    images: [
      'assets/images/products/prod-1790227053738-417438733.png',
      'assets/images/products/prod-1790227053755-92869731.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 20,
    stock: 15
  },
  {
    name: 'Đồng Hồ Cơ Học Quả Lắc Bánh Răng Gỗ Kinetic',
    slug: 'dong-ho-co-hoc-qua-lac-go-kinetic',
    sku: 'BS-RB006',
    price: 990000,
    originalPrice: 1200000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Mô hình đồng hồ quả lắc bằng gỗ hoạt động hoàn toàn bằng dây cót cơ học mà không cần dùng pin.',
    bullets: [
      'Hơn 180 chi tiết gỗ cắt laser độ chính xác 0.05mm',
      'Dây cót chạy liên tục 4-5 tiếng sau khi lên cót',
      'Âm thanh điểm giờ cơ học thư thái'
    ],
    images: [
      'assets/images/products/prod-1790227133358-578466166.png',
      'assets/images/products/prod-1790227133374-619449868.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 68,
    stock: 11
  },

  // 5. MÔ HÌNH SƯU TẦM (18+ tuổi)
  {
    name: 'Mô Hình Siêu Xe Porsche 911 GT3 RS Tỉ Lệ 1:8',
    slug: 'mo-hinh-sieu-xe-porsche-911-gt3-rs',
    sku: 'BS-ST001',
    price: 2450000,
    originalPrice: 2950000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Mô hình collector tỉ lệ 1:8 siêu đẳng cấp của huyền thoại Porsche 911 GT3 RS màu cam Lava Orange.',
    bullets: [
      '2700 chi tiết cao cấp sắc nét tuyệt đối',
      'Hộp số PDK 4 cấp chuyển số chân thật',
      'Số seri độc bản khắc laser trong khoang máy'
    ],
    images: [
      'assets/images/products/prod-1790227161921-574348998.png',
      'assets/images/products/prod-1790227161942-2206808.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 145,
    stock: 5
  },
  {
    name: 'Chiến Hạm Hoàng Gia Titanic Huyền Thoại 1.35m',
    slug: 'chien-ham-titanic-huyen-thoai-1m35',
    sku: 'BS-ST002',
    price: 3200000,
    originalPrice: 3800000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Mô hình siêu chiến hạm Titanic với chiều dài lên tới 1.35m tái hiện 3 phần thân tàu cắt lớp.',
    bullets: [
      'Chiều dài kỷ lục 1.35m với 9090 mảnh ghép',
      'Tháo rời 3 phần khám phá nội thất sang trọng',
      'Mô phỏng 100% chân thực siêu tàu 1912'
    ],
    images: [
      'assets/images/products/prod-1790227305018-380961769.png',
      'assets/images/products/prod-1790227305038-371842771.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 180,
    stock: 3
  },
  {
    name: 'Tàu Vũ Trụ NASA Apollo Saturn V Khám Phá Mặt Trăng',
    slug: 'tau-vu-tru-nasa-apollo-saturn-v',
    sku: 'BS-ST003',
    price: 1850000,
    originalPrice: 2200000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Mô hình tên lửa NASA Saturn V lịch sử đưa con người lên Mặt Trăng cao 1 mét.',
    bullets: [
      'Chiều cao 100cm chuẩn tỉ lệ 1:110',
      'Tách rời 3 tầng tên lửa & Lunar Lander',
      'Chân đế trưng bày nằm ngang hoặc thẳng đứng'
    ],
    images: [
      'assets/images/products/prod-1790227326793-716336076.png',
      'assets/images/products/prod-1790227326813-666474254.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 92,
    stock: 7
  },
  {
    name: 'Cung Điện Taj Mahal Ấn Độ Trắng Tinh Khiết',
    slug: 'cung-dien-taj-mahal-an-do-trang',
    sku: 'BS-ST004',
    price: 2100000,
    originalPrice: 2600000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Tuyệt tác kiến trúc đá cẩm thạch trắng Taj Mahal với mái vòm củ hành trung tâm.',
    bullets: [
      '5900 chi tiết màu trắng ngà cẩm thạch kiêu sa',
      'Đái vòm trung tâm tháo lắp xem lăng mộ nội thất',
      'Kích thước nền trưng bày 51cm x 51cm'
    ],
    images: [
      'assets/images/products/prod-1790227483751-179940009.png',
      'assets/images/products/prod-1790227483772-644429818.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 64,
    stock: 6
  },
  {
    name: 'Mô Hình Phi Thuyền Không Gian Millennium Falcon',
    slug: 'mo-hinh-phi-thuyen-millennium-falcon',
    sku: 'BS-ST005',
    price: 3600000,
    originalPrice: 4200000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Huyền thoại phi thuyền Millennium Falcon trong Star Wars phiên bản Ultimate Collector.',
    bullets: [
      '7500+ chi tiết collector cực kỳ quý hiếm',
      'Khoang điều khiển nội thất chi tiết 100%',
      'Biển tên thông số collector đính kèm'
    ],
    images: [
      'assets/images/products/prod-1790227509307-180614310.png',
      'assets/images/products/prod-1790227509326-14375274.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 210,
    stock: 2
  },
  {
    name: 'Đàn Đại Dương Cầm Grand Piano Cơ Khí Chơi Nhạc Thật',
    slug: 'dan-dai-duong-cam-grand-piano-co-khi',
    sku: 'BS-ST006',
    price: 2300000,
    originalPrice: 2800000,
    categorySlug: 'mo-hinh-suu-tam',
    categoryName: 'Mô Hình Sưu Tầm',
    ageRange: '18+ tuổi',
    description: 'Mô hình cây đàn Grand Piano màu đen bóng sang trọng với 25 phím đàn kết nối búa gõ.',
    bullets: [
      '25 phím đàn hoạt động liên kết búa gõ chân thật',
      'Nắp đàn mở nâng chống cơ khí và ghế đàn điều chỉnh độ cao',
      'Motor kết nối Bluetooth phát nhạc tự động'
    ],
    images: [
      'assets/images/products/prod-1790227531660-50605789.png',
      'assets/images/products/prod-1790227531685-406444121.png'
    ],
    isFeatured: true,
    rating: 5.0,
    reviewCount: 135,
    stock: 4
  },

  // 6. PHỤ KIỆN & CÔNG CỤ LẮP RÁP (5 Sản phẩm)
  {
    name: 'Bộ Kìm Cắt & Nhíp Gắp Chi Tiết Mô Hình Chuyên Dụng 6 Món',
    slug: 'bo-kim-cat-nhip-gap-mo-hinh-6-mon',
    sku: 'BS-PK001',
    price: 180000,
    originalPrice: 230000,
    categorySlug: 'phu-kien-lap-rap',
    categoryName: 'Phụ Kiện & Công Cụ Lắp Ráp',
    ageRange: 'Mọi lứa tuổi',
    description: 'Bộ công cụ nhập khẩu thép không gỉ chuyên dụng cắt gọt khung nhựa gundam, nhíp gắp gỗ tí hon.',
    bullets: [
      'Thép hợp kim sắc bén cắt ngọt vết cắt phẳng',
      'Bao gồm Kìm cắt siêu bén, 2 nhíp gắp, dũa mài & dao gọt',
      'Hộp đựng bằng nhựa chống sốc cao cấp'
    ],
    images: [
      'assets/images/products/prod-1790227548699-631056997.png',
      'assets/images/products/prod-1790227548720-36037773.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 56,
    stock: 45
  },
  {
    name: 'Keo Dán Gỗ & Nhựa Chuyên Dụng Khô Nhanh Không Vệt Trắng',
    slug: 'keo-dan-mo-hinh-chuyen-dung-kho-nhanh',
    sku: 'BS-PK002',
    price: 65000,
    originalPrice: 90000,
    categorySlug: 'phu-kien-lap-rap',
    categoryName: 'Phụ Kiện & Công Cụ Lắp Ráp',
    ageRange: 'Mọi lứa tuổi',
    description: 'Dòng keo chuyên dụng cho mô hình gỗ và lego nhựa, kết dính cực mạnh, trong suốt không lộ vết keo.',
    bullets: [
      'Khô nhanh trong 30 giây',
      'Không để lại vệt mốc trắng hay ố vàng',
      'Dung tích 50ml kèm đầu vòi kim siêu nhỏ'
    ],
    images: [
      'assets/images/products/prod-1790202612942-80132067.png',
      'assets/images/products/prod-1790202612959-189556423.png'
    ],
    isFeatured: false,
    rating: 4.8,
    reviewCount: 78,
    stock: 60
  },
  {
    name: 'Bộ Đèn LED Micro Dây Đồng Trang Trí Mô Hình DIY',
    slug: 'bo-den-led-micro-day-dong-trang-tri',
    sku: 'BS-PK003',
    price: 95000,
    originalPrice: 120000,
    categorySlug: 'phu-kien-lap-rap',
    categoryName: 'Phụ Kiện & Công Cụ Lắp Ráp',
    ageRange: 'Mọi lứa tuổi',
    description: 'Chuỗi bóng LED tí hon ánh sáng ấm áp dùng decor nhà gỗ thu nhỏ, tàu chiến và căn hộ DIY.',
    bullets: [
      'Sợi dây đồng mảnh dễ uốn lượn theo khung mô hình',
      'Hộp công tắc nguồn cổng USB / Pin cúc áo',
      'Ánh sáng vàng ấm 3000K sang trọng'
    ],
    images: [
      'assets/images/products/prod-1790202658197-971383555.png',
      'assets/images/products/prod-1790202658214-414863900.png'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 92,
    stock: 35
  },
  {
    name: 'Hộp Mica Trưng Bày Mô Hình Chống Bụi Tích Hợp Đèn Trần',
    slug: 'hop-mica-trung-bay-mo-hinh-chong-bui',
    sku: 'BS-PK004',
    price: 350000,
    originalPrice: 420000,
    categorySlug: 'phu-kien-lap-rap',
    categoryName: 'Phụ Kiện & Công Cụ Lắp Ráp',
    ageRange: 'Mọi lứa tuổi',
    description: 'Tấm mica trong suốt 3mm lắp ghép bảo vệ mô hình siêu xe, gundam và tháp kiến trúc khỏi bụi bẩn.',
    bullets: [
      'Mica Acrylic trong suốt độ nét 99%',
      'Tích hợp khớp sập không cần gắn keo',
      'Đế gỗ sang trọng trang bị đèn LED rọi trần'
    ],
    images: [
      'assets/images/products/prod-1790202796023-644055988.png',
      'assets/images/products/prod-1790202796040-181351409.png'
    ],
    isFeatured: false,
    rating: 4.9,
    reviewCount: 41,
    stock: 20
  },
  {
    name: 'Bút Kẻ Line & Sơn Phủ Bóng Bảo Vệ Mô Hình Gundam',
    slug: 'but-ke-line-son-phu-bong-mo-hinh',
    sku: 'BS-PK005',
    price: 75000,
    originalPrice: 95000,
    categorySlug: 'phu-kien-lap-rap',
    categoryName: 'Phụ Kiện & Công Cụ Lắp Ráp',
    ageRange: 'Mọi lứa tuổi',
    description: 'Bút kẻ rãnh chi tiết đầu siêu mịn 0.1mm giúp mô hình nổi bật đường nét sắc sảo.',
    bullets: [
      'Mực đọng rãnh chảy mượt không lem',
      'Khô tức thì không bị bay màu',
      'Dễ tẩy xóa bằng cồn sinh học'
    ],
    images: [
      'assets/images/products/prod-1790226307496-940338036.png',
      'assets/images/products/prod-1790226307513-121508109.png'
    ],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 33,
    stock: 50
  },

  // Sản phẩm mới thêm
  {
    name: 'Máy In 3D Mini Robot Builder Lắp Ráp Tự Chế Cho STEM',
    slug: 'may-in-3d-mini-robot-builder-stem',
    sku: 'BS-RB007',
    price: 1680000,
    originalPrice: 1990000,
    categorySlug: 'robot-stem',
    categoryName: 'Robot & STEM',
    ageRange: '16+ tuổi',
    description: 'Bộ lắp ráp máy in 3D mini tự chế từ khung nhôm định hình, động cơ bước NEMA 17 và bo mạch điều khiển Arduino. Học viên tự xây dựng toàn bộ từ cơ khí đến phần mềm firmware.',
    bullets: [
      'Khung nhôm định hình V-slot chuẩn công nghiệp, chắc chắn',
      'Tích hợp board Arduino Mega + RAMPS 1.4 lập trình firmware Marlin',
      'In được với nhựa PLA, PETG, kích thước in 100×100×100mm'
    ],
    images: [
      'assets/images/products/bs-rb007-1.jpg',
      'assets/images/products/bs-rb007-2.jpg'
    ],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 0,
    stock: 8
  }
];

const seedDB = async () => {
  try {
    await connectDB();
    console.log('[Seed] Đã kết nối cơ sở dữ liệu MongoDB...');

    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('[Seed] Đã dọn dẹp dữ liệu cũ thành công!');

    const createdCategories = await Category.insertMany(categoriesData);
    console.log('[Seed] Đã khởi tạo ' + createdCategories.length + ' danh mục!');

    const categoryMap = {};
    createdCategories.forEach(cat => {
      categoryMap[cat.slug] = cat._id;
    });

    // Ảnh đã được hardcode cố định trong từng sản phẩm bên trên.
    // Không đọc thư mục ảnh động để tránh xáo trộn khi thêm/xóa file ảnh.
    const finalProducts = productsData.map((p) => ({
      ...p,
     images: [...p.images, `/images/products/vintage-${p.sku.toLowerCase()}.svg`],
      category: categoryMap[p.categorySlug]
    }));

    const createdProducts = await Product.insertMany(finalProducts);
    console.log('[Seed] Đã khởi tạo thành công ' + createdProducts.length + ' sản phẩm với ảnh cố định!');

    // Seed Đánh giá mẫu
    await Review.deleteMany({});
    const sampleComments = [
      "Sản phẩm rất đẹp, đóng gói cẩn thận, ghép chắc chắn lắm!",
      "Chất lượng tuyệt vời, con mình mê mẩn nguyên cả buổi tối.",
      "Giao hàng siêu nhanh, shop tư vấn nhiệt tình 10/10.",
      "Mảnh ghép mịn màng, không có bavia, sơn an toàn không mùi.",
      "Lắp ráp xong nhìn vô cùng ấn tượng và sang trọng trên bàn làm việc.",
      "Chi tiết tinh xảo, hướng dẫn rõ ràng từng bước.",
      "Rất hài lòng! Hàng chuẩn chính hãng Bình Store.",
      "Giá cả tương xứng chất lượng. Sẽ ủng hộ shop thêm nhiều bộ khác.",
      "Mô hình hoàn thiện cứng cáp, các khớp chuyển động trơn tru."
    ];
    const reviewerNames = [
      "Nguyễn Văn An", "Trần Thị Mai", "Lê Hoàng Nam", "Phạm Minh Trí",
      "Đỗ Thị Thu", "Vũ Quốc Bảo", "Đặng Linh Nhi", "Bùi Tấn Phát"
    ];

    let reviewCount = 0;
    for (const prod of createdProducts) {
      const num = Math.floor(Math.random() * 4) + 3;
      let totalRating = 0;
      for (let i = 0; i < num; i++) {
        const rating = Math.random() > 0.2 ? 5 : 4;
        totalRating += rating;
        await Review.create({
          product: prod._id,
          userName: reviewerNames[Math.floor(Math.random() * reviewerNames.length)],
          rating,
          comment: sampleComments[Math.floor(Math.random() * sampleComments.length)]
        });
        reviewCount++;
      }
      prod.rating = parseFloat((totalRating / num).toFixed(1));
      prod.numReviews = num;
      await prod.save();
    }
    console.log(`[Seed] Đã tạo thành công ${reviewCount} đánh giá mẫu cho sản phẩm!`);

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Lỗi:', error);
    process.exit(1);
  }
};

seedDB();
