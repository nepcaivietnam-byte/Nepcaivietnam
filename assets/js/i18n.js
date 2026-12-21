/* =========================================================
   ĐA NGÔN NGỮ (Tiếng Việt / English)
   - Tiếng Việt là ngôn ngữ gốc của mã nguồn. Khi khách chọn ngôn ngữ khác,
     file này tự dịch MỌI chữ giao diện trên trang (kể cả chữ sinh ra sau khi tải: giỏ hàng, thông báo…)
     bằng từ điển bên dưới. Chữ nào chưa có trong từ điển thì giữ nguyên tiếng Việt.
   - Nội dung trong database (tên sản phẩm, mô tả, bài viết…) dịch bằng cột "translations"
     — dùng hàm tr(row, 'name') trong code. Bản dịch nhập ở trang admin.
   - Thêm ngôn ngữ mới: thêm mã vào LANGS, thêm một khối từ điển + PATTERNS cùng mã đó.
   ========================================================= */
const LANGS = { vi: 'Tiếng Việt', en: 'English' };
const LANG = (() => {
  if (location.pathname.startsWith('/admin')) return 'vi';   // trang quản trị luôn tiếng Việt
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && LANGS[q]) { localStorage.setItem('nepcai_lang', q); return q; }
    const s = localStorage.getItem('nepcai_lang');
    if (s && LANGS[s]) return s;
  } catch {}
  return 'vi';
})();
document.documentElement.lang = LANG;

function setLang(code) {
  if (!LANGS[code] || code === LANG) return;
  try { localStorage.setItem('nepcai_lang', code); } catch {}
  const u = new URL(location.href); u.searchParams.delete('lang');
  location.replace(u.toString());   // tải lại để nội dung từ database cũng đổi ngôn ngữ
}

/* Lấy trường đã dịch của một dòng dữ liệu; chưa có bản dịch thì trả bản tiếng Việt */
function tr(row, field) {
  if (!row) return '';
  if (LANG !== 'vi') {
    const v = row.translations && row.translations[LANG] && row.translations[LANG][field];
    if (v != null && String(v).trim() !== '') return v;
  }
  return row[field];
}

