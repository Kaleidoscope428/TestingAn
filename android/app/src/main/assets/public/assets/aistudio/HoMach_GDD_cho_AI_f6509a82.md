# HỘ MẠCH — Spec cho AI (đúc kết từ GDD v1.0, bản Prototype/Demo)

## 0. Cách dùng tài liệu này

- Đây là nguồn sự thật rút gọn của GDD. Mọi con số, ID, quy tắc đều lấy từ GDD gốc; không tự thêm cơ chế mới.
- Toàn bộ thông số cân bằng phải nằm trong data (JSON / ScriptableObject), KHÔNG hard-code trong logic.
- KHÔNG hard-code hình dạng ký tự. Dùng `symbolId` (`SYM_01`…). Tên A, B, C, D chỉ là mã tham chiếu.
- Mọi thời gian dùng đồng hồ gameplay (dừng khi Pause / Revive Prompt / Phase Transition), nhân `deltaTime`.
- Animation/VFX/Audio chỉ để hiển thị, không được trì hoãn logic tiêu diệt hay trừ linh lực.
- Nếu gặp điều chưa rõ, xem mục 21 (điểm mâu thuẫn / chưa xác định). Đừng đoán: hãy hỏi hoặc đánh dấu TODO.

---

## 1. Tổng quan

| Hạng mục | Giá trị |
|---|---|
| Tên | Hộ Mạch |
| Thể loại | Arcade, Action, Strategy; 2D; Singleplayer; 12+ |
| Nền tảng | Android, iOS; màn hình dọc 9:16; tham chiếu 1080×1920 |
| Điều khiển | Vẽ ký tự bằng cảm ứng/chuột (người chơi không điều khiển di chuyển) |
| Thời lượng | Màn thường 2–3 phút; Boss 3–5 phút |
| Bối cảnh | Kỳ ảo dân gian Việt Nam thời Hùng Vương |
| Nhân vật chính | Lam – Người Hộ Mạch |
| Tiền tệ duy nhất | Linh Đồng |
| Đối tượng bảo vệ | Trống Đồng (linh lực) và Long Mạch |

**Ý tưởng:** quái đi từ trên xuống về vòng linh trận. Mỗi quái mang ký tự. Người chơi vẽ đúng ký tự để xóa ký tự đó trên MỌI quái đang mang nó. Quái hết ký tự thì chết. Quái chạm vòng thì trừ linh lực Trống Đồng.

**Design pillars:** Recognition, Timing (chờ gom hay diệt ngay), Risk & Reward, Resource Management (linh lực/Fever/vật phẩm), Cultural Exploration, Restoration.

**NPC:** Lạc Ông (sư phụ, hướng dẫn), Lạc Vũ (linh điểu cảnh báo), Mộc Lan (cửa hàng pháp khí), Vân Nương (trang phục), Vô Minh (phản diện cuối). Địa điểm mở đầu: Làng Đông Sơn.

**Core loop:** Quái xuất hiện → quan sát ký tự → quyết định (diệt ngay / chờ gom) → vẽ ký tự → nhận điểm, Fever, Linh Đồng → lặp → hoàn thành màn.

**Meta loop:** Chọn địa điểm → trang bị vật phẩm → chiến đấu → nhận điểm + Linh Đồng → khôi phục (minigame Nối Mạch) hoặc bỏ qua → mở địa điểm tiếp → Boss cuối vùng → mở vùng mới.

## 2. Phạm vi Demo

| Có trong Demo | Không có trong Demo |
|---|---|
| Nhận diện ký tự; quái đơn/đa ký tự; tiêu diệt đồng thời; thanh Fever; vật phẩm hỗ trợ; Linh Đồng (cơ bản); Nối Mạch; đánh giá 3 sao; Boss (1 màn thử nghiệm riêng); checkpoint (cơ bản); cửa hàng (cơ bản) | Trang phục (cosmetic); Yêu quái chí (UI15 Collection); ký tự SYM_05, SYM_06 |

---

## 3. Quy tắc chiến đấu (bất biến)

| ID | Quy tắc |
|---|---|
| R01 | Quái thường không có HP |
| R02 | Mỗi quái có ít nhất một ký tự |
| R03 | Vẽ đúng tác động lên MỌI quái hợp lệ mang ký tự đó |
| R04 | Ký tự của quái thường không cần giải theo thứ tự |
| R05 | Quái chết khi hết ký tự |
| R06 | Quái chạm vòng linh trận: trừ linh lực rồi tan biến |
| R07 | Vẽ sai không trực tiếp làm mất linh lực |
| R08 | Boss không có HP, không tan biến khi bị tấn công |
| R09 | Chuỗi ký tự Boss phải giải ĐÚNG THỨ TỰ |
| R10 | Linh lực = 0 → thất bại, trừ khi hồi sinh hợp lệ |
| R11 | Vật phẩm hồi sinh không hoạt động ở màn Boss |
| R12 | Vật phẩm hỗ trợ chiến đấu kích hoạt bằng Fever |

---

## 4. Không gian chiến đấu và di chuyển

Dùng hệ tọa độ logic độc lập thiết bị (không dùng pixel vật lý để tính tốc độ).

| Thông số | Giá trị |
|---|---|
| Reference size | 1080 × 1920 |
| Spawn Y | 350 |
| Defense Line Y | 1310 |
| Travel distance | 960 units |
| Lane X | Lane1 = 216, Lane2 = 540, Lane3 = 864 (L=1, M=2, R=3) |
| Base speed v0 | 80 units/s |

Quái xuất hiện phía trên, đi thẳng xuống vòng linh trận. Làn chỉ để bố trí quái; người chơi không điều khiển theo làn.

```
v = v0 × Me × Ml × Ms
   Me = hệ số tốc độ riêng của quái
   Ml = hệ số độ khó màn (DS_01 = 1.0)
   Ms = hệ số làm chậm (mặc định 1.0; Trấn Yêu Linh = 0.5)
Y_new = Y_old + v × Δt
T (thời gian đến vòng) = 960 / v
```

