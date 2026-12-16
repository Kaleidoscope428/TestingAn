HỘ MẠCH  /  LAM V9
Mở index.html sau khi giải nén. Giữ chuột, chạm hoặc giữ phím cách. Demo coi mọi nét thả bình thường là hợp lệ.

Dùng trong game
Chọn sheets/ + lam.json hoặc frames/ theo cách nạp hình của game. Không cần nạp cả hai. PNG RGBA trong suốt. JSON là quy ước riêng của nhóm, không phụ thuộc engine. Tên file trong frames/<clip>/ bắt đầu từ 000.png.
Mỗi ô 256 × 256 px. Neo (128,247) giữa chân tính từ góc trái trên. Khung i bắt đầu ở x = (i % columns) × 256, y = floor(i / columns) × 256. Chỉ đọc count ô. idle có 4 ô trống ở cuối.
Đọc durationMs[i] nếu có, nếu không thì lấy 1000 / fps. Loop quay về 0. Clip chạy một lần chuyển sang next.
idle → bắt đầu vẽ → raise → charge lặp. Nhấc tay hợp lệ từ raise hoặc charge → cast → recover → idle. Hủy hoặc sai → idle. Nét mới được ưu tiên, có thể cắt ngang chiêu trước. Nét rất nhanh có thể nhảy tư thế khi chuyển ngay sang cast.
Tại cast khung 10 (đếm từ 0) phát cast_peak. Tọa độ đầu ngón theo ô ảnh. Trong game lấy vị trí neo nhân vật cộng (tipPx − anchorPx) nhân tỉ lệ. Nên xử lý kết quả nhận dạng độc lập với sự kiện hình ảnh.

JavaScript Canvas
Nạp player.js. Ví dụ với game chạy trên HTTP và thư mục /lam/
const data = await fetch('/lam/lam.json').then(r => r.json())
const lam = await createLam(data, e => console.log(e), '/lam/')
Gọi lam.beginDraw() khi đặt ngón, lam.finishDraw(valid) khi nhấc, lam.finishDraw(false) khi hủy. Mỗi khung gọi lam.update(deltaMs) và lam.render(ctx, x, y, scale). Xem index.html để chạy offline với assets.js chứa dữ liệu giống lam.json.
Nếu dùng ngôn ngữ khác, chỉ cần đọc lam.json và cắt PNG theo công thức trên. Với quái có thể dùng lại cấu trúc clips và neo, thay tên trạng thái và sự kiện theo gameplay.