/* ---------------- Từ điển giao diện: tiếng Việt → English ---------------- */
const DICT = { en: {
  // Chung, menu, header, footer
  'Trang chủ': 'Home', 'Tập phẩm': 'Collections', 'Trâm cài': 'Hairpins', 'Về Nếp': 'About Nếp', 'Góc Nếp': 'Nếp Journal', 'Liên hệ': 'Contact',
  'Menu chính': 'Main menu', 'Menu phụ': 'Secondary menu', 'Mở menu': 'Open menu', 'Đóng menu': 'Close menu', 'Tìm kiếm': 'Search', 'Đóng tìm kiếm': 'Close search',
  'Tài khoản': 'Account', 'Giỏ hàng': 'Cart', 'Đăng nhập': 'Log in', 'Đăng ký': 'Sign up', 'Đăng xuất': 'Log out',
  'Tài khoản của tôi': 'My account', 'Trang quản trị': 'Admin dashboard', 'Trang khách hàng': 'My account', 'Khách': 'Guest',
  'Ngôn ngữ': 'Language', 'Đường dẫn': 'Breadcrumb', 'Đang tải…': 'Loading…', 'Quay lại': 'Back', 'Trước': 'Previous', 'Sau': 'Next',
  'Trang trước': 'Previous page', 'Trang sau': 'Next page', 'Xem thêm': 'See more', 'Đọc thêm': 'Read more', 'Tìm hiểu thêm': 'Learn more',
  'Cài một nét Xưa, giữ một nếp Việt': 'Wear a touch of the past, keep the Vietnamese spirit',
  'Cài một nét Xưa,': 'Wear a touch of the past,', 'giữ một nếp Việt.': 'keep the Vietnamese spirit.', 'Cài một nét Xưa': 'Wear a touch of the past',
  '“Cài một nét Xưa,': '“Wear a touch of the past,', 'giữ một nếp Việt.”': 'keep the Vietnamese spirit.”', '“Cài nét Xưa,': '“Wear the past,',
  'Trâm cài mang dấu ấn Việt – Thiết kế và chế tác thủ công từ đất sét': 'Hairpins with a Vietnamese soul – designed and handcrafted from clay',
  'Trâm cài mang dấu ấn Việt –': 'Hairpins with a Vietnamese soul –', 'Thiết kế và chế tác thủ công từ đất sét': 'Designed and handcrafted from clay',
  'Hỗ trợ khách hàng: 0913 582 134': 'Customer support: 0913 582 134',
  'Tìm trâm cài…': 'Search hairpins…', 'Tìm trâm cài, bộ sưu tập…': 'Search hairpins, collections…', 'Xem tất cả kết quả': 'See all results',
  'Nương ơi, cùng Nếp lưu giữ nếp Việt': 'Join Nếp in keeping Vietnamese traditions alive',
  'Đăng ký nhận tin để không bỏ lỡ những bộ sưu tập mới nhất nhé!': 'Subscribe so you never miss our newest collections!',
  'Nhập email của bạn…': 'Enter your email…', 'Đã đăng ký': 'Subscribed', 'Cảm ơn Nương ✓': 'Thank you ✓',
  'Đăng ký thành công! Nếp sẽ gửi tin mới cho bạn.': 'Subscribed! Nếp will send you our latest news.',
  'Email này đã đăng ký nhận tin rồi': 'This email is already subscribed', 'Email chưa đúng định dạng': 'Please enter a valid email',
  'Chính sách': 'Policies', 'Chính sách mua hàng': 'Purchase policy', 'Chính sách đổi trả': 'Return policy', 'Hỗ trợ': 'Support',
  'Hướng dẫn sử dụng': 'How to wear', 'Hướng dẫn bảo quản': 'Care guide', 'Kết nối với Nếp': 'Connect with Nếp', 'Việt Nam': 'Vietnam',
  'Nếp Cài là thương hiệu chuyên thiết kế và chế tác trâm cài tóc thủ công từ đất sét, mang những nét đẹp văn hóa Việt vào phụ kiện đương đại.':
    'Nếp Cài designs and handcrafts clay hairpins, bringing the beauty of Vietnamese culture into contemporary accessories.',
  'Nếp Cài — Trang chủ': 'Nếp Cài — Home', 'Banner Nếp Cài': 'Nếp Cài banner', 'Trâm cài đất sét Nếp Cài': 'Nếp Cài clay hairpins',
  'Nếp Cài — Cài một nét Xưa, giữ một nếp Việt': 'Nếp Cài — Wear a touch of the past, keep the Vietnamese spirit',

  // Trang chủ
  'Tập phẩm nổi bật': 'Featured collections', 'Trâm cài nổi bật': 'Featured hairpins', 'Xem tất cả': 'View all', 'Xem tất cả tập phẩm': 'View all collections',
  'Khám phá ngay': 'Explore now', 'Khám phá bộ sưu tập': 'Explore the collection', 'Đến Góc Nếp': 'Visit Nếp Journal', 'Cảm hứng từ văn hóa Việt': 'Inspired by Vietnamese culture',
  'Mang những nét đẹp văn hóa Việt': 'Bringing the beauty of Vietnamese culture', 'vào từng thiết kế nhỏ xinh.': 'into every little design.',
  'Mỗi chiếc trâm cài từ Nếp là một mảnh ghép nhỏ của văn hóa Việt, được thổi hồn qua bàn tay thủ công và trái tim yêu cái đẹp.':
    'Every Nếp hairpin is a small piece of Vietnamese culture, brought to life by handcraft and a heart that loves beauty.',
  'Gửi gắm nét duyên Việt': 'A touch of Vietnamese grace', 'qua từng thiết kế nhỏ xinh.': 'in every little design.',
  'Gửi trọn nét Việt trong từng khoảnh khắc của Nương.': 'Carry a little of Vietnam into every moment.',
  'Sản phẩm đang được chuẩn bị — hẹn Nương sớm nhé!': 'New pieces are on the way — see you soon!',
  '“Mỗi chiếc trâm': '“Every hairpin', 'là một nắm đất có hồn.”': 'is a handful of clay with a soul.”', 'Ảnh trước': 'Previous image', 'Ảnh sau': 'Next image',

  // Tập phẩm
  'Các bộ sưu tập trâm cài đất sét của Nếp Cài — mang những nét đẹp văn hóa Việt vào từng thiết kế nhỏ xinh.':
    'Nếp Cài clay hairpin collections — bringing the beauty of Vietnamese culture into every little design.',
  'Các tập phẩm đang được chuẩn bị — hẹn Nương sớm nhé!': 'Our collections are being prepared — see you soon!',
  'Ý nghĩa bộ sưu tập': 'The meaning of the collection', 'Ý nghĩa từng sản phẩm': 'The meaning of each piece',
  'Khám phá thêm bộ sưu tập': 'Explore more of the collection', 'Không tìm thấy tập phẩm': 'Collection not found', 'Tất cả tập phẩm': 'All collections',
  'Sản phẩm của bộ sưu tập đang được hoàn thiện — hẹn Nương sớm nhé!': 'Pieces in this collection are being finished — see you soon!',
  'Sản phẩm của bộ sưu tập đang được hoàn thiện.': 'Pieces in this collection are being finished.', 'BỘ SƯU TẬP': 'COLLECTION', 'Bộ sưu tập:': 'Collection:',

  // Trâm cài (danh sách)
  'Trâm cài, vòng trâm, cây trâm đất sét nặn tay — gửi gắm nét duyên Việt qua từng thiết kế nhỏ xinh.':
    'Hand-molded clay hairpins, hair rings and hair sticks — a touch of Vietnamese grace in every little design.',
  'Tất cả': 'All', 'Tất cả sản phẩm': 'All products', 'Vòng trâm': 'Hair rings', 'Cây trâm': 'Hair sticks', 'Sản phẩm mới': 'New arrivals', 'Sản phẩm nổi bật': 'Featured',
  'Lọc theo loại': 'Filter by type', 'Lọc theo tập phẩm': 'Filter by collection', 'Sắp xếp': 'Sort', 'Mới nhất': 'Newest', 'Giá tăng dần': 'Price: low to high',
  'Giá giảm dần': 'Price: high to low', 'Tên A – Z': 'Name A – Z', 'Không tìm thấy sản phẩm phù hợp.': 'No matching products found.',
  'Chưa có sản phẩm trong mục này.': 'No products in this category yet.', 'Chưa có sản phẩm nào. Hãy quay lại sau nhé!': 'No products yet. Please come back later!',
  'Sản phẩm mới đang được chuẩn bị.': 'New arrivals are being prepared.', 'Trâm cài tóc': 'Hairpins',

  // Thẻ sản phẩm & chi tiết
  'Thêm vào giỏ': 'Add to cart', 'Thêm vào giỏ hàng': 'Add to cart', 'Mua ngay': 'Buy now', 'Hết hàng': 'Sold out', 'Sắp hết': 'Almost gone', 'Tạm hết hàng': 'Out of stock',
  'Đã thêm ✓': 'Added ✓', 'Đã thêm vào giỏ ✓': 'Added to cart ✓', 'Giỏ hàng đã có đủ số lượng còn lại': 'Your cart already has all remaining stock',
  'Số lượng trong giỏ đã bằng số hàng còn lại': 'Your cart already has all remaining stock', 'Sản phẩm đã hết hàng': 'This product is sold out',
  'Số lượng:': 'Quantity:', 'Số lượng': 'Quantity', 'Giảm': 'Decrease', 'Tăng': 'Increase',
  'Mô tả sản phẩm': 'Description', 'Chất liệu & Kích thước': 'Materials & Size', 'Bảo quản': 'Care',
  'Sản phẩm liên quan': 'Related products', 'Không tìm thấy sản phẩm': 'Product not found', 'Xem tất cả trâm cài': 'View all hairpins',
  'Giao hàng': 'Nationwide', 'toàn quốc': 'delivery', 'Đổi trả': 'Returns', 'trong 7 ngày': 'within 7 days', 'Thanh toán': 'Payment', 'khi nhận hàng': 'on delivery',
  'Trâm cài được nặn tay từ đất sét, vẽ hoạ tiết rồi nung và phủ men. Mỗi chiếc có khác biệt nhỏ về màu men và nét vẽ — đó là dấu tay của người làm.':
    'Each hairpin is hand-molded from clay, hand-painted and glazed. Every piece differs slightly in colour and brushwork — the mark of the maker’s hand.',
  'Chất liệu: đất sét nung, phủ men bóng': 'Material: fired clay with a glossy glaze', 'Que trâm: đất sét / gỗ tự nhiên (tuỳ mẫu)': 'Pin: clay / natural wood (depending on design)',
  'Kích thước và trọng lượng có thể chênh lệch nhẹ vì làm thủ công': 'Size and weight may vary slightly as each piece is handmade',
  'Búi tóc gọn sau gáy, đặt vòng trâm áp lên búi, xuyên que trâm qua vòng — đi sâu vào búi tóc rồi trồi lên ở mép đối diện của vòng. Với cây trâm: vặn tóc thành búi, cắm trâm chéo từ trên xuống và xoay nhẹ để khoá búi.':
    'Gather your hair into a neat bun at the nape, place the ring over it and slide the pin through the ring, deep into the bun and out at the opposite edge. For a hair stick: twist your hair into a bun, insert the stick diagonally from above and turn it gently to lock the bun.',
  'Đất sét nung có thể vỡ nếu rơi mạnh — hãy cất trâm vào hộp khi không dùng': 'Fired clay can break if dropped — keep your hairpin in its box when not in use',
  'Tránh ngâm nước lâu, tránh nước hoa và hoá chất': 'Avoid soaking in water, perfume and chemicals', 'Lau nhẹ bằng khăn mềm, khô để giữ men luôn bóng': 'Wipe gently with a soft, dry cloth to keep the glaze shiny',

  // Giỏ hàng
  'Giỏ hàng đang trống': 'Your cart is empty', 'Hãy chọn cho mình một chiếc trâm cài thật xinh nhé.': 'Pick a lovely hairpin for yourself.',
  'Hãy chọn một chiếc trâm cài bạn thích nhé.': 'Pick a hairpin you love.', 'Đến cửa hàng': 'Go to shop', 'Tiếp tục mua sắm': 'Continue shopping', 'Mua sắm ngay': 'Shop now',
  'Tạm tính': 'Subtotal', 'Gói quà': 'Gift wrapping', 'Miễn phí': 'Free', 'Tổng cộng': 'Total', 'Tổng:': 'Total:', 'Tiến hành thanh toán': 'Proceed to checkout',
  'Xoá': 'Remove', 'Tóm tắt đơn hàng': 'Order summary', 'Sửa giỏ hàng': 'Edit cart', 'Sản phẩm không đủ hàng.': 'Not enough stock.',
  'Sản phẩm đã hết hàng, vui lòng xoá khỏi giỏ.': 'This product is sold out, please remove it from your cart.',
  'Vui lòng sửa các sản phẩm được đánh dấu trước khi thanh toán.': 'Please fix the highlighted items before checking out.',
  'Một số sản phẩm không đủ hàng — hãy sửa lại giỏ hàng.': 'Some items are out of stock — please update your cart.',

  // Thanh toán
  'Địa chỉ giao hàng': 'Shipping address', 'Địa chỉ mặc định': 'Default address', 'Địa chỉ khác': 'Another address',
  'Giao tới một địa chỉ hoặc người nhận khác': 'Ship to a different address or recipient', 'Tên người nhận *': 'Recipient name *',
  'Số điện thoại *': 'Phone number *', 'Số điện thoại': 'Phone number', 'Địa chỉ nhận hàng *': 'Delivery address *',
  'Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố': 'House number, street, ward, district, city/province',
  'Số nhà, đường, phường, quận, tỉnh/thành': 'House number, street, ward, district, city',
  'Lưu làm địa chỉ mặc định cho lần sau': 'Save as my default address', 'Đặt địa chỉ này làm mặc định cho lần sau': 'Use this as my default address next time',
  'Bạn chưa lưu số điện thoại / địa chỉ trong hồ sơ.': 'You haven’t saved a phone number / address in your profile.', 'Cập nhật hồ sơ': 'Update profile',
  'Phương thức thanh toán': 'Payment method', 'Thanh toán khi nhận hàng (COD)': 'Cash on delivery (COD)', 'Trả tiền mặt cho nhân viên giao hàng': 'Pay the courier in cash',
  'Chuyển khoản qua mã QR': 'Bank transfer via QR code', 'Sắp ra mắt': 'Coming soon', 'Quét mã bằng app ngân hàng': 'Scan with your banking app',
  'Quét mã bằng app ngân hàng, đơn được xác nhận tự động': 'Scan with your banking app — your order is confirmed automatically',
  'Ghi chú': 'Notes', '(không bắt buộc)': '(optional)', 'Ví dụ: giao giờ hành chính, gọi trước khi giao…': 'E.g. deliver during office hours, call before delivery…',
  'Đặt hàng': 'Place order', 'Đặt hàng thành công': 'Order placed', 'Cảm ơn bạn đã đặt hàng!': 'Thank you for your order!', 'Mã đơn hàng:': 'Order number:',
  'Xem đơn hàng của tôi': 'View my orders', 'Thanh toán:': 'Payment:', 'Giao đến:': 'Ship to:', 'Chuyển khoản QR': 'QR transfer', '/ Giỏ hàng': '/ Cart', '/ Thanh toán': '/ Checkout',
  'Chưa có sản phẩm để thanh toán': 'Nothing to check out yet', 'Vui lòng chọn địa chỉ giao hàng.': 'Please choose a shipping address.',
  'Vui lòng nhập tên người nhận.': 'Please enter the recipient’s name.', 'Vui lòng nhập địa chỉ nhận hàng đầy đủ.': 'Please enter a full delivery address.',
  'Số điện thoại không hợp lệ.': 'Invalid phone number.', 'Khi nhận hàng (COD) ·': 'On delivery (COD) ·', 'Đang xử lý': 'Processing',
  'Đơn hàng sẽ được Nếp liên hệ xác nhận trong vòng 24 giờ.': 'Nếp will contact you to confirm your order within 24 hours.',
  // Thanh toán QR
  'Quét mã để thanh toán': 'Scan to pay', 'Số tiền': 'Amount', 'Nội dung chuyển khoản': 'Transfer note', 'Ngân hàng': 'Bank', 'Số tài khoản': 'Account number',
  'Chủ tài khoản': 'Account holder', 'Sao chép': 'Copy', 'Đã sao chép': 'Copied', 'Thời gian còn lại': 'Time remaining',
  'Đang chờ thanh toán…': 'Waiting for payment…', 'Đã nhận thanh toán': 'Payment received', 'Thanh toán thành công!': 'Payment successful!',
  'Giữ nguyên nội dung chuyển khoản để đơn được xác nhận tự động.': 'Keep the transfer note unchanged so your order is confirmed automatically.',
  'Mã QR đã hết hạn và đơn đã được huỷ.': 'The QR code has expired and the order was cancelled.',
  'Nếu Nương đã chuyển khoản, đừng lo — Nếp sẽ tự kiểm tra và liên hệ lại.': 'If you already transferred the money, don’t worry — Nếp will check and contact you.',
  'Đặt lại đơn': 'Order again', 'Đã thanh toán': 'Paid', 'Chờ thanh toán': 'Awaiting payment',
  'Thanh toán chuyển khoản': 'Bank transfer payment', 'Đã nhận': 'Received', 'Đã chép': 'Copied', 'Nội dung': 'Transfer note',
  'Mã hết hạn sau': 'Code expires in', 'Đặt lại đơn này': 'Order this again', 'Cần hoàn tiền': 'Refund pending', 'Mã QR chuyển khoản': 'Bank transfer QR code',
  'Thanh toán ngay': 'Pay now', 'Chuyển khoản QR': 'QR bank transfer',
  'Quét mã bằng app ngân hàng — đơn được xác nhận tự động khi nhận tiền': 'Scan with your banking app — your order is confirmed automatically once paid',
  'Mở app ngân hàng → Quét mã QR. Số tiền và nội dung đã được điền sẵn.': 'Open your banking app → Scan QR. The amount and note are filled in for you.',
  'Vui lòng giữ nguyên': 'Please keep the', 'nội dung chuyển khoản': 'transfer note', 'để hệ thống tự nhận tiền.': 'unchanged so the payment is matched automatically.',
  'Đang chờ thanh toán… Trang sẽ tự cập nhật khi nhận được tiền.': 'Waiting for payment… This page updates automatically once the money arrives.',
  'Đơn đã hết thời gian thanh toán và được huỷ tự động.': 'The payment time ran out and the order was cancelled automatically.',
  'Nếu bạn đã chuyển khoản, đừng lo — hệ thống vẫn ghi nhận và shop sẽ mở lại đơn hoặc hoàn tiền. Cần hỗ trợ, hãy gọi': 'If you already transferred the money, don’t worry — it is still recorded and we will reopen your order or refund you. For help, call',
  'Mã đơn': 'Order',

  // Đăng nhập / đăng ký / xác thực
  'Quên mật khẩu?': 'Forgot password?',
  'Quên mật khẩu': 'Forgot password',
  'Lấy lại mật khẩu': 'Reset your password',
  'Nhập Gmail Nương đã dùng để đăng ký. Nếp sẽ gửi một mã gồm 6 số về hộp thư.': 'Enter the email you signed up with. Nếp will send a 6-digit code to your inbox.',
  'Gửi mã xác thực': 'Send verification code',
  'Kiểm tra hộp thư': 'Check your inbox',
  'Nhập mã xác thực': 'Enter verification code',
  'Mã 6 số đã được gửi tới': 'A 6-digit code was sent to',
  'Không thấy thư? Hãy xem thêm mục Thư rác / Quảng cáo.': 'Can’t find it? Check your Spam / Promotions folder.',
  'Mã xác thực': 'Verification code',
  'Xác nhận mã': 'Confirm code',
  'Chưa nhận được mã?': 'Didn’t get the code?',
  'Gửi lại mã': 'Resend code',
  'Đổi email khác': 'Use a different email',
  'Đặt mật khẩu mới': 'Set a new password',
  'Mật khẩu mới': 'New password',
  'Nhập lại mật khẩu mới': 'Confirm new password',
  'Tối thiểu 6 ký tự': 'At least 6 characters',
  'Lưu mật khẩu mới': 'Save new password',
  'Nhớ ra mật khẩu rồi?': 'Remembered your password?',
  '← Về đăng nhập': '← Back to sign in',
  'Các bước': 'Steps',
  'Email': 'Email',
  'Vui lòng nhập đúng địa chỉ Gmail.': 'Please enter a valid email address.',
  'Nếu Gmail đã đăng ký, mã đã được gửi. Nương kiểm tra hộp thư nhé.': 'If this email is registered, a code has been sent. Please check your inbox.',
  "Mã đã hết hạn. Nương bấm \"Gửi lại mã\" để nhận mã mới.": "This code has expired. Tap “Resend code” to get a new one.",
  'Đã gửi mã mới. Mã cũ không còn dùng được.': 'A new code has been sent. The old code no longer works.',
  'Mã xác thực gồm 6 chữ số.': 'The verification code has 6 digits.',
  'Mã xác thực không đúng.': 'Incorrect verification code.',
  "Nhập sai quá nhiều lần. Nương bấm \"Gửi lại mã\" để nhận mã mới.": "Too many incorrect attempts. Tap “Resend code” to get a new one.",
  'Hai mật khẩu chưa khớp nhau.': 'The two passwords don’t match.',
  'Mật khẩu mới phải khác mật khẩu cũ.': 'Your new password must be different from the old one.',
  'Đổi mật khẩu thành công! Đang chuyển vào tài khoản…': 'Password changed! Taking you to your account…',
  'Hệ thống đang gửi quá nhiều email, Nương vui lòng thử lại sau ít phút.': 'Too many emails are being sent right now. Please try again in a few minutes.',
  'Vui lòng đợi': 'Please wait',
  'giây rồi gửi lại mã.': 'seconds before requesting a new code.',
  'Quên mật khẩu | Nếp Cài': 'Forgot password | Nếp Cài',
  'Chào mừng trở lại': 'Welcome back', 'Gmail': 'Email', 'Mật khẩu': 'Password', 'Hiện': 'Show', 'Ẩn': 'Hide', 'Chưa có tài khoản?': 'Don’t have an account?',
  'Đăng ký ngay': 'Sign up now', '← Về trang chủ': '← Back to home', 'Tạo tài khoản': 'Create account', 'Họ và tên *': 'Full name *', 'Họ và tên': 'Full name',
  'Mật khẩu *': 'Password *', 'Nhập lại *': 'Confirm *', 'Đã có tài khoản?': 'Already have an account?', 'Mật khẩu tối thiểu 6 ký tự.': 'At least 6 characters.',
  'Vui lòng nhập Gmail và mật khẩu.': 'Please enter your email and password.', 'Email hoặc mật khẩu không đúng.': 'Incorrect email or password.',
  'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư.': 'Your email isn’t confirmed yet. Please check your inbox.',
  'Vui lòng nhập họ và tên.': 'Please enter your full name.', 'Họ và tên không được để trống.': 'Full name is required.', 'Gmail không hợp lệ.': 'Invalid email address.',
  'Mật khẩu phải có ít nhất 6 ký tự.': 'Password must be at least 6 characters.', 'Hai mật khẩu không khớp.': 'Passwords do not match.',
  'Email này đã được đăng ký.': 'This email is already registered.', 'Tạo tài khoản thành công! Đang chuyển trang…': 'Account created! Redirecting…',
  'Đăng ký thành công! Vui lòng mở Gmail và bấm link xác nhận, sau đó đăng nhập.': 'Signed up! Please open your email and click the confirmation link, then log in.',
  'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.': 'Too many attempts — please try again in a few minutes.',
  'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.': 'Can’t reach the server. Check your connection and try again.', 'Đã có lỗi xảy ra.': 'Something went wrong.',
  'Đang xác thực…': 'Verifying…', 'Nếp đang kiểm tra liên kết trong email của Nương.': 'Nếp is checking the link from your email.', 'Hoàn tất': 'All done',
  'Xác thực thành công!': 'Email verified!', 'Xác thực thành công': 'Email verified',
  'Tài khoản của Nương đã được kích hoạt. Chào mừng Nương đến với Nếp Cài.': 'Your account is now active. Welcome to Nếp Cài.',
  'Bắt đầu mua sắm': 'Start shopping', 'Chưa xác thực được': 'Not verified yet', 'Liên kết đã hết hạn hoặc đã được sử dụng': 'This link has expired or was already used',
  'Nếu Nương đã bấm liên kết này trước đó thì tài khoản': 'If you already clicked this link before, your account', 'đã được xác thực': 'is already verified',
  '— Nương chỉ cần đăng nhập. Nếu chưa, hãy nhập Gmail để Nếp gửi lại email xác thực mới.': '— just log in. If not, enter your email and Nếp will send a new verification email.',
  'Gửi lại email xác thực': 'Resend verification email', 'Gửi lại email': 'Resend email', 'Không xác thực được tài khoản': 'We couldn’t verify your account',
  'Đã gửi! Nương mở Gmail (cả mục Thư rác/Quảng cáo) và bấm liên kết mới nhé.': 'Sent! Open your email (check Spam/Promotions too) and click the new link.',

  // Tài khoản khách
  'Xin chào': 'Hello', 'Đơn hàng của tôi': 'My orders', 'Thông tin cá nhân': 'Personal information', 'Số đơn hàng': 'Orders', 'Sản phẩm đã mua': 'Items bought',
  'Tổng chi tiêu': 'Total spent', 'Bạn chưa có đơn hàng nào.': 'You have no orders yet.', 'Lưu thay đổi': 'Save changes', 'Đã lưu thông tin.': 'Saved.',
  'Đã cập nhật thông tin cá nhân': 'Personal information updated', 'Có thể bạn sẽ thích': 'You may also like', 'Dành cho bạn': 'For you',
  'Đã xác nhận': 'Confirmed', 'Đang giao': 'Shipping', 'Đã giao': 'Delivered', 'Đã huỷ': 'Cancelled', 'Đã hoàn': 'Returned', 'Đơn hàng': 'Orders',
  'Địa chỉ giao hàng mặc định': 'Default shipping address', 'Thành viên từ': 'Member since',

  // Blog
  'Câu chuyện, triết lý và hành trình của Nếp Cài — trâm cài đất sét thủ công mang dấu ấn Việt.': 'The story, philosophy and journey of Nếp Cài — handmade clay hairpins with a Vietnamese soul.',
  'Câu chuyện của Nếp đang được viết — hẹn Nương sớm nhé.': 'Nếp’s story is still being written — see you soon.',
  '“Mỗi chiếc trâm là một nếp nhà.”': '“Every hairpin carries a family tradition.”', 'Ghé xem những thiết kế được nặn tay, vẽ tay và nung từ đất sét Việt.': 'Discover designs hand-molded and hand-painted from Vietnamese clay.',
  'Khám phá Tập phẩm': 'Explore collections', 'Góc Nếp — văn hoá Việt, thủ công đất sét, làm đẹp và cảm hứng từ Nếp.': 'Nếp Journal — Vietnamese culture, clay craft, beauty and inspiration.',
  'Cảm hứng từ văn hoá Việt,': 'Inspired by Vietnamese culture,', 'kể bằng đất và bằng tay.': 'told with clay and by hand.',
  'Văn hoá Việt': 'Vietnamese culture', 'Thủ công đất sét': 'Clay craft', 'Làm đẹp cùng Nếp': 'Beauty with Nếp', 'Cảm hứng từ Nếp': 'Inspired by Nếp', 'Chủ đề': 'Topics',
  'Chưa có bài viết trong chủ đề này.': 'No posts in this topic yet.', 'Góc Nếp đang được vun đắp — hẹn Nương sớm nhé.': 'Nếp Journal is growing — see you soon.',
  'Đọc bài viết': 'Read article', 'Bài viết khác': 'More articles', 'Không tìm thấy bài viết': 'Article not found', 'Về Góc Nếp': 'Back to Nếp Journal', 'Xem trâm cài': 'Shop hairpins',
  'Quay lại Góc Nếp': 'Back to Nếp Journal', 'Quay lại Về Nếp': 'Back to About Nếp',

  // Chính sách (nội dung trang)
  'Chính sách & Hỗ trợ': 'Policies & Support', 'Nếp luôn ở đây để giúp Nương an tâm mua sắm.': 'Nếp is always here so you can shop with peace of mind.', 'Mục lục': 'Contents',
  'Chính sách mua hàng, đổi trả, hướng dẫn sử dụng và bảo quản trâm cài Nếp Cài.': 'Nếp Cài purchase and return policies, plus how to wear and care for your hairpins.',
  'Nương có thể đặt hàng qua hai hình thức:': 'You can order in two ways:', 'Website:': 'Website:',
  'Chọn sản phẩm, thêm vào giỏ hàng và điền thông tin nhận hàng.': 'Choose your products, add them to the cart and fill in your delivery details.',
  'Miễn phí vận chuyển cho tất cả đơn hàng đặt thành công trên website.': 'Free shipping on every order placed on the website.', 'Fanpage / Zalo:': 'Fanpage / Zalo:',
  'Nhắn tin trực tiếp cho Nếp để được tư vấn và nhận': 'Message Nếp directly for advice and get', 'ưu đãi giảm thêm 10%': 'an extra 10% off',
  'khi đặt hàng qua hai kênh này.': 'when ordering through these two channels.', 'XÁC NHẬN & THANH TOÁN': 'CONFIRMATION & PAYMENT',
  'Sau khi nhận đơn, Nếp sẽ liên hệ xác nhận thông tin trước khi xử lý và gửi hàng.': 'After receiving your order, Nếp will contact you to confirm the details before processing and shipping.',
  'Hỗ trợ thanh toán khi nhận hàng (COD).': 'Cash on delivery (COD) is available.',
  'Hỗ trợ chuyển khoản qua mã QR: mã có hiệu lực 5 phút, đơn được ghi nhận đã thanh toán tự động ngay khi Nếp nhận được tiền.': 'Bank transfer by QR code is available: the code is valid for 5 minutes and your order is marked as paid automatically as soon as Nếp receives the money.', 'Đơn hàng chỉ được xác nhận sau khi Nếp liên hệ thành công với Nương.': 'An order is confirmed only after Nếp has successfully contacted you.',
  'GIAO HÀNG & ĐÓNG GÓI': 'SHIPPING & PACKAGING', 'Mỗi sản phẩm đều được đóng hộp quà miễn phí và cẩn thận trước khi gửi đi.': 'Every product is carefully packed in a free gift box before shipping.',
  'Thời gian giao hàng phụ thuộc vào khu vực nhận hàng và đơn vị vận chuyển.': 'Delivery time depends on your area and the shipping carrier.',
  '🍃 Nếp mong mỗi món quà nhỏ sẽ được gửi đến Nương thật trọn vẹn!': '🍃 Nếp hopes every little gift reaches you perfectly!',
  'Hỗ trợ đổi sản phẩm trong vòng': 'Exchanges are supported within', '07 ngày kể từ ngày nhận hàng': '07 days of delivery',
  'nếu sản phẩm bị lỗi chế tác, hư hỏng hoặc giao sai mẫu từ phía Nếp.': 'if the product has a crafting defect, is damaged, or the wrong design was sent by Nếp.',
  'Sản phẩm đổi trả cần còn nguyên vẹn và đầy đủ phụ kiện đi kèm.': 'Returned products must be intact with all included accessories.',
  'Không áp dụng đổi trả với sản phẩm đã qua sử dụng, hư hỏng do khách hàng hoặc thay đổi ý định mua hàng.': 'Returns don’t apply to used products, damage caused by the customer, or a change of mind.',
  'Những sai khác nhỏ về màu sắc, đường nét do đặc trưng chế tác thủ công không được xem là lỗi sản phẩm.': 'Small variations in colour and lines from handcrafting are not considered defects.',
  'Nếp chịu phí vận chuyển nếu lỗi phát sinh từ phía Nếp.': 'Nếp covers shipping costs if the fault is on Nếp’s side.',
  '🍃 Nương vui lòng liên hệ Nếp và cung cấp hình ảnh hoặc video sản phẩm để được hỗ trợ đổi trả nhé!': '🍃 Please contact Nếp with photos or a video of the product so we can help with your return!',
  'Cách 1: Kết hợp vòng trâm và cây trâm': 'Option 1: Hair ring with hair stick', 'Cách 2: Sử dụng thân trâm độc lập': 'Option 2: Hair stick on its own',
  'Gom một phần tóc phía sau đầu, luồn một phần tóc qua vòng trâm.': 'Gather some hair at the back of your head and pull part of it through the ring.',
  'Điều chỉnh vòng trâm ôm lấy phần tóc đã gom.': 'Adjust the ring so it holds the gathered hair.',
  'Dùng thân trâm luồn xuyên qua vòng trâm và phần tóc để cố định.': 'Slide the stick through the ring and your hair to hold it in place.',
  'Điều chỉnh trâm ngay ngắn, để phần dây trang trí buông rủ tự nhiên.': 'Straighten the hairpin and let the decorative charm hang naturally.',
  'Gom một phần tóc phía sau đầu theo kiểu búi hoặc xoắn nhẹ.': 'Gather some hair at the back of your head into a bun or a light twist.',
  'Dùng thân trâm luồn xuyên qua phần tóc đã gom để cố định.': 'Slide the stick through the gathered hair to hold it in place.',
  'Có thể khéo léo luồn và đan cây trâm qua các lọn tóc để giữ nếp tóc chắc chắn.': 'You can weave the stick through strands of hair for a firmer hold.',
  'Điều chỉnh trâm cân đối và ngay ngắn theo kiểu tóc mong muốn.': 'Adjust the stick so it sits balanced and straight for your style.',
  '🍃 Để giữ gìn vẻ đẹp và độ bền của sản phẩm, Nếp khuyến khích Nương lưu ý:': '🍃 To keep your hairpin beautiful and durable, Nếp recommends:',
  'Tránh va đập mạnh, làm rơi hoặc tác động lực khiến sản phẩm bị cong, gãy.': 'Avoid strong impacts, drops or force that could bend or break it.',
  'Hạn chế để sản phẩm tiếp xúc trực tiếp với nước, hóa chất, nước hoa và các loại mỹ phẩm.': 'Limit direct contact with water, chemicals, perfume and cosmetics.',
  'Không kéo, giật hoặc tác động mạnh lên các chi tiết hoa và dây treo trang trí.': 'Don’t pull or tug on the flower details or the hanging charm.',
  'Sau khi sử dụng, nhẹ nhàng lau sạch bằng khăn mềm và bảo quản trong hộp riêng.': 'After use, wipe gently with a soft cloth and store it in its own box.',
  'Tránh đặt sản phẩm tại nơi có nhiệt độ cao, độ ẩm lớn.': 'Keep it away from heat and high humidity.',
  'Điện thoại': 'Phone', 'Địa chỉ': 'Address', 'Nhắn tin Zalo': 'Message on Zalo', 'Theo dõi Facebook': 'Follow on Facebook', 'Gọi ngay': 'Call now',

  // Tiêu đề tab trình duyệt
  'Nếp Cài | Trâm cài đất sét nặn tay': 'Nếp Cài | Hand-molded clay hairpins', 'Tập phẩm | Nếp Cài': 'Collections | Nếp Cài', 'Trâm cài | Nếp Cài': 'Hairpins | Nếp Cài',
  'Sản phẩm | Nếp Cài': 'Product | Nếp Cài', 'Giỏ hàng | Nếp Cài': 'Cart | Nếp Cài', 'Thanh toán | Nếp Cài': 'Checkout | Nếp Cài', 'Về Nếp | Nếp Cài': 'About Nếp | Nếp Cài',
  'Góc Nếp | Nếp Cài': 'Nếp Journal | Nếp Cài', 'Bài viết | Nếp Cài': 'Article | Nếp Cài', 'Chính sách & Hỗ trợ | Nếp Cài': 'Policies & Support | Nếp Cài',
  'Đăng nhập | Nếp Cài': 'Log in | Nếp Cài', 'Đăng ký | Nếp Cài': 'Sign up | Nếp Cài', 'Tài khoản của tôi | Nếp Cài': 'My account | Nếp Cài', 'Xác thực email | Nếp Cài': 'Email verification | Nếp Cài',
  'Chọn ảnh': 'Choose image', 'Ảnh': 'Image', 'chiếc': 'pcs', 'sản phẩm': 'products', 'bạn': 'you',
}};

