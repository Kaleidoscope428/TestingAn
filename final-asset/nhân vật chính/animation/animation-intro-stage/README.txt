HỘ MẠCH • LAM V11 • VÀO TRẬN

Mở index.html để xem và bấm Chạy lại. Lam-V11.html là bản độc lập.
Bản V11 giữ các clip V10. Nếu chỉ bổ sung phần chạy, dùng sheets/enter.png, lam.json, player.js. Nếu dùng assets.js nhúng sẵn ảnh, thay cả assets.js. frames/enter/ chứa PNG lẻ trong suốt. Sân và bóng chân chỉ dùng trong demo.

Nạp player.js và assets.js rồi gọi trong hàm async
const lam = await createLam(window.LAM, e => console.log(e.name))
lam.enter()

Trong vòng vẽ, sau khi vẽ lại sân
lam.update(deltaMs)
lam.render(ctx, 270, 890, 0.45)

Điểm render là vị trí đích ở chân. Demo dùng 540 × 960, vị trí đích (270,890). Nếu canvas khác, dùng tọa độ đứng nghỉ sẵn có. lam.enter() mặc định chạy 392 × scale pixel. Có thể gọi lam.enter((startY - endY) / scale) để chỉnh quãng đường. Không cộng thêm chuyển động lên render. Nếu vẽ bóng riêng, tâm bóng ở (x, y + lam.offsetY * scale).
Khung 28 phát arrive (đặt chân xuống). Hết 1,2 giây tự chuyển sang idle và phát ready để bắt đầu nhận nét vẽ. Chỉ gọi lam.enter() một lần mỗi lượt. lam.reset() về đứng nghỉ. beginDraw() bị khóa trong đoạn vào sân.

Engine khác
Clip enter có 36 khung, 30 fps, chạy một lần. Sheet 6 × 6, ô rộng 256 cao 288, giữ neo (128,247). Các clip còn lại vẫn là 256 × 256. Đọc clips.enter.offsetY[i] trong lam.json, theo đơn vị pixel gốc, chiều dương xuống. Vẽ ô thứ i (đếm từ 0 theo hàng ngang) với góc trái trên tại (x - 128 × scale, y + (offsetY[i] - 247) × scale). Nếu chỉ chạy sheet tại chỗ, Lam sẽ không tiến lên. Sang idle từ khung 0 sau 36 hình.

defeat bắt đầu từ đứng nghỉ, defeat_charge từ tay đang giơ. Cả hai dài 1,4 giây, 42 khung, 30 fps, RGBA 256 × 256 px, 7 cột × 6 hàng. Neo (128,247) tính từ góc trái trên. Ở khung 18 (0,60 giây) phát kneel. Hết clip phát defeat_end và giữ nguyên khung 41. Sự kiện chỉ phát một lần. Không có âm thanh hay VFX đi kèm.
JavaScript Canvas
const data = await fetch('/lam/lam.json').then(r => r.json())
const lam = await createLam(data, event => console.log(event.name), '/lam/')
Gọi lam.defeat() khi thua. Vẫn gọi lam.update(deltaMs) và lam.render(ctx,x,y,scale) trong khi chờ defeat_end. Có thể hiển thị màn hình kết quả khi nhận defeat_end. lam.reset() khi chơi lại. beginDraw() và finishDraw(valid) như V9.
Nếu tự tích hợp, chọn nhánh theo tư thế tay gần nhất. Với động tác giữa chừng, chuyển sang tư thế bắt đầu gần nhất có thể có bước nhảy nhỏ. Đặt i = min(41, floor(elapsedMs * 30 / 1000)), vẽ ô tại ((i % 7) * 256, floor(i / 7) * 256). Giữ nguyên vị trí neo và tỷ lệ suốt clip.
