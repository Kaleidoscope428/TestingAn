HỘ MẠCH • Lạc Ông • Chân dung và hộp thoại V2

Mở index.html rồi chạm vào sân hoặc nhấn Enter để xem ba câu thoại mẫu.
Lac-Ong.png là chân dung nền trong suốt 1254 × 1254. Hiển thị 320 × 320 px, bằng một phần ba chiều rộng khung 960 px, căn giữa trên bảng tên.
ui/dialogue.png là khung trống 960 × 368. ui/name.png là bảng tên 340 × 100. ui/next.png là dấu chuyển câu 60 × 40. Cả ba đều có bản SVG chỉnh sửa được. Dùng PNG nếu phần mềm không hỗ trợ bộ lọc vân giấy SVG.
dialogue.js vẽ trên sân 1080 × 1920. Truyền tên và lời thoại qua dialogue(ctx,assets,speaker,text). Đổi nội dung mẫu trong mảng lines ở index.html. Nên chia lời thoại thành từng lượt 2–4 dòng trên điện thoại. Chữ được vẽ riêng bằng font có sẵn trên máy, cách xuống dòng có thể khác nhau.
Khi cần tăng chiều cao, giữ dải 100 px ở đầu và cuối cùng dải 80 px chính giữa để giữ nguyên góc và hai điểm sáng. Chỉ kéo hai dải giấy còn lại. Khi tăng chiều rộng, giữ 100 px ở mỗi bên.