---

## 5. Hệ thống ký tự (Symbol System)

### 5.1 Danh sách ký tự tạm thời

| Symbol ID | Tên tạm | Độ khó | Số nét mục tiêu | Demo |
|---|---|---|---|---|
| SYM_01 | A | Easy | 1 | Có |
| SYM_02 | B | Easy | 1 | Có |
| SYM_03 | C | Easy | 1 | Có |
| SYM_04 | D | Medium | 1–2 | Có |
| SYM_05 | E | Medium | 1–2 | Không |
| SYM_06 | F | Hard | 1–3 | Không |

### 5.2 Data schema ký tự

`symbolId` (String), `displayName` (String), `icon` (Asset Ref), `difficulty` (Enum Easy/Medium/Hard), `strokeCount` (Int), `gestureTemplates` (Array), `recognitionThreshold` (Float), `directionSensitive` (Bool), `strokeOrderSensitive` (Bool), `spawnWeight` (Float), `unlockLevel` (Int).

### 5.3 Thông số nhận diện (giá trị khởi tạo, cần hiệu chỉnh sau khi có bộ ký tự chính thức)

| Thông số | Giá trị |
|---|---|
| Điểm lấy mẫu mỗi nét | 64 |
| Thời gian vẽ tối đa | 3 s |
| Thời gian chờ nét tiếp theo | 0.3 s |
| Độ dài đường vẽ tối thiểu | 60 units |
| Ngưỡng nhận diện | 0.80 |
| Chênh lệch tối thiểu giữa 2 kết quả gần nhất | 0.08 |
| Cooldown giữa hai lần xử lý | 0.15 s |
| Cho phép đổi kích thước / dịch vị trí | Có / Có |
| Tự do xoay ký tự | Không |
| Cho phép sai thứ tự nét | Theo từng ký tự (`strokeOrderSensitive`) |

Phương pháp đề xuất: nhận diện gesture theo mẫu, họ thuật toán 1/N Recognizer hoặc tương đương hỗ trợ nhiều nét.

### 5.4 Luồng xử lý ký tự

Kết thúc nét vẽ → chuẩn hóa + nhận diện → hợp lệ?
- Không: phản hồi vẽ sai, không gây tác động.
- Có: tìm toàn bộ mục tiêu tương ứng → xóa ký tự → kiểm tra tiêu diệt quái → tính điểm và Fever.

### 5.5 Trường hợp ngoại lệ

| Trường hợp | Xử lý |
|---|---|
| Vẽ đúng nhưng không có quái tương ứng | Không cộng Fever, không cộng điểm |
| Quái xuất hiện trong lúc vẽ | Bị tác động nếu đã ở trạng thái Active khi phép được xử lý |
| Quái đang tan biến | Không phải mục tiêu |
| Quái nhiều ký tự | Chỉ xóa ký tự tương ứng |
| Ký tự trùng trên cùng một quái | Không sinh ở v1.0 (`allowDuplicateSymbols=false`) |
| Vẽ sai | Không mất linh lực, không cộng Fever |
| Boss yêu cầu ký tự khác | Không tiến chuỗi Boss, VẪN tác động quái thường |
| Vẽ khi Pause / đã thắng / đã thua | Không xử lý |

---

## 6. Linh lực Trống Đồng

| Field | Giá trị |
|---|---|
| maxSpirit / currentSpirit | 100 / 100 |
| passiveRegeneration | 0 (không tự hồi trong chiến đấu) |
| damageImmunity | false |
| reviveCount / maxRevivePerLevel | 0 / 1 |
| loseThreshold | 0 |

Hồi đầy khi bắt đầu màn mới.

**Khi quái thường chạm vòng:**
1. Kiểm tra quái còn Active.
2. Kiểm tra miễn thiệt hại.
3. Trừ linh lực nếu không được bảo vệ.
4. Chuyển quái sang tan biến.
5. Không cộng điểm / Fever / tiền.
6. Kiểm tra điều kiện thất bại.

`Spirit_new = max(0, Spirit_old − D)`. Nhiều quái chạm trong cùng một frame: cộng tổng thiệt hại, xử lý MỘT lần trước khi kiểm tra hồi sinh.

---

## 7. Quái vật

### 7.1 Enemy Master Data

| ID | Tên | Số ký tự | Hệ số tốc độ | Units/s | Thiệt hại | Điểm | Linh Đồng |
|---|---|---|---|---|---|---|---|
| EN01 | Ma Da | 1 | 1.0 | 80 | 10 | 100 | 3 |
| EN02 | Ma Trơi | 1 | 1.6 | 128 | 8 | 120 | 4 |
| EN03 | Mộc Tinh | 2–4 (demo cố định 2) | 0.65 | 52 | 20 | 200 | 6 |
| EN04 | Hồ Tinh | 1–2 | 1.0 | 80 | 12 | 180 | 5 |
| EN05 | Hổ Tinh | 2–3 | 0.75 | 60 | 18 | 250 | 8 |
| EN06 | Chằn Tinh | 3–5 | 0.85 | 68 | 25 | 350 | 12 |
| EN07 | Ma Trành | 1 | 1.2 | 96 | 5 | 60 | 0 |

(Ma Trơi đã chỉnh từ 1.8x/10 dmg xuống 1.6x/8 dmg; dùng giá trị hiện tại.)

### 7.2 Hành vi đặc biệt

| Quái | Hành vi |
|---|---|
| Ma Da | Không kỹ năng |
| Ma Trơi | Nhanh (1.6x) |
| Mộc Tinh | Nhiều ký tự (demo cố định 2) |
| Hồ Tinh | Đổi MỘT ký tự chưa giải sau mỗi 6s, báo trước 1s, tối đa 2 lần. Không khôi phục ký tự đã xóa |
| Hổ Tinh | Triệu hồi Ma Trành mỗi 6s, tối đa 2 lần, mỗi lần 1 quái; chỉ triệu hồi khi còn Active. Ma Trành sinh tại vị trí Hổ Tinh, báo hiệu 0.5s trước khi di chuyển |
| Chằn Tinh | Còn 1 ký tự thì tốc độ ×1.3 |
| Ma Trành | Quái phụ, không triệu hồi thêm, 0 Linh Đồng |

