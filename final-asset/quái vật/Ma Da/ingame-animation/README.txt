HỘ MẠCH  /  ENM-001  /  MA DA V6
Mở index.html sau khi giải nén. Chọn Lên sân để xem quái trôi xuống trong 6 giây minh họa. Bỏ chọn Xoáy xanh để xem riêng thân.
Tài nguyên chính gồm ma_da.json và sheets/move.png. Có thể dùng 60 PNG trong frames/move thay cho sheet. Chỉ cần nạp một cách.
Mỗi ô 256 × 256 px. 8 cột × 8 hàng. Đọc 60 khung (0–59), bỏ 4 ô trống cuối, lặp ở 30 fps. Gốc tọa độ trên trái. Neo [128,236] cố định gần chóp đuôi. Vị trí di chuyển và tốc độ xuống sân do game điều khiển.
Nếu muốn điều khiển VFX, thay sheet ghép bằng 3 sheet trong layers. Vẽ cùng tọa độ theo thứ tự back → body → front. Alpha 40% đã có sẵn trên hai lớp nước. Giữ alpha khi vẽ ở 1 để tránh nhân thêm 40%. Trong 2 giây có hai vòng chuyển động của thân nước và một vòng ngoài. Tóc và tay đã ghép vào body.
Ví dụ JavaScript Canvas khi đặt thư mục trên máy chủ ở /MaDa/ và nạp player.js
const data = await fetch('/MaDa/ma_da.json').then(r=>r.json())
const mob = await createMaDa(data,'/MaDa/',true)
Trong vòng cập nhật gọi mob.update(deltaMs) rồi mob.render(ctx,x,y,scale,1). Thay true bằng false nếu dùng ảnh ghép. Tham số cuối của render là hệ số hiện lớp nước từ 0 tới 1 khi dùng lớp rời.
Với nền tảng khác, dùng i = floor(elapsedMs * 30 / 1000) % 60, đọc ô tại (i % 8 * 256, floor(i / 8) * 256). Vẽ tại (x − 128 × scale, y − 236 × scale).
Các file assets.js, scene.jpg, index.html chỉ phục vụ bản xem thử.
