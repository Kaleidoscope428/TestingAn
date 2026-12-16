HỘ MẠCH / LAM V10 / KHUỴU GỐI
Mở index.html sau khi giải nén. Chọn Đánh bại Lam trực tiếp hoặc bấm Tụ lực trước. Đứng lại để thử lại.
Bộ này có đủ sprite sheet của V9 cùng hai clip thất bại. PNG lẻ chỉ dành cho hai clip mới. Để nâng cấp V9, sao chép sheets/defeat.png, sheets/defeat_charge.png và cập nhật lam.json, player.js. Nếu đã tùy chỉnh code, ghép các mục clips.defeat và clips.defeat_charge vào JSON cũ rồi thêm xử lý giữ khung cuối.
defeat bắt đầu từ đứng nghỉ, defeat_charge từ tay đang giơ. Cả hai dài 1,4 giây, 42 khung, 30 fps, RGBA 256 × 256 px, 7 cột × 6 hàng. Neo (128,247) tính từ góc trái trên. Ở khung 18 (0,60 giây) phát kneel. Hết clip phát defeat_end và giữ nguyên khung 41. Sự kiện chỉ phát một lần. Không có âm thanh hay VFX đi kèm.
JavaScript Canvas
const data = await fetch('/lam/lam.json').then(r => r.json())
const lam = await createLam(data, event => console.log(event.name), '/lam/')
Gọi lam.defeat() khi thua. Vẫn gọi lam.update(deltaMs) và lam.render(ctx,x,y,scale) trong khi chờ defeat_end. Có thể hiển thị màn hình kết quả khi nhận defeat_end. lam.reset() khi chơi lại. beginDraw() và finishDraw(valid) như V9.
Nếu tự tích hợp, chọn nhánh theo tư thế tay gần nhất. Với động tác giữa chừng, chuyển sang tư thế bắt đầu gần nhất có thể có bước nhảy nhỏ. Đặt i = min(41, floor(elapsedMs * 30 / 1000)), vẽ ô tại ((i % 7) * 256, floor(i / 7) * 256). Giữ nguyên vị trí neo và tỷ lệ suốt clip.