### 7.3 Chỉ số áp lực tham khảo

`P = N × D / T` (N = số ký tự, D = linh lực mất, T = thời gian đến vòng). Chỉ để tham khảo khi phân bổ quái, không phải thước đo độ khó duy nhất. Nguyên tắc: không để một loại quái đồng thời quá nhanh + quá nhiều ký tự + quá đau (trừ thử thách cuối game).

| Quái | N tham chiếu | T | D | P |
|---|---|---|---|---|
| Ma Da | 1 | 12 s | 10 | 0.83 |
| Ma Trơi | 1 | 7.5 s | 8 | 1.07 |
| Mộc Tinh | 2 | 18.46 s | 20 | 2.17 |
| Hồ Tinh | 2 | 12 s | 12 | 2.00 |
| Hổ Tinh | 2 | 16 s | 18 | 2.25 |
| Chằn Tinh | 4 | 14.12 s | 25 | 7.08 |
| Ma Trành | 1 | 10 s | 5 | 0.50 |

### 7.4 Data schema quái (ví dụ EN03)

```json
{
  "enemyId": "EN03", "displayName": "Moc Tinh",
  "symbolCountMin": 2, "symbolCountMax": 4, "allowDuplicateSymbols": false,
  "speedMultiplier": 0.65, "spiritDamage": 20,
  "scoreReward": 200, "coinReward": 6,
  "spawnDuration": 0.4, "deathDuration": 0.5,
  "despawnOnContact": true, "isBoss": false, "behaviorType": "MULTI_SYMBOL"
}
```

Runtime thêm: `instanceId`, `currentSymbols`, `currentPosition`, `currentState`, `spawnTime`, `statusEffects`, `hasResolvedContact`.

### 7.5 Enemy State Machine

`Spawn` →(0.4s)→ `Active/Move` → (hết ký tự) `Killed` → (nhận thưởng) `Despawn`; hoặc → (chạm vòng) `Contact` → (trừ linh lực) `Despawn`.

---

## 8. Multi Kill

Chỉ tính quái THỰC SỰ CHẾT trong cùng một lần xử lý ký tự. Xóa ký tự nhưng chưa giết thì không tính. Fever KHÔNG cộng theo số quái chết (tránh vòng lặp gom quái → đầy Fever → diệt cả màn).

| Số quái chết / lần vẽ | Danh hiệu | Hệ số điểm | Linh Đồng thưởng |
|---|---|---|---|
| 1 | Single | 1.0x | 0 |
| 2 | Double | 1.2x | 1 |
| 3 | Triple | 1.5x | 3 |
| 4 | Quad | 1.8x | 5 |
| ≥5 | Multi Kill | 2.0x | 8 |

`Score = Σ Score(i) × M_n` (n = số quái chết).

---

## 9. Fever

Tài nguyên chiến đấu thứ hai (linh lực = phòng thủ; Fever = năng lượng pháp thuật tích lũy).

| Field | Giá trị |
|---|---|
| maxFever / initialFever | 100 / 0 |
| feverPerValidCast | 10 |
| feverGainCooldown | 0.8 s |
| feverDecay | 0 |
| feverCost | 100 |
| resetOnNewLevel / resetOnRevive | true / true |
| gainFromItemKill / gainFromWrongGesture / gainFromEmptyCast | false / false / false |

`F_new = min(100, F_old + 10 × V × C)`
- V = 1 nếu vẽ đúng VÀ thực sự xóa ít nhất một ký tự trên quái hoặc tiến chuỗi Boss; ngược lại 0.
- C = 1 nếu đã hết cooldown tích Fever (0.8 s sau lần cộng thành công) và không trong thời gian khóa tích Fever của vật phẩm.
- Một lần vẽ tác động nhiều quái vẫn chỉ +10 Fever.
- Trong cooldown vẫn vẽ và diệt quái bình thường, chỉ không cộng Fever.

Ví dụ: 0.0s đúng A → 10; 0.4s đúng B → 10 (cooldown); 0.9s đúng C → 20; 1.8s sai → 20; 2.0s đúng nhưng không mục tiêu → 20; 2.5s đúng D diệt 4 quái → 30.

**Kích hoạt vật phẩm:** Fever = 100 thì nút sáng; người chơi chủ động nhấn (không tự dùng). Điều kiện: Fever đủ, vật phẩm đã trang bị, hết cooldown, còn lượt dùng, game đang PLAYING. Fever về 0 ngay sau khi kích hoạt thành công.

---

## 10. Vật phẩm hỗ trợ

Tối đa 1 vật phẩm Combat Support trước mỗi màn. Vật phẩm hồi sinh dùng ô riêng. Loại: Combat Support (Fever), Revival (linh lực = 0), Cosmetic.

| | IT01 Hộ Mệnh Phù | IT02 Trấn Yêu Linh | IT03 Diệt Yêu Ấn | IT04 Hồi Mạch Ngọc |
|---|---|---|---|---|
| Loại | Phòng thủ | Kiểm soát | Tấn công | Hồi sinh |
| Giá (Linh Đồng) | Miễn phí | 1,000 | 2,500 | 300 |
| Sở hữu | Vĩnh viễn | Vĩnh viễn | Vĩnh viễn | Tiêu hao |
| Fever cost | 100 | 100 | 100 | 0 |
| Hiệu lực | 5s | 5s | Tức thời | Tức thời |
| Cooldown | 20s | 25s | 40s | Không |
| Khóa tích Fever | 5s | 5s | 8s | 5s |
| Số lần / màn | 3 | 3 | 2 | 1 |
| Dùng ở Boss | Có | Có | Có | Không |

