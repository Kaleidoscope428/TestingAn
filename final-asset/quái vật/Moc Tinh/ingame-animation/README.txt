HỘ MẠCH / ENM-003 / MỘC TINH V2
Mở index.html sau khi giải nén. Chọn Lên sân để xem Mộc Tinh cùng Ma Da V6 và Ma Trơi V2. Thời gian đi hết quãng đường mẫu lần lượt là 10 giây, 6 giây và 3,33 giây. Tốc độ tịnh tiến do game điều khiển.
Dùng moc_tinh.json + sheets/move.png hoặc frames/move/*.png. Mỗi khung RGBA 256 × 256 px, neo (128,222) tính từ góc trái trên. Sprite sheet 8 cột × 8 hàng. Đọc hàng ngang, khung 0–59 ở 30 fps rồi về 0. Bỏ 4 ô trống cuối.
Hai điểm chống tay theo hướng người xem ở khung 0 bên trái và 30 bên phải. Độ lún lớn nhất ở 3 và 33. Có thể đặt âm thanh tại hai điểm chạm theo trường events của JSON. Bản demo không kèm âm thanh. Bóng nền chỉ xuất hiện trong bản xem thử.
Để tùy chỉnh bụi, thay ảnh ghép bằng layers/body.png rồi layers/dust.png ở cùng khung và cùng tọa độ.
JavaScript Canvas khi đặt thư mục ở /MocTinh/ và nạp player.js
const data = await fetch('/MocTinh/moc_tinh.json').then(r=>r.json())
const mob = await createMocTinh(data,'/MocTinh/',true)
Mỗi khung gọi mob.update(deltaMs) rồi mob.render(ctx,x,y,scale,1). Tham số cuối 0–1 chỉnh độ hiện của bụi. Nếu dùng ảnh ghép, thay true bằng false.
Nền tảng khác dùng i = floor(elapsedMs * 30 / 1000) % 60. Ô nguồn bắt đầu tại ((i % 8) * 256, floor(i / 8) * 256). Vẽ tại (x − 128 × scale, y − 222 × scale).
index.html, assets.js, demo_mada.png, demo_matroi.png và scene.jpg chỉ dùng trong demo.
