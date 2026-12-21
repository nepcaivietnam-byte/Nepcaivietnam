# Nếp Cài — Web bán châm cài tóc

Web tĩnh HTML/CSS/JS, dữ liệu lưu trên Supabase (chỉ dùng anon key, bảo mật bằng RLS).

## Cấu trúc thư mục
```
index.html          → Trang chủ (dùng home/style.css + home/script.js). Địa chỉ gọn: /, /tram-cai/, /product/?id=…
assets/
  css/base.css      → màu, font, nút, thẻ sản phẩm, form dùng chung
  css/layout.css    → header (menu 2 bên logo, tìm kiếm), footer, ô đăng ký nhận tin, banner trang con, thẻ bài viết
  js/config.js      → URL + anon key Supabase, tên shop, SĐT, Gmail, Facebook, TikTok, Instagram
  js/common.js      → kết nối Supabase, header (ảnh tròn tài khoản, nút VI/EN), giỏ hàng, footer
  js/i18n.js        → song ngữ: từ điển tiếng Anh cho giao diện + tr() đọc cột translations trong DB
  images/brand/     → logo Nếp Cài (bản màu & bản kem), favicon, banner (768/1280/2048px)
  images/col-*.jpg, story-trio.jpg, auth-*.jpg → ảnh trâm tách nền từ banner, đặt trên nền lụa
  images/hero/      → ảnh banner trang con
home/      script + style của trang chủ (index.html ở gốc); home/index.html chỉ chuyển link cũ về /
tap-pham/           Danh sách bộ sưu tập (Tập phẩm)
tap-pham-chi-tiet/  Một bộ sưu tập: ý nghĩa bộ sưu tập + ý nghĩa từng sản phẩm (?id=...)
tram-cai/  Tất cả trâm cài: tab loại, lọc bộ sưu tập, tìm kiếm, sắp xếp, phân trang
shop/      (chỉ còn để chuyển hướng link cũ sang tram-cai/)
product/   Chi tiết sản phẩm: nhiều ảnh, 4 tab, sản phẩm liên quan (?id=...)
ve-nep/    Về Nếp — các bài kể chuyện do admin đăng
goc-nep/   Góc Nếp — blog theo chủ đề, phân trang
bai-viet/  Chi tiết một bài viết (?id=...)
chinh-sach/ Chính sách mua hàng, đổi trả, hướng dẫn sử dụng & bảo quản, liên hệ
cart/      Giỏ hàng → chuyển sang trang thanh toán
checkout/  Thanh toán: địa chỉ mặc định / khác, COD hoặc chuyển khoản QR (SePay), ghi chú, "Mua ngay"; /checkout/?pay=ID mở lại QR
quen-mat-khau/  Quên mật khẩu: nhập email → mã 6 số (đếm ngược 1 phút, gửi lại mã, sai 5 lần phải xin mã mới) → đặt mật khẩu mới
           Mẫu email: supabase/email-templates/reset-password.html (dán vào Supabase → Authentication → Emails → Reset Password)
xac-thuc/  Trang báo "Xác thực thành công" khi khách bấm link trong email đăng ký (link hết hạn → gửi lại)
login/     Đăng nhập (admin → admin/, khách → customer/)
register/  Đăng ký khách hàng
customer/  Trang khách hàng (đơn hàng, thông tin cá nhân)
admin/     Trang quản trị — js/ tách theo mục:
           core (dùng chung) · dashboard (Tổng quan) · orders (Đơn hàng, Vận chuyển)
           catalog (Bộ sưu tập, Sản phẩm, Tồn kho) · blog (Về Nếp, Góc Nếp)
           banners (Banner trang chủ) · images (Tối ưu ảnh) · reports (Doanh thu, Khách hàng, Đăng ký nhận tin)
supabase/  Chạy lần lượt trong SQL Editor (DB thật đã chạy đủ các file):
           01_supabase_setup.sql (tạo bảng) · 02_checkout_va_don_hang.sql (thanh toán/đơn hàng)
           03_tap_pham_blog_banner_van_chuyen.sql (bộ sưu tập, ảnh phụ, banner, bài viết, đăng ký nhận tin, 6 trạng thái đơn)
           05_song_ngu.sql (cột translations + bản dịch tiếng Anh)
           06_thanh_toan_qr.sql (thanh toán QR SePay, tự huỷ đơn QR quá 5 phút bằng pg_cron)
           functions/sepay-webhook/ (Edge Function nhận tiền từ SePay, verify_jwt = false)
render.yaml  Cấu hình deploy Render
```
Mỗi folder gồm `index.html` + `style.css` + `script.js` của trang đó.

## Chạy thử trên máy
Mở terminal tại thư mục này:
```
python -m http.server 8000
```
Rồi vào http://localhost:8000

## Deploy lên Render
1. Đưa toàn bộ thư mục này lên một repo GitHub.
2. Render → **New → Static Site** → chọn repo.
3. Build Command: để trống · Publish Directory: `.`
4. Bấm **Create Static Site**.

## Sau khi có link Render
Supabase → **Authentication → URL Configuration** (thiếu bước này thì link xác thực trong email sẽ chạy về localhost):
- Site URL: `https://nepcaivietnam.com`
- Redirect URLs: `https://nepcaivietnam.com/**`, `https://www.nepcaivietnam.com/**`, `https://nepcaivietnam.onrender.com/**`

## Thanh toán QR (SePay)
- Tài khoản nhận tiền + thời hạn mã: `assets/js/config.js` → `PAYMENT`.
- SePay → Webhook: URL `https://ejcsqfyfhjoaptryhspu.supabase.co/functions/v1/sepay-webhook`, xác thực **API Key**, lọc mã `NC`.
- Khoá API lưu ở Supabase → Edge Functions → Secrets với tên `SEPAY_API_KEY` (không bao giờ đặt trong code).
- Đơn QR quá 5 phút chưa trả: tự huỷ, trả hàng về kho. Tiền về trễ: tự mở lại đơn nếu còn hàng, không thì admin thấy nhãn **Cần hoàn tiền**.
- Nhật ký mọi giao dịch SePay: bảng `sepay_transactions`.

## Song ngữ VI / EN
- Chữ cố định của giao diện: thêm cặp `'tiếng Việt': 'English'` vào `DICT.en` trong `assets/js/i18n.js`.
- Nội dung từ DB (sản phẩm, bộ sưu tập, bài viết, banner): nhập ở khối **Bản tiếng Anh** trong form admin. Để trống thì web hiện tiếng Việt.
- Thêm ngôn ngữ khác: thêm mã vào `LANGS`, thêm từ điển `DICT.<mã>`, và nhập bản dịch `translations.<mã>`.

## Trạng thái đơn hàng
Cần xử lý → Đã xác nhận (cần giao) → Đang giao → **Đã giao** (chỉ trạng thái này được cộng doanh thu).
Huỷ (từ Cần xử lý / Đã xác nhận) hoặc Hoàn hàng (từ Đang giao / Đã giao) đều tự trả hàng về kho; “Mở lại đơn” sẽ trừ kho lại.

## Ảnh trong Storage (bucket `product-images`)
`products/` ảnh sản phẩm · `collections/` ảnh bộ sưu tập · `posts/` ảnh bìa bài viết · `banners/` ảnh trình chiếu trang chủ.
Ảnh tải lên trong admin được tự nén sang WebP (tối đa 1600px, banner 2048px). Ảnh cũ: admin → **Tối ưu ảnh** để nén, tìm và xoá ảnh không dùng (bản gốc giữ ở `backup/` cho tới khi bấm xoá).