- **IT01** `DAMAGE_IMMUNITY`: 5s, giảm 100% thiệt hại trực tiếp lên Trống Đồng (cả quái thường và đòn Boss). Quái chạm vẫn tan biến, không thưởng. Không hồi linh lực đã mất.
- **IT02** `GLOBAL_SLOW`: 5s, ×0.5 tốc độ quái thường đang có và quái mới. KHÔNG áp dụng cho Boss và không làm chậm bộ đếm tấn công Boss. Không cộng dồn.
- **IT03** `INSTANT_CLEAR`: diệt toàn bộ quái thường Active (bất kể còn bao nhiêu ký tự). Chỉ nhận 50% điểm cơ bản; 0 Linh Đồng; 0 Fever; không Multi Kill; không ảnh hưởng Boss/chuỗi Boss.
- **IT04** `REVIVE` (trigger SPIRIT_ZERO, chỉ màn thường): khi linh lực = 0 mà có vật phẩm → game tạm dừng, hiện lựa chọn hồi sinh. Đồng ý: tiêu hao 1 vật phẩm, hồi 40% linh lực tối đa, xóa quái hiện diện (không thưởng), reset Fever, tiếp tục lịch spawn sau 3s bảo hộ. Từ chối/không có: sang màn thất bại. Tối đa 1 lần/màn.

Cooldown bắt đầu ngay khi kích hoạt. Mọi bộ đếm dừng khi Pause.

Data schema vật phẩm (ví dụ IT02):
```json
{ "itemId": "IT02", "displayName": "Tran Yeu Linh", "itemType": "COMBAT_SUPPORT",
  "effectType": "GLOBAL_SLOW", "purchasePrice": 1000, "feverCost": 100,
  "cooldown": 25.0, "duration": 5.0, "feverLockDuration": 5.0,
  "maxUsesPerLevel": 3, "speedMultiplier": 0.5, "allowedInBoss": true, "isConsumable": false }
```

---

## 11. Level DS_01 — Làng Đông Sơn

| Thuộc tính | Giá trị |
|---|---|
| Level ID / Name / Type | DS_01 / Làng Đông Sơn / Normal |
| Max Spirit / Initial Fever | 100 / 0 |
| Symbol pool | A, B, C, D (SYM_01–SYM_04) |
| Enemy pool | Ma Da, Ma Trơi, Mộc Tinh |
| Tutorial enemies | 4 |
| Wave count | 3 (+ tutorial) |
| Tổng quái / tổng ký tự | 42 / 49 |
| Phân bổ | 26 Ma Da, 9 Ma Trơi, 7 Mộc Tinh |
| Speed modifier | 1.0 |
| Max Active Enemies | 10 |
| Thời lượng dự kiến | 145–160 s |
| Victory reward | 100 Linh Đồng |
| Support item mặc định | Hộ Mệnh Phù |
| Restoration | Nối Mạch 3×3 (PUZ_DS_01) |

### 11.1 Spawn schedule chính thức

Thời gian theo đồng hồ gameplay (không tính Pause hoặc lúc game dừng để hiện hướng dẫn). Lane: L=1, M=2, R=3. Ký tự: A=SYM_01, B=SYM_02, C=SYM_03, D=SYM_04.

```csv
t,enemy,symbols,lane,phase
1,Ma Da,A,M,Tutorial
5,Ma Da,B,L,Tutorial
11,Ma Da,A,L,Tutorial
12,Ma Da,A,R,Tutorial
20,Ma Da,A,L,Wave1
22,Ma Da,A,M,Wave1
24,Ma Da,B,R,Wave1
27,Ma Da,A,R,Wave1
29,Ma Da,B,L,Wave1
32,Ma Da,B,M,Wave1
35,Ma Da,A,L,Wave1
37,Ma Da,A,R,Wave1
40,Ma Da,B,M,Wave1
42,Ma Da,B,R,Wave1
50,Ma Da,C,M,Wave2
53,Ma Troi,A,R,Wave2
55,Ma Da,A,L,Wave2
57,Ma Da,B,M,Wave2
59,Ma Troi,B,R,Wave2
62,Ma Da,C,L,Wave2
64,Ma Troi,C,M,Wave2
67,Ma Da,A,R,Wave2
70,Ma Troi,A,L,Wave2
73,Ma Da,B,M,Wave2
75,Ma Da,C,R,Wave2
78,Ma Troi,C,L,Wave2
85,Moc Tinh,"A,C",M,Wave3
89,Ma Da,A,L,Wave3
92,Moc Tinh,"B,D",R,Wave3
95,Ma Troi,B,M,Wave3
98,Ma Da,D,L,Wave3
101,Moc Tinh,"A,D",R,Wave3
104,Ma Troi,C,L,Wave3
107,Ma Da,C,M,Wave3
110,Moc Tinh,"B,C",L,Wave3
113,Moc Tinh,"A,B",R,Wave3
116,Ma Troi,A,M,Wave3
119,Ma Da,B,R,Wave3
122,Moc Tinh,"C,D",M,Wave3
125,Ma Da,D,L,Wave3
128,Moc Tinh,"A,D",R,Wave3
131,Ma Troi,D,M,Wave3
```

Ý đồ: Tutorial giây 11–12 hướng dẫn chờ 2 quái cùng ký tự để diệt đồng thời. Wave 1 tạo cơ hội gom 2–3 quái cùng ký tự. Wave 2 buộc cân nhắc ưu tiên quái nhanh thay vì luôn chờ gom. Wave 3 giới thiệu Mộc Tinh (quái cuối spawn giây 128, tự giải quyết ≈ giây 147 nếu bỏ qua và không làm chậm).

### 11.2 Quy tắc Wave

