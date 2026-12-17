# Hướng dẫn thay Asset cho Hộ Mạch

Có **2 cách** thay đổi asset (hình ảnh, ký tự, âm thanh):

## Cách 1: Thay trực tiếp ngay trên điện thoại / trình duyệt (Khuyên dùng khi demo)
1. Mở game trên điện thoại hoặc máy tính.
2. Tại màn hình chính (hoặc menu Tạm dừng), chọn **Tùy chỉnh Asset**.
3. Chọn ảnh từ thư viện điện thoại (PNG/WebP có nền trong suốt càng đẹp), ghi lại nét vẽ ký tự mới, hoặc tải âm thanh `.mp3/.wav`.
4. Có thể bấm **Xuất gói Asset (.json)** để gửi sang thiết bị khác và **Nhập gói Asset** chỉ với một chạm.

## Cách 2: Thay file tĩnh trong mã nguồn
1. Chép các file ảnh (`.png`, `.webp`, `.svg`) hoặc âm thanh (`.mp3`, `.wav`, `.ogg`) vào thư mục `public/assets/game/`.
2. Mở file `src/data/assets.json` và điền đường dẫn tương đối, ví dụ:
   - `"enemy_EN01": "/assets/game/ma-da.png"`
   - `"trongDong": "/assets/game/trong-dong.png"`
   - `"bgNormal": "/assets/game/bg-dong-son.jpg"`
   - `"sfx_drumHit": "/assets/game/trong-hit.mp3"`
3. Để chuỗi rỗng `""` nếu muốn dùng đồ họa và âm thanh mặc định của bản dựng.
