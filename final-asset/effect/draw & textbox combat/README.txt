HỘ MẠCH • Khung lam ngọc V3

Thay cả bộ ảnh V2 và frame.js vì kích thước đã đổi. API giữ nguyên. Chọn một trong hai cách bên dưới.
Demo độc lập HoMach-KhungChu-V3.html hoặc mở index.html kèm demo/. Thử V để so sánh Ma Da với Mộc Tinh rồi chọn C, Z, L. Nút Hạ cả ba thiêu tất cả dấu còn lại.

1. Canvas JS
Chép frame.js, png/ và glyphs/ vào assets/. Nạp assets/frame.js bằng script. Khởi tạo một lần trong hàm async

const kit = await createRuneKit(async path => {
  const im = new Image()
  im.src = 'assets/' + path
  await im.decode()
  return im
}, (w,h) => Object.assign(document.createElement('canvas'), {width:w,height:h}))

Mỗi quái tạo một đối tượng
const label = kit.create('VCLZ')

Khi nhận nét đúng, gọi label.hit('V') một lần. Hàm thiêu mọi dấu V và trả true nếu đó là đòn kết thúc. Khi ấy kích hoạt hoạt ảnh quái chết ngay. label.hit() để hạ ngay toàn bộ dấu. Giữ label ở vị trí cuối đến khi label.done dù sprite quái đã biến mất.
Mỗi lần vẽ lại sân gọi
label.update(deltaMs)
label.draw(ctx, centerX, centerY, 0.4)

2. Sprite sheet trong engine khác
Dùng label.json và PNG trong png/, glyphs/, fx/. SVG là bản vector. Tâm khung trùng tâm cụm chữ. Hai đầu 28 × 96, kéo center từ 32 thành 64 × N px. Tổng rộng 56 + 64 × N, cao 96. Mỗi chữ 64 × 70, tâm tại (60 + 64 × i, 48) từ góc trái trên, i bắt đầu ở 0. caret là ^.
Tất cả sheet phát một lần 30 fps, đọc ngang rồi xuống hàng. Tính i = floor(ms × 0.03). Ẩn khi i >= count. Căn tâm từng ô, kể cả phần trong suốt.
• Thay riêng dấu đúng bằng burn tương ứng 9 hình, ô 96 × 128, 3 cột. Sau 300 ms bỏ dấu. Nếu còn dấu khác, thu ô trống về 0 trong 135 ms, giữ tâm khung.
• Nếu ban đầu chỉ có một dấu, phát vanish_1 cùng lúc burn. Vẽ burn trên cùng. Kết thúc sau 500 ms.
• Nếu ban đầu nhiều dấu, đợi 300 ms sau đòn cuối rồi thay nền bằng vanish_N với N là số ô ngay trước đòn cuối (thường là 1). Kết thúc sau tổng 800 ms. Không thu chiều rộng trong khi cháy lần cuối.
• vanish_N có 15 hình, 5 cột, mỗi ô rộng hơn nền 48 px và cao 160 px. Đã xuất cho N từ 1 đến 8.