- Mốc spawn là lịch TUYỆT ĐỐI của màn, không phụ thuộc người chơi đã dọn wave trước hay chưa.
- Nếu Active = 10: giữ các spawn event chưa thực hiện trong hàng đợi; khi có chỗ, spawn tiếp theo thứ tự, cách nhau tối thiểu 0.25s.
- **Thắng:** đã spawn đủ 42 quái, không còn quái Active hoặc đang chờ spawn, và linh lực > 0.

### 11.3 Đánh giá ba sao

| Sao | Điều kiện |
|---|---|
| 1 | Chiến thắng |
| 2 | Thắng + còn ≥ 70% linh lực tối đa |
| 3 | Đạt sao 2 + thử thách riêng: DS_01 = thực hiện ít nhất 2 lần Multi Kill, mỗi lần diệt ≥ 3 quái bằng một ký tự; không tính diệt bằng vật phẩm |

### 11.4 Data schema level (mẫu, nhập đủ 42 event từ bảng 11.1)

```json
{ "levelId": "DS_01", "levelType": "NORMAL", "maxSpirit": 100, "initialFever": 0,
  "speedMultiplier": 1.0, "maxActiveEnemies": 10,
  "allowedSymbols": ["SYM_01","SYM_02","SYM_03","SYM_04"],
  "victoryCoinReward": 100, "allowRevive": true, "restorationPuzzleId": "PUZ_DS_01",
  "spawnEvents": [
    { "time": 1.0, "enemyId": "EN01", "lane": 2, "symbols": ["SYM_01"] },
    { "time": 5.0, "enemyId": "EN01", "lane": 1, "symbols": ["SYM_02"] } ] }
```

---

## 12. Boss — Xương Cuồng (BOSS_01)

Chủ đề rừng hoang, nỗi sợ thiên nhiên; tấn công bằng rễ cây, tà khí, triệu hồi yêu quái. Không có thanh máu: Boss có phase và chuỗi ký tự bắt buộc. Người chơi vừa xử lý quái triệu hồi vừa hoàn thành chuỗi ký tự trước khi linh lực về 0.

| Thuộc tính | Giá trị |
|---|---|
| Boss ID / Phase count | BOSS_01 / 2 |
| Health system | Không |
| Phase 1 sequence | A, B, C, A, D, B (6) |
| Phase 2 sequence | C, D, A, C, B, D, A, B (8) |
| Phase transition | 3 s |
| Base max spirit | 100 |
| Revive allowed | false |
| Boss reward | 300 Linh Đồng (lần đầu) |

### 12.1 Thông số tấn công

| | Phase 1 | Phase 2 |
|---|---|---|
| Quái mở đầu | 6 | 8 |
| Chuỗi ký tự | 6 | 8 |
| Thiệt hại mỗi đòn | 12 | 18 |
| Attack interval | 12 s | 10 s |
| Chờ / Telegraph / Recovery | 8 / 2 / 2 s | 7 / 1.5 / 1.5 s |
| Summon interval | 20 s | 16 s |
| Quái mỗi lần triệu hồi | 2 (1 Ma Da + 1 Ma Trơi) | 3 (1 Ma Da + 1 Ma Trơi + 1 Mộc Tinh) |
| Giới hạn quái Active | 6 | 8 |
| Số ký tự giải để ngắt đòn | 2 | 2 |

### 12.2 Chu trình phase

Bắt đầu phase → triệu hồi đợt quái mở đầu → người chơi xử lý hết đợt → mở khóa chuỗi Boss → Boss tấn công + triệu hồi định kỳ → hoàn thành chuỗi → chuyển phase hoặc thắng.

- Chuỗi Boss chỉ mở khi TOÀN BỘ quái mở đầu đã được giải quyết (kể cả quái chạm vòng và tan biến).
- Bộ đếm tấn công và triệu hồi định kỳ bắt đầu khi chuỗi Boss được mở khóa. Trong đợt mở đầu Boss chưa gây thiệt hại trực tiếp.
- Triệu hồi định kỳ: nếu đạt giới hạn Active thì BỎ QUA đợt đó (không xếp hàng đợi).
- Quái triệu hồi định kỳ không sinh Linh Đồng.

### 12.3 Đợt triệu hồi mở đầu (thời điểm tương đối so với đầu phase)

| Phase | t | Quái | Ký tự |
|---|---|---|---|
| 1 | 0s | Ma Da | A |
| 1 | 2s | Ma Da | A |
| 1 | 4s | Ma Trơi | B |
| 1 | 6s | Mộc Tinh | A, C |
| 1 | 8s | Ma Da | C |
| 1 | 10s | Ma Trơi | D |
| 2 | 0s | Mộc Tinh | A, B |
| 2 | 2s | Ma Trơi | C |
| 2 | 4s | Ma Da | C |
| 2 | 6s | Mộc Tinh | B, D |
| 2 | 8s | Ma Trơi | A |
| 2 | 10s | Ma Da | D |
| 2 | 12s | Mộc Tinh | A, C |
| 2 | 14s | Ma Trơi | B |

### 12.4 Đòn tấn công và ngắt đòn

Mỗi chu kỳ: chờ → cảnh báo (telegraph) → gây thiệt hại → hồi phục. Thiệt hại xảy ra tại thời điểm KẾT THÚC cảnh báo nếu chưa bị ngắt.

- Ngắt đòn: trong thời gian cảnh báo, giải đúng 2 ký tự liên tiếp trong chuỗi Boss thì đòn bị hủy.
- Ký tự đã giải vẫn tính vào tiến trình Boss (không có chuỗi riêng).
- Giải ký tự cuối của phase trong thời gian cảnh báo: phase kết thúc ngay, đòn bị hủy.

### 12.5 Kết thúc phase và chiến thắng

- Khi phase kết thúc: xóa quái còn tồn tại, không thưởng; reset đồng hồ triệu hồi + tấn công; Phase Transition 3s (đồng hồ dừng).
- Sau phase cuối chuyển sang Victory.

```
IF currentPhase == totalPhases AND bossSequenceRemaining == 0 AND currentSpirit > 0 THEN Victory
```

