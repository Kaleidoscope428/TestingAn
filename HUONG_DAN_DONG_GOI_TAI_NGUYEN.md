# Tài Liệu Hướng Dẫn Tài Nguyên & Đóng Gói — Hộ Mạch

Tài liệu này tổng hợp cấu trúc tài nguyên hiện có trong dự án **Hộ Mạch** (`vn.homacht.game`), phân tách rõ phần nào được đưa vào bản build đóng gói (**PWA / Android APK / AAB**), phần nào chỉ dùng lưu trữ thiết kế, cùng checklist tối ưu dung lượng và quy trình đóng gói chuẩn.

---

## 1. Tổng Quan Phân Bố Dung Lượng Hiện Tại

| Thư mục | Dung lượng | Đóng gói vào `dist/` & APK? | Vai trò |
| :--- | :---: | :---: | :--- |
| `public/assets/final/` | ~89 MB | **Có** | Toàn bộ tài nguyên chạy game chính thức (ảnh, spritesheet, audio, font, icon, video). |
| `public/assets/aistudio/` | ~9.0 MB | **Có (cần lọc)** | Ảnh mockup UI & file GDD/Tutorial tham chiếu lúc thiết kế; **không được code game tham chiếu lúc chạy**. |
| `public/pwa-*.png`, `icon.svg`, `apple-touch-icon.png` | < 1 MB | **Có** | Icon cài đặt PWA và favicon trên trình duyệt / iOS / Android Web. |
| `src/assets/images/` | ~4.4 MB | **Có** | 5 ảnh `.jpg` dự phòng (fallback) cho màn hình chính, bản đồ, chiến đấu, cửa hàng, boss. |
| `final-asset/` | ~193 MB | **Không** | Kho tài nguyên gốc (raw design, file `.docx`, bản thiết kế thô). Không đi vào `dist/` hay APK. |
| `dist/` | ~106 MB | Output Web/PWA | Kết quả sau `npm run build` (bao gồm `sw.js` precache). |
| `android/app/src/main/assets/public/` | ~107 MB | Output Android | Bản sao của `dist/` sau khi chạy `npx cap sync android`. |

---

## 2. Chi Tiết Cây Tài Nguyên Chạy Game (`Runtime Assets`)

### 2.1. Tài nguyên cốt lõi trong `public/assets/final/`

> **Lưu ý kỹ thuật:** Mọi đường dẫn trong code đều đi qua `resolvePublicUrl(...)` (trong `src/services/assetStore.ts`) để tương thích cả web root `/` lẫn WebView nội bộ của Capacitor Android.

1. **Âm thanh (`public/assets/final/audio/` — ~5.7 MB)**
   - **Nhạc nền (`music/`, 6 file MP3):**
     - `hm_music_main_theme.mp3` (Màn hình chính / Cửa hàng / Kho đồ)
     - `hm_music_map_dong_son.mp3` (Bản đồ Hành Trình / Trang bị)
     - `hm_music_battle_dong_son.mp3` (Chiến đấu màn thường)
     - `hm_music_boss_phase1.mp3`, `hm_music_boss_phase2.mp3` (Đấu Boss Giai đoạn 1 & 2)
     - `hm_music_noi_mach.mp3` (Mini-game Nối Mạch)
   - **Hiệu ứng âm thanh (`sfx/`, 43 file MP3 chia 6 nhóm):**
     - `ve-an/` (vẽ ấn, đúng x1–x5, sai, trượt, đốt ấn)
     - `yeu-quai/` (quái chết, multikill, trống bị đánh)
     - `phap-khi/` (đầy Tụ Khí, âm riêng của 4 pháp khí)
     - `boss/` (triệu hồi, chim Lạc Vũ, rễ cây, cảnh báo, phá đòn, chuyển phase, kết liễu)
     - `giao-dien/` (click, mở/đóng panel, thoại, mua, trang bị, 1–3 sao, thắng/thua)
     - `noi-mach/` (xoay ô, nối mạch, hoàn thành phục hồi)
   - *Quản lý tại:* `src/services/audioManager.ts` và `src/data/assets.json`.

2. **Nhân vật chính Lam (`public/assets/final/lam/` — ~12 MB)**
   - Spritesheet hoạt ảnh: `enter.png`, `idle.png`, `raise.png`, `charge.png`, `cast.png`, `recover.png`, `defeat.png`, `defeat_charge.png`.
   - Ảnh đại diện & trang phục: `avatar-male.png` (1.7 MB), `avatar-female.png` (1.9 MB).
   - *Quản lý tại:* `src/services/lamAnimator.ts` và `src/components/GameIcon.tsx`.

