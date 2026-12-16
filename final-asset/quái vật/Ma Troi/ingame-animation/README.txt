HỘ MẠCH / ENM-002 / MA TRƠI V2
Mở index.html sau khi giải nén. So tốc độ đặt Ma Trơi và Ma Da cùng sân, với thời gian di chuyển mẫu 3,33 giây và 6 giây. Tốc độ tịnh tiến do game điều khiển độc lập với nhịp lửa.
Dùng ma_troi.json + sheets/move.png hoặc frames/move/*.png. Mỗi khung RGBA 256 × 256 px, điểm neo (128,224) tính từ góc trái trên. Sprite sheet có 8 cột × 8 hàng. Chạy 0–59 rồi về 0 ở 30 fps. Bỏ 4 ô trống cuối.
Muốn chỉnh tàn lửa thì dùng layers/body.png rồi layers/sparks.png ở cùng khung và cùng tọa độ thay cho ảnh ghép.
JavaScript Canvas khi đặt thư mục ở /MaTroi/ và nạp player.js
const data = await fetch('/MaTroi/ma_troi.json').then(r=>r.json())
const mob = await createMaTroi(data,'/MaTroi/',true)
Mỗi khung gọi mob.update(deltaMs) rồi mob.render(ctx,x,y,scale,1). Tham số cuối 0–1 chỉnh độ hiện của tàn lửa. Nếu chỉ dùng ảnh ghép, thay true bằng false.
Nền tảng khác dùng i = floor(elapsedMs * 30 / 1000) % 60. Ô nguồn bắt đầu tại ((i % 8) * 256, floor(i / 8) * 256). Vẽ tại (x − 128 × scale, y − 224 × scale).
index.html, assets.js, demo_mada.png và scene.jpg chỉ dùng trong demo.