Boss không làm chậm bởi IT02; thiệt hại kỳ vọng tham khảo: `D_expected = N_a × D_a × (1 − R_i)` (R_i = tỷ lệ ngắt đòn thành công).

---

## 13. Minigame Nối Mạch (khôi phục Long Mạch)

Sau màn thường, người chơi có thể chơi (nhịp chậm, khoảng nghỉ sau gameplay phản xạ). Xoay các ô đường dẫn để nối mọi điểm nguồn với tâm Trống Đồng.

| Tile ID | Loại | Số đầu nối |
|---|---|---|
| TILE_01 | End Point | 1 |
| TILE_02 | Straight | 2 |
| TILE_03 | Corner | 2 |
| TILE_04 | T Junction | 3 |
| TILE_05 | Cross | 4 |
| TILE_06 | Trống Đồng (cố định, tâm) | 4 |

| Field | Giá trị |
|---|---|
| Puzzle ID | PUZ_DS_01 |
| Grid / tiles | 3×3 / 9 |
| Rotation step / animation | 90° / 0.15 s |
| Move limit / Time limit | Không giới hạn |
| Target duration | 20–40 s |
| Skip / Reset | Cho phép / Cho phép |
| Reward | 30 Linh Đồng lần đầu |

- Hướng: Bắc=0, Đông=1, Nam=2, Tây=3. Xoay: `Direction_new = (Direction_old + 1) mod 4`.
- Sau mỗi lần xoay, BFS/DFS từ ô Trống Đồng để tìm ô kết nối.
- **Thắng:** tất cả ô nối với tâm VÀ mọi đầu nối đều có đầu nối đối ứng hợp lệ.
- Sinh puzzle: tạo từ một lời giải hợp lệ rồi xáo trộn góc xoay (tránh puzzle vô nghiệm).

**Lợi ích khi khôi phục (cộng dồn) lúc đánh Boss:**

| Địa điểm | Lợi ích |
|---|---|
| 1 | Giảm 10% tốc độ quái triệu hồi |
| 2 | Giảm 1 quái trong mỗi đợt triệu hồi định kỳ |
| 3 | Tăng linh lực tối đa thêm 20 |
| 4 | Giảm 1 ký tự cuối mỗi phase Boss |
| 5 | Tăng Attack Interval của Boss thêm 2s |

Bỏ qua minigame: không mất phần thưởng chiến đấu; chỉ mất lợi thế trước Boss và checkpoint tương ứng.

---

## 14. Kinh tế (chỉ Linh Đồng)

### 14.1 Nguồn thu

| Nguồn | Số lượng |
|---|---|
| Diệt Ma Da / Ma Trơi / Mộc Tinh | 3 / 4 / 6 |
| Diệt Hồ Tinh / Hổ Tinh / Chằn Tinh | 5 / 8 / 12 |
| Diệt Ma Trành | 0 |
| Thưởng Multi Kill | 1–8 / lần (bảng mục 8) |
| Thắng màn thường lần đầu | 100 |
| Thắng Boss lần đầu | 300 |
| Khôi phục Long Mạch lần đầu | 30 |
| Sao 2 / Sao 3 lần đầu | 20 / 30 |
| Thành tích | 50–200 |

`Coin_total = C_e (diệt quái) + C_m (Multi Kill) + C_v (thắng) + C_s (sao mới) + C_r (khôi phục)`

Tiền kiếm trong chiến đấu lưu vào `pendingCoins`, chỉ chuyển vào ví khi CHIẾN THẮNG. Thất bại hoặc thoát màn: hủy. Ví dụ DS_01 diệt hết: `C_e = 26×3 + 9×4 + 7×6 = 156`.

### 14.2 Chi tiêu

| Vật phẩm | Giá | Hình thức |
|---|---|---|
| Hộ Mệnh Phù | 0 | Mở khóa mặc định |
| Trấn Yêu Linh | 1,000 | Mua một lần |
| Diệt Yêu Ấn | 2,500 | Mua một lần |
| Hồi Mạch Ngọc | 300 | Tiêu hao |
| Skin thường / đặc biệt | 1,000 / 2,500 | Mua một lần (ngoài phạm vi demo) |

### 14.3 Chống farm (hệ số replay áp dụng lên tổng từng nhóm, làm tròn xuống)

| Nguồn | Lần đầu | Chơi lại |
|---|---|---|
| Thưởng chiến thắng | 100% | 30% |
| Tiền diệt quái | 100% | 50% |
| Thưởng Multi Kill | 100% | 50% |
| Thưởng sao | Có | Chỉ sao mới đạt |
| Thưởng khôi phục | Có | Không |
| Quái triệu hồi định kỳ của Boss | 0 | 0 |

---

## 15. Lưu tiến trình và Checkpoint

```json
{ "playerId": "PLAYER_001", "coins": 0, "ownedItems": ["IT01"],
  "consumableInventory": { "IT04": 0 }, "equippedSupportItem": "IT01",
  "unlockedLevels": ["DS_01"], "completedLevels": [], "restoredLocations": [],
  "levelStars": {}, "highScores": {}, "currentCheckpoint": null }
```

- Khôi phục ≥ 1 địa điểm: checkpoint đặt tại trạng thái ngay sau địa điểm khôi phục gần nhất.
- Thua Boss: bắt đầu lại từ địa điểm kế tiếp sau checkpoint. Vật phẩm đã mua, Linh Đồng đã nhận, kỷ lục sao được giữ.
- Bỏ qua toàn bộ Long Mạch mà thua Boss: quay về màn đầu tiên của vùng.
- Checkpoint không hoàn trả vật phẩm tiêu hao đã dùng.
- Đánh bại Boss: địa điểm chưa khôi phục được đánh dấu phục hồi theo cốt truyện, nhưng không cấp phần thưởng minigame chưa làm.

---

## 16. UI/UX