3. **Boss Xương Cuồng (`public/assets/final/boss/` — ~36 MB)**
   - Gồm `atlas/` (23 ảnh PNG từng động tác: `idle`, `hurt`, `interrupt`, `death`, `lac_bird`, `lam_great_cast`, `lam_idle`, `portal_*`, `root_*`, `roots-*`, `summon_*`, `sun_impact`) và file mô tả/atlas đi kèm.
   - *Quản lý tại:* `src/services/bossAnimator.ts`.

4. **Yêu Quái (`public/assets/final/enemies/` — ~5.7 MB)**
   - `ma_da/` (`move.png`, `death.png`) — `EN01`
   - `ma_troi/` (`move.png`, `death.png`) — `EN02`
   - `moc_tinh/` (`move.png`, `death.png`) — `EN03`
   - *Quản lý tại:* `src/services/enemyAnimator.ts`.

5. **Video nền & Kết trận (`public/assets/final/` — ~18.7 MB)**
   - `home-bg.mp4` (1.3 MB): Video nền động cho Màn hình chính và Màn hình kết thúc Demo.
   - `end-game/victory.mp4` (9.2 MB) & `end-game/defeat.mp4` (8.2 MB): Video kết quả Thắng / Thua.

6. **Bối cảnh, Sương mù, Logo (`public/assets/final/`)**
   - `combat-bg.png` (1.9 MB), `map-bg.png` (2.5 MB), `logo.png` (1.8 MB)
   - `fog-up.png` (424 KB), `fog-down.png` (268 KB)

7. **Giao diện, Icon, Ấn Chú & Hiệu ứng (`public/assets/final/`)**
   - `ui/`: Chân dung & khung thoại Lạc Ông (`lac-ong.png`, `dialogue.png`, `name.png`, `next.png`).
   - `icons/`: 12 SVG menu chính (`hm-home-*.svg`) và 62 SVG hai màu trong `icons/duo/` (`hm-*-duo.svg`).
   - `symbols/`: 12 file SVG tương ứng 12 Ấn chú (`SYM_01` đến `SYM_12`).
   - Root `public/assets/final/*.svg`: 4 Pháp khí (`hm-ho-menh-phu.svg`, `hm-tran-yeu-linh.svg`, `hm-diet-yeu-an.svg`, `hm-hoi-mach-ngoc.svg`) và tiền tệ (`hm-linh-dong.svg`).
   - `fx/textbox/`: Bộ tài nguyên khung tên & hiệu ứng đốt rune trên canvas (`src/services/runeEffectKit.ts`).
   - `font/Phudu-VariableFont_wght.ttf` (126 KB): Font hiển thị tiêu đề Phudu (`src/index.css`).

### 2.2. Ảnh dự phòng trong `src/assets/images/` (~4.4 MB)

Gồm 5 file `.jpg`:
- `homach_menu_backdrop_1797347708111.jpg`
- `homach_world_map_1797347709912.jpg`
- `homach_battle_bg_1797347710567.jpg`
- `homach_boss_card_1797347710881.jpg`
- `homach_shop_keeper_1797347710627.jpg`

Được import trực tiếp trong React (`App.tsx`, `EquipmentScreen.tsx`, `DemoEndScreen.tsx`) và được Vite plugin `copy-unbundled-src-assets` sao chép thêm vào `dist/src/assets/images/`.

### 2.3. Tài nguyên Native Android (`android/app/src/main/res/`)

