# Hộ Mạch • BOSS_01 • Xương Cuồng và Lam

Giải nén cả thư mục rồi mở preview.html. Nhấn giữ “Giữ mở cổng” đến khi muốn đóng. Chọn “Rễ trồi” rồi thử “Ngắt đòn” trong 1,5 giây đầu. Sân, vạch và vòng trong stage.js chỉ dùng để xem. Không có âm thanh, quái con, xử lý nét vẽ hoặc HUD thật trong gói này.

## Dữ liệu

atlas/ chứa PNG RGBA nền trong suốt. animations.json định nghĩa 17 clip ở 20 fps, mỗi frame 50 ms. Mỗi phần tử frames là [chỉ số trang trong pages, x, y], bắt đầu từ 0, đơn vị pixel từ góc trái trên. width và height là kích thước từng ô. anchor là điểm đặt theo tỷ lệ rộng và cao. Có thể dùng riêng từng clip ở engine khác. Không cần Spine. File JS mẫu dùng Canvas 2D. Trình xem nạp toàn bộ atlas để đổi cảnh nhanh, khi đưa lên mobile nên nạp theo pha và giải phóng các trang không dùng.

## Ghép với game

Nạp player.js trước khi chạy mã sau qua HTTP. Biến ctx là context canvas game. Dùng cùng hệ tọa độ với gameplay.

```js
const draw = await XC.load('./XC/');
const boss = XC.controller(draw, event => console.log(event));
function frame(deltaMs) {
  boss.update(deltaMs);
  boss.render(ctx, {
    x: 267, y: 211, width: 250, line: 728,
    lamX: 269, lamY: 744, lamWidth: 123,
    portalX: 267, portalY: 300
  });
}
```

Ví dụ trên tính theo khung quay 520 × 916 gồm cả lề. width là chiều rộng cả ô boss có khoảng đệm, lamY là vị trí bàn chân. Canh lại theo viewport thật. Vẽ HUD sau lớp boss. Trong video demo, dòng PHÁ ẤN BOSS chiếm vùng dưới mắt boss. Khi chuỗi hiện lên nên dịch dòng này xuống hoặc nâng boss và cho phần trên đầu khuất sau HUD. Khi chuỗi hết, ẩn vòng ký tự trước khi phóng chim. Vẽ lại nền trước mỗi frame. Tắt sprite Lam mặc định trong finisher và victory vì hai cảnh đã có Lam V9. Khôi phục sprite Lam sau sự kiện kết thúc.

| Thời điểm | Lệnh | Phản hồi |
| --- | --- | --- |
| Đứng chờ | boss.play('idle') | Lặp 2,4 s |
| Trước đợt quái | boss.play('summon') | Sau 500 ms phát portal_ready. Sinh quái từ code game. Giữ cổng lặp 1,2 s không giới hạn |
| Đã sinh quái cuối đợt | boss.finishSummon() | Đóng 500 ms rồi về idle. Đợi quái được giải quyết hết mới mở chuỗi |
| Bị đánh riêng | boss.play('hurt') | 400 ms, giật lùi và lóe sáng |
| Bắt đầu cảnh báo pha 2 | boss.play('attack') | Sau 1500 ms phát root_impact. Phần hồi kéo dài thêm 1500 ms |
| Giải đủ hai ký tự trong cảnh báo | boss.interrupt() | Trả true nếu còn kịp, xóa rễ và phát phản ứng ngắt 500 ms |
| Xong chuỗi và còn pha | boss.play('finisher') | release ở 900 ms, bird_hit ở 1550 ms, phase_clear ở 1950 ms, finisher_end ở 2150 ms |
| Xong chuỗi cuối | boss.play('victory') | Cùng mốc bắn và trúng. burn ở 1950 ms. victory_end ở 2750 ms, ẩn boss |
| Chỉ thiêu rụi | boss.play('death') | 800 ms, ẩn boss |

Chỉ gọi play một lần khi chuyển trạng thái. Chỉ trừ linh lực tại root_impact nếu gameplay chưa tự xử lý. Nếu bộ đếm của game đã chạy hết khi gọi attack, hãy bắt đầu clip từ lúc còn 1,5 s để không cộng thêm thời gian. Xử lý nét vẽ trước update ở frame hết hạn. Nếu hoàn tất chuỗi thì ưu tiên finisher hoặc victory. Các sự kiện chỉ thông báo, game tự quản lý lượt, số quái, sát thương và chuyển pha. Khi dùng draw trực tiếp, thời gian tính theo ms từ lúc bắt đầu action, ví dụ draw(ctx, 'summon', elapsed, {hold: 3600}). Dùng hold: Infinity khi chưa biết thời gian. Khi vẽ từng lớp riêng, dùng XC.paint và XC.pose trong player.js. Đòn chim dùng tay Lam V9 ở điểm [93,114] trong ô 320 × 320, neo chân [160,281]. Tọa độ điểm chạm của rễ là [160,526] trong ô 320 × 640.