Màn hình (Demo): UI01 Splash, UI02 Main Menu, UI03 World Map, UI04 Level Selection, UI05 Equipment Setup, UI06 Gameplay HUD, UI07 Pause, UI08 Revival Popup, UI09 Victory, UI10 Defeat, UI11 Restoration Selection, UI12 Nối Mạch. Cơ bản: UI13 Shop. Có nếu làm Boss: UI14 Boss Introduction. Không có: UI15 Collection.

**HUD:**

| Thành phần | Hiển thị | Cập nhật khi |
|---|---|---|
| Spirit Bar | Current/Max | Nhận thiệt hại / hồi sinh |
| Fever Bar | Current/Max | Vẽ hợp lệ / dùng vật phẩm |
| Support Button | Icon vật phẩm | Khi trang bị |
| Support Cooldown | Thời gian còn lại | Sau khi dùng |
| Wave Indicator | Wave hiện tại | Chuyển mốc wave |
| Score | Điểm | Tiêu diệt quái |
| Multi Kill | Số quái diệt | Khi Multi Kill |
| Pause Button | — | Luôn hiện khi chơi |
| Boss Sequence | Chuỗi còn lại | Khi chuỗi Boss mở |
| Boss Warning | Cảnh báo tấn công | Trong Telegraph |

Trạng thái nút vật phẩm: Locked (Fever chưa đầy), Ready, Cooldown.

---

## 17. Game feel, Animation, Audio (tóm tắt)

Phản hồi chính: vẽ (nét sáng + âm pháp thuật nhẹ); đúng (ký tự sáng + chưởng lực + âm xác nhận); sai (nét tan + âm báo nhẹ); xóa ký tự (vỡ hạt + âm phá ấn); quái chết (tan thành linh khí); quái chạm (Trống Đồng rung, HUD nháy, tiếng trống trầm); Multi Kill (chữ Combo + sóng lan, âm tăng theo số quái); Fever đầy (thanh phát sáng + âm báo); Boss telegraph (vòng linh trận đổi màu + âm cảnh báo); ngắt đòn (chưởng lực phá đòn); khôi phục (môi trường lên màu + nhạc tươi sáng).

Thời lượng animation: Enemy Spawn 0.4s; Enemy Move 0.8s (loop); Symbol Hit 0.2s; Enemy Death 0.5s; Contact Dissolve 0.4s; Lam Idle 2s (loop); Lam Cast 0.45s; Drum Hit 0.35s; Tile Rotation 0.15s; Restoration Complete 2s.

---

## 18. Kiến trúc kỹ thuật

### 18.1 Module

GameManager (trạng thái trận), LevelManager (dữ liệu màn + điều kiện kết thúc), SpawnManager (lịch sinh quái), EnemyController (di chuyển + trạng thái), GestureRecognizer, CombatManager (tác động ký tự), SpiritManager, FeverManager, ItemManager (hiệu lực + cooldown), ScoreManager (điểm + Multi Kill), EconomyManager, BossController (phase, chuỗi, tấn công), PuzzleManager, SaveManager, UIManager, AudioManager, VFXManager. Class cụ thể do lập trình viên quyết định.

### 18.2 Game State

`LOADING, PREPARATION, TUTORIAL, PLAYING, PAUSED, REVIVE_PROMPT, PHASE_TRANSITION, VICTORY, DEFEAT, RESTORATION, RESULT`

Chỉ PLAYING và phần tutorial cho phép xử lý gameplay. Đồng hồ chiến đấu dừng trong PAUSED, REVIVE_PROMPT, PHASE_TRANSITION.

### 18.3 Thứ tự xử lý sự kiện trong một frame

| # | Sự kiện |
|---|---|
| 1 | Spawn quái đến hạn |
| 2 | Xử lý vật phẩm được kích hoạt hợp lệ |
| 3 | Xử lý ký tự người chơi vừa hoàn thành |
| 4 | Kiểm tra hoàn thành chuỗi Boss và ngắt đòn |
| 5 | Cập nhật di chuyển quái |
| 6 | Kiểm tra va chạm linh trận và đòn Boss |
| 7 | Tổng hợp thiệt hại |
| 8 | Kiểm tra hồi sinh hoặc thất bại |
| 9 | Kiểm tra chiến thắng |
| 10 | Cập nhật UI, Audio, VFX |

Hệ quả: vẽ đúng cùng frame quái chạm vòng thì thao tác người chơi được xử lý TRƯỚC (quái chết, không trừ linh lực).

### 18.4 Pseudocode

```
function OnGestureCompleted(gesture):
  if gameState != PLAYING: return
  result = RecognizeGesture(gesture)
  if !result.isValid: PlayWrongFeedback(); return
  symbolId = result.symbolId; affectedCount = 0; killed = []
  for enemy in SnapshotActiveEnemies():
    if enemy.symbols.contains(symbolId):
      enemy.symbols.remove(symbolId); affectedCount++
      if enemy.symbols.count == 0: enemy.state = KILLED; killed.add(enemy)
  bossProgressed = TryAdvanceBossSequence(symbolId)
  if affectedCount > 0 OR bossProgressed:
    CalculateKillRewards(killed); TryGainFever(10); PlayCorrectFeedback()
  else: PlayNoTargetFeedback()
  CheckPhaseCompletion(); CheckVictoryCondition()

function TryGainFever(amount):
  if currentFever >= maxFever: return
  if gameplayTime < nextFeverGainTime: return
  if gameplayTime < feverLockedUntil: return
  currentFever = min(maxFever, currentFever + amount)
  nextFeverGainTime = gameplayTime + 0.8
  UpdateFeverUI()

function ActivateSupportItem():
  if gameState != PLAYING: return
  if currentFever < item.feverCost: return
  if itemCooldownRemaining > 0: return
  if itemUseCount >= item.maxUses: return
  if !itemAllowedInCurrentLevel: return
  currentFever -= item.feverCost; itemUseCount++
  itemCooldownRemaining = item.cooldown
  feverLockedUntil = gameplayTime + item.feverLockDuration
  ApplyItemEffect(item)

function OnEnemyContact(enemy):
  if enemy.state != ACTIVE: return
  if enemy.hasResolvedContact: return
  enemy.hasResolvedContact = true; enemy.state = CONTACT
  if !spiritDamageImmune: QueueSpiritDamage(enemy.spiritDamage)
  DespawnEnemyWithoutReward(enemy)
// Cuối frame: SpiritManager áp tổng thiệt hại một lần, rồi kiểm tra hồi sinh/thất bại.
```