- **App Icon:** `@drawable/app_logo` (`res/drawable/app_logo.png`) và bộ `mipmap-*` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`).
- **Splash Screen:** `res/drawable/splash.png` cùng các mật độ `drawable-port-*` và `drawable-land-*`.
- **Cấu hình màn hình:** `AndroidManifest.xml` khóa `android:screenOrientation="portrait"` và bật `android:hardwareAccelerated="true"`.

---

## 3. Lưu Ý Quan Trọng Trước Khi Đóng Gói Phát Hành (`Release`)

1. **Loại bỏ thư mục `public/assets/aistudio/` (~9 MB thừa):**
   - Toàn bộ file mockup PNG (`C_a_h_ng*.png`, `Popup_t_m_d_ng*.png`, ...) và tài liệu `.md`/`.txt` trong `public/assets/aistudio/` hiện tự động bị copy vào `dist/` và APK dù game không dùng lúc chạy.
   - **Khuyến nghị:** Di chuyển thư mục `public/assets/aistudio/` sang thư mục ngoài `public/` (ví dụ `docs/mockups/`) trước khi build bản phát hành để giảm ngay ~9 MB dung lượng gói và tránh Workbox cache thừa.

2. **Giới hạn Cache Offline của PWA (`vite.config.ts`):**
   - Hiện `workbox.maximumFileSizeToCacheInBytes` đang đặt là `6 * 1024 * 1024` (**6 MB**).
   - Hai video `victory.mp4` (9.2 MB) và `defeat.mp4` (8.2 MB) vượt ngưỡng 6 MB nên Service Worker của bản **Web PWA** sẽ không precache 2 video này (vẫn phát bình thường trên **Android APK** vì đọc file cục bộ trong `assets/public/`).
   - Nếu cần bản Web PWA chạy offline 100% cả video, hãy nén 2 file `.mp4` xuống dưới 6 MB (hoặc tăng `maximumFileSizeToCacheInBytes` lên `12 * 1024 * 1024`).

3. **Tối ưu dung lượng ảnh nặng nếu xuất bản Google Play (AAB / APK):**
   - Bộ `public/assets/final/boss/` (36 MB), `end-game/` (17.4 MB) và `lam/` (12 MB) chiếm ~65% tổng dung lượng gói.
   - Nếu muốn giảm dung lượng tải về cho người dùng: giữ nguyên kích thước khung hình spritesheet (không đổi tỉ lệ grid frame để tránh lệch tọa độ cắt frame trong `bossAnimator.ts` và `lamAnimator.ts`), chỉ nén PNG không mất nét (lossless / tinypng / pngquant) hoặc re-encode MP4 bitrate vừa phải (~1.5–2 Mbps).

4. **Kiểm tra cấu hình định danh & phiên bản Android:**
   - `capacitor.config.json`: `appId: "vn.homacht.game"`, `appName: "Hộ Mạch"`, `webDir: "dist"`.
   - `android/app/build.gradle`: Cập nhật `versionCode` và `versionName` mỗi lần phát hành bản mới; cấu hình `signingConfigs` (keystore) cho `buildTypes.release` nếu xuất AAB/APK phát hành chính thức.

---

## 4. Quy Trình Lệnh Đóng Gói Chuẩn

### Bước 1: Kiểm tra mã nguồn & build bản Web (`dist/`)
```bash
npm run lint
npm run build
```

### Bước 2: Đồng bộ tài nguyên sang dự án Android (`android/`)
```bash
npx cap sync android
# Hoặc chạy gộp Bước 1 + 2:
npm run cap:sync
```

### Bước 3: Xuất gói cài đặt Android
- **Build APK Debug để cài test trực tiếp lên máy:**
  ```bash
  # Trên Windows:
  npm run apk:debug
  # Hoặc trên macOS / Linux:
  cd android && ./gradlew assembleDebug
  ```
  File APK đầu ra nằm tại: `android/app/build/outputs/apk/debug/app-debug.apk`.

- **Build APK / AAB Release (đưa lên CH Play hoặc phân phối chính thức):**
  Mở thư mục `android/` trong **Android Studio** -> chọn **Build > Generate Signed Bundle / APK**, chọn keystore phát hành, hoặc chạy:
  ```bash
  cd android && ./gradlew bundleRelease
  ```
  File AAB đầu ra nằm tại: `android/app/build/outputs/bundle/release/app-release.aab`.

---

## 5. Checklist Kiểm Tra Nhanh Sau Khi Đóng Gói

- [ ] Font **Phudu** hiển thị đúng trên tiêu đề các màn hình khi tắt mạng (offline).
- [ ] Video nền màn hình chính (`home-bg.mp4`) và video Thắng/Thua (`victory.mp4`, `defeat.mp4`) phát mượt, không màn đen.
- [ ] Đủ 6 bản nhạc nền BGM và hiệu ứng vẽ ấn, đánh trống, Boss hoạt động bình thường; thanh chỉnh âm lượng trong **Cài Đặt** lưu lại sau khi tắt/mở lại app.
- [ ] Không còn file rác thiết kế (`public/assets/aistudio/` hoặc `final-asset/`) lọt vào bản build phát hành cuối cùng.