/* Câu có chứa số / tên (không dịch nguyên câu được) */
const PATTERNS = { en: [
  [/^Còn (\d+) chiếc$/, 'In stock: $1'],
  [/^Chỉ còn (\d+) chiếc( trong kho\.)?$/, 'Only $1 left'],
  [/^Mã:\s*(.+)$/, 'SKU: $1'],
  [/^(.+) · Mã (.+)$/, '$1 · SKU $2'],
  [/^(\d+) sản phẩm$/, '$1 products'],
  [/^Số lượng: (\d+)$/, 'Quantity: $1'],
  [/^Ảnh (\d+)$/, 'Image $1'],
  [/^Xin chào,? (.+?)!?$/, 'Hello, $1!'],
  [/^Chào (.+), tài khoản của Nương đã được kích hoạt\. Chào mừng Nương đến với Nếp Cài\.$/, 'Hi $1, your account is now active. Welcome to Nếp Cài.'],
  [/^Không tìm thấy sản phẩm cho “(.+)”\.$/, 'No products found for “$1”.'],
  [/^Không tải được sản phẩm: (.+)$/, 'Couldn’t load products: $1'],
  [/^Quay lại (Về Nếp|Góc Nếp)$/, m => 'Back to ' + (m[1] === 'Về Nếp' ? 'About Nếp' : 'Nếp Journal')],
  [/^Thành viên từ (.+)$/, 'Member since $1'],
  [/^Đơn #(\d+)$/, 'Order #$1'],
  [/^Đã đặt (\d+) sản phẩm$/, '$1 items ordered'],
  [/^(.+) \| Nếp Cài$/, m => (DICT.en[m[1]] || m[1]) + ' | Nếp Cài'],
]};

/* Dịch một chuỗi tiếng Việt sang ngôn ngữ đang chọn */
function t(s) {
  if (LANG === 'vi' || s == null) return s;
  const key = String(s).replace(/\s+/g, ' ').trim();
  if (!key) return s;
  const d = DICT[LANG] || {};
  if (Object.prototype.hasOwnProperty.call(d, key)) {
    const str = String(s);
    return str.match(/^\s*/)[0] + d[key] + str.match(/\s*$/)[0];   // giữ khoảng trắng hai đầu
  }
  for (const [re, rep] of (PATTERNS[LANG] || [])) {
    const m = key.match(re);
    if (m) return typeof rep === 'function' ? rep(m) : key.replace(re, rep);
  }
  return s;
}

/* ---------- Tự dịch DOM khi chọn ngôn ngữ khác tiếng Việt ---------- */
(function autoTranslate() {
  if (LANG === 'vi') return;
  const SKIP = 'script,style,textarea,[data-no-i18n],[translate="no"]';
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const doText = n => {
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    const raw = n.nodeValue;
    if (!/[À-ỹđĐ]/.test(raw)) return;
    const out = t(raw);
    if (out !== raw) n.nodeValue = out;
  };
  const doEl = el => {
    if (el.closest(SKIP)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && /[À-ỹđĐ]/.test(v)) { const o = t(v); if (o !== v) el.setAttribute(a, o); }
    }
  };
  const walk = root => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    root.querySelectorAll('*').forEach(doEl);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) doText(w.currentNode);
  };
  // Chỉ gán khi khác — gán lại cùng giá trị cũng sinh sự kiện thay đổi, gây vòng lặp vô tận
  const fixTitle = () => { const o = t(document.title); if (o !== document.title) document.title = o; };
  const run = () => {
    walk(document.body);
    fixTitle();
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
        else m.addedNodes.forEach(walk);
      }
      fixTitle();
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