---

## 19. Playtest targets (định hướng, CHƯA phải kết quả kiểm thử)

| Chỉ số | Mục tiêu |
|---|---|
| Nhận diện đúng ký tự dễ / trung bình | ≥ 90% / ≥ 80% |
| Thời gian vẽ ký tự dễ / trung bình | 0.5–1.2 s / 0.8–1.8 s |
| Tỷ lệ thắng màn đầu (người mới) | 75–90% |
| Linh lực trung bình khi thắng | 60–85% |
| Số lần dùng vật phẩm / màn | 1–3 |
| Tỷ lệ người chơi thực hiện Multi Kill | ≥ 70% |
| Thời gian hoàn thành Nối Mạch | 20–40 s |
| Tỷ lệ thắng Boss lần đầu | 40–60% |

## 20. QA test cases (Prototype)

| ID | Tình huống | Kỳ vọng |
|---|---|---|
| TC01 | Vẽ đúng ký tự A | Xóa A trên mọi quái hợp lệ |
| TC02 | Quái có A và B, vẽ B | Quái còn A, tiếp tục di chuyển |
| TC03 | Vẽ sai ký tự | Không tác động, không cộng Fever |
| TC04 | Vẽ đúng nhưng không có mục tiêu | Không cộng Fever |
| TC05 | Diệt 3 Ma Da cùng lúc | 450 điểm, 12 Linh Đồng, tối đa +10 Fever |
| TC06 | Hai lần vẽ đúng cách nhau 0.3s | Lần hai không cộng Fever |
| TC07 | Ma Da chạm vòng | Mất 10 linh lực, quái tan biến |
| TC08 | Hai Ma Da chạm cùng frame | Mất tổng 20 linh lực |
| TC09 | Quái chạm khi Hộ Mệnh Phù hoạt động | Không mất linh lực, quái tan biến |
| TC10 | Kích hoạt Trấn Yêu Linh | Tốc độ quái giảm 50% trong 5s |
| TC11 | Kích hoạt Diệt Yêu Ấn | Xóa quái thường, không tiến chuỗi Boss |
| TC12 | Dùng vật phẩm khi Fever chưa đầy | Không kích hoạt |
| TC13 | Linh lực = 0 ở màn thường | Hiện hồi sinh nếu có vật phẩm |
| TC14 | Linh lực = 0 ở màn Boss | Thất bại, không hồi sinh |
| TC15 | Vẽ sai thứ tự chuỗi Boss | Không tiến chuỗi Boss |
| TC16 | Giải 2 ký tự trong Telegraph | Ngắt đòn tấn công |
| TC17 | Hoàn thành chuỗi phase cuối | Thắng nếu linh lực > 0 |
| TC18 | Pause khi quái đang di chuyển | Mọi đồng hồ gameplay dừng |
| TC19 | Hoàn thành puzzle | Lưu trạng thái phục hồi |
| TC20 | Chơi lại màn đã hoàn thành | Áp dụng hệ số thưởng replay |
| TC21 | Đạt giới hạn quái Active | Spawn event chờ đúng thứ tự |
| TC22 | Vẽ đúng cùng frame quái chạm vòng | Ưu tiên xử lý ký tự |

---

## 21. Mâu thuẫn và điểm chưa xác định (cần người quyết, đừng tự đoán)

1. **Hình dạng ký tự chưa chốt.** A–F chỉ là mã tham chiếu; mọi ngưỡng nhận diện (mục 5.3) là tạm, phải hiệu chỉnh sau khi có bộ ký tự chính thức.
2. **Tham chiếu sai trong GDD:** mục 19.9 nói "bảng Spawn Schedule ở mục 12", thực tế là mục 11.3 (tài liệu này: mục 11.1).
3. **Thiếu nội dung trong bản text của GDD:** mục 9.4 không tồn tại (nhảy từ 9.3 sang 9.5); các hình/biểu đồ (wireframe HUD 4.1, công cụ thử cân bằng 7.4, mô phỏng thưởng 8.3, learning curve 11.5, sơ đồ module 19.2) không có dữ liệu dạng chữ.
4. **Hồi Mạch Ngọc:** bảng ghi "Khóa tích Fever 5s" cho IT04, nhưng mô tả hồi sinh chỉ nói reset Fever và 3s bảo hộ. Chưa rõ khóa tích Fever có áp dụng sau hồi sinh không. "3 giây bảo hộ" cũng chưa rõ là miễn thiệt hại 3s (`immunityDuration`) hay chỉ trì hoãn spawn (hoặc cả hai).
5. **Quái triệu hồi của Boss:** chỉ nói không sinh Linh Đồng; chưa nói có cho điểm không.
6. **Boss replay:** chưa nêu rõ hệ số replay (30%) có áp dụng cho Boss Reward 300 hay không.
7. **Hồ Tinh, Hổ Tinh, Chằn Tinh** có đủ master data nhưng chưa xuất hiện ở level hay Boss nào trong demo. Mộc Tinh: master data 2–4 ký tự, demo cố định 2.
8. **Ma Trơi** đã bị chỉnh so với tài liệu gốc (1.8x/10 → 1.6x/8): dùng giá trị hiện tại.
9. **Diệt Yêu Ấn** được ghi "Dùng màn Boss: Có" nhưng `affectBoss=false`: chỉ xóa quái thường, không tiến chuỗi Boss.
