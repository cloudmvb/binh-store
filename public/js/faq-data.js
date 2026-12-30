/**
 * FAQ DATA — BÌNH STORE HELP CENTER
 * Dữ liệu tĩnh thuần tiếng Việt, chuẩn theo 4 danh mục và số lượng bài viết
 */

const FAQ_CATEGORIES = [
  { key: 'order',     label: 'Câu hỏi về đơn hàng',     count: 3 },
  { key: 'product',  label: 'Câu hỏi về sản phẩm',      count: 11 },
  { key: 'color',    label: 'Câu hỏi về màu sắc',       count: 3 },
  { key: 'furniture',label: 'Bảo quản & Phụ kiện',      count: 4 }
];

const FAQ_DATA = [
  /* ── 1. Câu hỏi về đơn hàng (3 bài viết) ── */
  {
    id: 1,
    categoryKey: 'order',
    category: 'Câu hỏi về đơn hàng',
    question: 'Tôi đổi ý sau khi đặt hàng, tôi có thể đổi trả không?',
    answer: `
      <h4>Chính sách đổi trả dễ dàng trong 30 ngày</h4>
      <ul>
        <li><strong>Không cần lý do:</strong> Bạn có thể đổi trả thoải mái nếu chưa sử dụng sản phẩm.</li>
        <li><strong>Hoàn tiền nhanh chóng:</strong> Tiền được hoàn từ 3–5 ngày làm việc qua phương thức thanh toán ban đầu.</li>
        <li><strong>Thời hạn 30 ngày:</strong> Áp dụng tính từ ngày bạn nhận được kiện hàng từ bưu tá.</li>
        <li><strong>Nguyên seal & bao bì:</strong> Sản phẩm cần còn nguyên tem niêm phong và vỏ hộp gốc.</li>
      </ul>
      <p>Để bắt đầu đổi trả, vui lòng đăng nhập tài khoản và chọn <strong>Đơn hàng của tôi → Yêu cầu đổi trả</strong> hoặc gọi ngay Hotline <strong>0336245664</strong> để nhân viên hỗ trợ gửi mã vận chuyển thu hồi miễn phí.</p>
    `
  },
  {
    id: 2,
    categoryKey: 'order',
    category: 'Câu hỏi về đơn hàng',
    question: 'Đơn hàng của tôi bị thiếu sản phẩm, tôi phải làm sao?',
    answer: `
      <h4>Xử lý khi kiện hàng bị thiếu sản phẩm</h4>
      <p>Bình Store vô cùng xin lỗi về sự bất tiện này. Nếu đơn hàng của bạn bị thiếu món đồ nào, vui lòng thực hiện các bước sau:</p>
      <ul>
        <li>Kiểm tra email thông báo giao hàng xem đơn của bạn có được chia thành nhiều kiện gửi riêng hay không.</li>
        <li>Chụp lại ảnh kiện hàng kèm phiếu giao hàng dán ngoài hộp.</li>
        <li>Liên hệ ngay bộ phận chăm sóc khách hàng qua Hotline / Zalo: <strong>0336245664</strong>.</li>
      </ul>
      <p>Chúng tôi sẽ lập tức gửi bổ sung các món còn thiếu qua đường chuyển phát hỏa tốc hoàn toàn miễn phí cho bạn.</p>
    `
  },
  {
    id: 3,
    categoryKey: 'order',
    category: 'Câu hỏi về đơn hàng',
    question: 'Tôi nhận được sản phẩm bị lỗi, hỏng hoặc sai mẫu thì xử lý thế nào?',
    answer: `
      <h4>Chính sách 1 đổi 1 ngay lập tức khi hàng lỗi / hỏng</h4>
      <p>Bình Store áp dụng chính sách <strong>đổi mới 1-1 miễn phí 100%</strong> cho các trường hợp:</p>
      <ul>
        <li>Vui lòng thông báo cho chúng tôi trong vòng 48 giờ kể từ khi nhận hàng.</li>
        <li>Gửi ảnh chụp hoặc video ngắn thể hiện rõ chi tiết bị lỗi hoặc sai mẫu qua Zalo <strong>0336245664</strong>.</li>
        <li>Bình Store sẽ gửi ngay một bộ sản phẩm mới tinh và cho bưu tá đến tận nhà thu hồi lại sản phẩm lỗi mà bạn không tốn bất kỳ chi phí nào.</li>
      </ul>
      <p>Hotline hỗ trợ xử lý sự cố đơn hàng: <strong>0336245664</strong>.</p>
    `
  },

  /* ── 2. Câu hỏi về sản phẩm (11 bài viết) ── */
  {
    id: 4,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Đồ chơi mô hình lắp ráp phù hợp với độ tuổi nào?',
    answer: `
      <h4>Độ tuổi khuyến nghị theo từng phân khúc</h4>
      <ul>
        <li><strong>Lắp Ráp Cơ Bản (Gỗ tự nhiên):</strong> Từ 3–6 tuổi (miếng khối lớn, bo tròn mịn, rèn luyện vận động tinh).</li>
        <li><strong>Mô Hình Cơ Khí Kỹ Thuật:</strong> Từ 7–12 tuổi (bánh răng, đòn bẩy, chuyển động ròng rọc).</li>
        <li><strong>Mô Hình Kiến Trúc &amp; Địa Danh:</strong> Từ 12–16 tuổi (độ chi tiết cao, rèn luyện tính kiên nhẫn).</li>
        <li><strong>Robot Thông Minh &amp; STEM:</strong> Từ 16 tuổi trở lên (lập trình vi mạch Arduino, cảm biến thông minh).</li>
        <li><strong>Mô Hình Sưu Tầm Tỉ Lệ 1:8:</strong> Dành cho người lớn và các nhà sưu tầm mô hình tĩnh chuyên nghiệp.</li>
      </ul>
    `
  },
  {
    id: 5,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Chất liệu gỗ và sơn có an toàn cho trẻ nhỏ không?',
    answer: `
      <h4>Chứng nhận an toàn cho trẻ nhỏ</h4>
      <p>Toàn bộ sản phẩm gỗ tại Bình Store được chế tác từ <strong>gỗ dẻ gai (Beech wood)</strong> và gỗ đoạn tự nhiên nguyên khối, đạt tiêu chuẩn khắt khe của Châu Âu <strong>EN71 và dấu chứng nhận CE</strong>.</p>
      <p>Bề mặt được phủ bằng <strong>sơn nước hữu cơ gốc thực vật</strong>, chống tan trong nước bọt, tuyệt đối không chứa chì, BPA hay phthalate, an toàn cho trẻ em khi tiếp xúc.</p>
    `
  },
  {
    id: 6,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Sản phẩm tại Bình Store có phải hàng chính hãng không?',
    answer: `
      <h4>Cam kết 100% hàng chính hãng nhập khẩu</h4>
      <p>Bình Store là đại lý phân phối chính thức các dòng sản phẩm đồ chơi lắp ráp cao cấp. Mỗi hộp sản phẩm đều có:</p>
      <ul>
        <li>Tem chống hàng giả công nghệ hologram phát quang.</li>
        <li>Mã QR xác thực nguồn gốc xuất xứ từ nhà máy.</li>
        <li>Cam kết bồi thường 200% nếu phát hiện hàng nhái, hàng không chính hãng.</li>
      </ul>
    `
  },
  {
    id: 7,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Sản phẩm có sách hoặc video hướng dẫn lắp ráp không?',
    answer: `
      <h4>Tài liệu hướng dẫn trực quan từng bước</h4>
      <p>Tất cả sản phẩm đều được trang bị đầy đủ tài liệu hướng dẫn:</p>
      <ul>
        <li><strong>Sách in màu chi tiết:</strong> Minh họa từng bước bằng hình ảnh 3D với chú thích song ngữ Việt - Anh.</li>
        <li><strong>Video hướng dẫn thực tế:</strong> Quét mã QR in trên bìa sách để xem video thao tác chi tiết từng khớp nối.</li>
        <li><strong>Kênh hỗ trợ trực tiếp:</strong> Nhắn tin Zalo nếu bạn gặp khó khăn ở bất kỳ bước lắp ghép nào.</li>
      </ul>
    `
  },
  {
    id: 8,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Các bộ mô hình được làm từ những chất liệu gì?',
    answer: `
      <h4>Nguyên vật liệu cao cấp, thân thiện môi trường</h4>
      <p>Chúng tôi tuyển chọn các vật liệu cao cấp nhất:</p>
      <ul>
        <li>Nhựa ABS nguyên sinh thân thiện với môi trường, chịu va đập tốt.</li>
        <li>Gỗ tự nhiên đạt chứng chỉ bảo vệ rừng bền vững FSC.</li>
        <li>Trục thép không gỉ được mài vát cạnh đảm bảo tuyệt đối không gây trầy xước tay khi lắp ghép.</li>
      </ul>
    `
  },
  {
    id: 9,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Tôi có thể rửa hoặc vệ sinh mô hình bằng nước không?',
    answer: `
      <h4>Hướng dẫn vệ sinh đúng cách</h4>
      <p>Đối với mô hình gỗ, bạn chỉ nên sử dụng khăn mềm hơi ẩm để lau sạch bụi bẩn, <strong>tuyệt đối không ngâm vào chậu nước</strong> để tránh gỗ bị trương nở hoặc cong nứt.</p>
      <p>Đối với các mô hình nhựa ABS thuần cơ học (không gắn vi mạch điện tử), bạn có thể rửa bằng nước ấm pha loãng xà phòng nhẹ và để khô tự nhiên.</p>
    `
  },
  {
    id: 10,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Có linh kiện dự phòng nếu không may bị gãy hoặc mất không?',
    answer: `
      <h4>Hỗ trợ phụ tùng &amp; linh kiện thay thế</h4>
      <p>Bình Store có sẵn kho linh kiện thay thế riêng cho tất cả sản phẩm đang bán. Nếu bạn vô tình làm gãy hoặc mất một chi tiết nhỏ, chỉ cần gửi hình ảnh chi tiết đó cho chúng tôi qua Zalo <strong>0336245664</strong> để được gửi bù phụ kiện thay thế.</p>
    `
  },
  {
    id: 11,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Sản phẩm có đạt các chứng nhận an toàn quốc tế (CE / EN71) không?',
    answer: `
      <h4>Tiêu chuẩn kiểm định quốc tế</h4>
      <p>Toàn bộ sản phẩm đều vượt qua các bài kiểm tra nghiêm ngặt về cơ học, chống cháy và hóa tính độc hại theo hệ tiêu chuẩn đồ chơi an toàn Châu Âu <strong>EN71 (Phần 1, 2, 3)</strong> và tiêu chuẩn <strong>ASTM F963</strong> của Mỹ.</p>
    `
  },
  {
    id: 12,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Sản phẩm được sản xuất và nhập khẩu từ đâu?',
    answer: `
      <h4>Xuất xứ sản phẩm minh bạch</h4>
      <p>Các sản phẩm gỗ được nhập khẩu chính ngạch từ các xưởng thủ công uy tín tại Đức và Ba Lan. Các dòng mô hình kỹ thuật STEM được sản xuất tại các nhà máy đạt tiêu chuẩn quản lý chất lượng ISO 9001.</p>
    `
  },
  {
    id: 13,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Mô hình có động cơ đã bao gồm sẵn pin sạc chưa?',
    answer: `
      <h4>Trang bị pin sạc &amp; phụ kiện nguồn</h4>
      <p>Tất cả các bộ mô hình có motor hoặc chức năng điều khiển từ xa tại Bình Store đều đã được tích hợp sẵn <strong>pin sạc Lithium dung lượng cao kèm cáp sạc USB</strong> trong hộp, bạn không cần phải mua thêm pin rời bên ngoài.</p>
    `
  },
  {
    id: 14,
    categoryKey: 'product',
    category: 'Câu hỏi về sản phẩm',
    question: 'Bộ đồ chơi có phù hợp để giảng dạy STEM tại trường học không?',
    answer: `
      <h4>Ứng dụng trong giáo dục STEM</h4>
      <p>Rất phù hợp! Rất nhiều trường học và câu lạc bộ STEM đã tin tưởng sử dụng các bộ mô hình của Bình Store làm giáo cụ trực quan để dạy trẻ em về nguyên lý truyền động cơ khí, năng lượng mặt trời và lập trình logic.</p>
      <p>Chúng tôi có chính sách chiết khấu và tài liệu giáo án riêng cho quý trường học và trung tâm đào tạo.</p>
    `
  },

  /* ── 3. Câu hỏi về màu sắc (3 bài viết) ── */
  {
    id: 15,
    categoryKey: 'color',
    category: 'Câu hỏi về màu sắc',
    question: 'Các dòng sản phẩm có những phiên bản màu sắc nào?',
    answer: `
      <h4>Bộ sưu tập màu sắc đa dạng</h4>
      <ul>
        <li><strong>Bộ sưu tập gỗ tự nhiên:</strong> Tông màu gỗ mộc nguyên bản, màu kem pastel, xanh sage và vàng mật ong.</li>
        <li><strong>Bộ sưu tập STEM cơ khí:</strong> Tông màu tương phản năng động (đỏ tươi, xanh coban, vàng neon) giúp trẻ dễ dàng phân biệt các cụm bánh răng.</li>
        <li><strong>Bộ sưu tập siêu xe 1:8:</strong> Nước sơn bóng metallic cao cấp như đỏ thể thao, đen bóng piano và bạc titan.</li>
      </ul>
    `
  },
  {
    id: 16,
    categoryKey: 'color',
    category: 'Câu hỏi về màu sắc',
    question: 'Tôi có thể yêu cầu sơn hoặc phối màu riêng theo ý thích không?',
    answer: `
      <h4>Dịch vụ phối màu theo yêu cầu</h4>
      <p>Bình Store nhận gia công phối màu sơn theo đơn đặt hàng riêng (áp dụng cho đơn từ 5 bộ trở lên phục vụ làm quà tặng sự kiện, công ty hoặc trang trí decor).</p>
      <p>Vui lòng liên hệ trực tiếp qua Zalo <strong>0336245664</strong> để thảo luận bảng mã màu và thời gian thực hiện.</p>
    `
  },
  {
    id: 17,
    categoryKey: 'color',
    category: 'Câu hỏi về màu sắc',
    question: 'Màu sơn của mô hình có bị phai hay bong tróc theo thời gian không?',
    answer: `
      <h4>Độ bền màu sơn vượt trội</h4>
      <p>Công nghệ sơn ngấm sâu vào từng thớ gỗ kết hợp lớp phủ bảo vệ nano mờ giúp màu sắc giữ được độ tươi sáng trên 5 năm trong điều kiện trưng bày phòng thông thường mà không hề bong tróc hay phai màu.</p>
    `
  },

  /* ── 4. Bảo quản & Phụ kiện (4 bài viết) ── */
  {
    id: 18,
    categoryKey: 'furniture',
    category: 'Bảo quản & Phụ kiện',
    question: 'Cách vệ sinh và bảo quản đồ chơi gỗ đúng cách?',
    answer: `
      <h4>Vệ sinh và bảo quản đồ chơi mô hình</h4>
      <ul>
        <li>Dùng khăn vải khô hoặc khăn ẩm mềm lau nhẹ bề mặt định kỳ.</li>
        <li>Đặt sản phẩm ở nơi khô ráo, thoáng gió, tránh phơi trực tiếp dưới ánh nắng mặt trời gay gắt.</li>
        <li>Không để gần nơi có độ ẩm cao hoặc nguồn nhiệt nóng để tránh làm cong vênh gỗ.</li>
      </ul>
    `
  },
  {
    id: 19,
    categoryKey: 'furniture',
    category: 'Bảo quản & Phụ kiện',
    question: 'Nếu mở hộp phát hiện bị thiếu mảnh ghép thì xử lý thế nào?',
    answer: `
      <h4>Bảo hành thiếu mảnh ghép trọn đời miễn phí</h4>
      <p>Chỉ cần bạn chụp ảnh trang sách hướng dẫn khoanh tròn mảnh ghép bị thiếu, gửi cho Bình Store qua Zalo <strong>0336245664</strong> kèm mã đơn hàng hoặc SĐT mua hàng. Chúng tôi sẽ chuyển phát nhanh mảnh thiếu đến tận cửa nhà bạn hoàn toàn miễn phí!</p>
    `
  },
  {
    id: 20,
    categoryKey: 'furniture',
    category: 'Bảo quản & Phụ kiện',
    question: 'Tôi có thể mua lẻ mảnh ghép hoặc linh kiện thay thế không?',
    answer: `
      <h4>Mua phụ tùng và linh kiện rời</h4>
      <p>Có! Bình Store cung cấp đầy đủ các loại bánh răng, dây curoa, động cơ mini, trục bánh xe và ốc vít chuyên dụng để bạn có thể nâng cấp hoặc thay thế cho các mẫu mô hình của mình.</p>
    `
  },
  {
    id: 21,
    categoryKey: 'furniture',
    category: 'Bảo quản & Phụ kiện',
    question: 'Cửa hàng có dịch vụ gói quà tặng và viết thiệp chúc mừng không?',
    answer: `
      <h4>Dịch vụ gói quà tặng cao cấp &amp; thiệp tay</h4>
      <p>Bình Store có sẵn dịch vụ gói quà sinh nhật với giấy gói cao cấp, thắt nơ ruy-băng trang trọng và viết thiệp chúc mừng theo nội dung bạn yêu cầu. Hóa đơn thanh toán sẽ được để riêng để giữ trọn vẹn sự bất ngờ cho người nhận quà.</p>
    `
  }
];
