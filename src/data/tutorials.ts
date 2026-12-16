import type { ItemDefinition, TutorialId, TutorialStepEntry } from '../types/game';

export const TUTORIAL_CATALOG: TutorialStepEntry[] = [
  {
    id: 'TUT01',
    title: 'Giới thiệu nhiệm vụ',
    triggerCondition: 'Vào màn đầu tiên',
    category: 'BASIC',
    pausesGame: true,
    targetRegion: 'none',
    confirmLabel: 'Tiếp tục',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Lam, tà khí đang tiến về làng. Con phải bảo vệ vòng linh trận, không để yêu quái làm tổn hại đến Trống Đồng.',
      },
    ],
  },
  {
    id: 'TUT02',
    title: 'Vẽ ký tự thi triển pháp thuật',
    triggerCondition: 'Gặp Ma Da đầu tiên',
    category: 'BASIC',
    pausesGame: true,
    requiresPractice: true,
    targetRegion: 'enemy-spot',
    confirmLabel: '',
    badgeLabel: 'Thực hành · Vẽ đúng ký tự trên yêu quái',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Hãy quan sát ký tự trên yêu quái và vẽ lại trên màn hình để thi triển pháp thuật.',
      },
    ],
  },
  {
    id: 'TUT03',
    title: 'Thanh Linh Lực',
    triggerCondition: 'Tiêu diệt quái đầu tiên',
    category: 'BASIC',
    pausesGame: true,
    targetRegion: 'spirit-bar',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'LINH LỰC 100/100',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Linh Lực là sức mạnh bảo vệ Trống Đồng. Mỗi yêu quái vượt đến vòng linh trận sẽ làm hao tổn Linh Lực. Khi Linh Lực cạn kiệt, con sẽ thất bại.',
      },
    ],
    bullets: [
      'Vẽ sai ký tự không trực tiếp làm mất Linh Lực.',
      'Linh Lực không tự hồi phục trong trận đấu.',
    ],
  },
  {
    id: 'TUT04',
    title: 'Tiêu diệt nhiều yêu quái đồng thời',
    triggerCondition: 'Gặp hai quái cùng ký tự',
    category: 'BASIC',
    pausesGame: true,
    targetRegion: 'enemy-spot',
    confirmLabel: 'Tiếp tục',
    badgeLabel: 'Mẹo chiến thuật · Multi Kill',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Một lần thi triển pháp thuật có thể tiêu diệt nhiều yêu quái mang cùng ký tự. Hãy chọn thời điểm thích hợp để tăng hiệu quả chiến đấu!',
      },
    ],
  },
  {
    id: 'TUT05',
    title: 'Tích lũy Tụ Khí',
    triggerCondition: 'Lần đầu nhận Tụ Khí',
    category: 'MECHANICS',
    pausesGame: true,
    targetRegion: 'tukhi-bar',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'TỤ KHÍ 10/100',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Mỗi lần thi triển pháp thuật thành công, con sẽ tích lũy Tụ Khí. Khi Tụ Khí đầy, con có thể sử dụng pháp khí hỗ trợ chiến đấu.',
      },
    ],
  },
  {
    id: 'TUT06',
    title: 'Kích hoạt pháp khí khi Tụ Khí đầy',
    triggerCondition: 'Lần đầu Tụ Khí đầy 100/100',
    category: 'MECHANICS',
    pausesGame: true,
    targetRegion: 'item-btn',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'TỤ KHÍ 100/100 · PHÁP KHÍ SẴN SÀNG',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Tụ Khí đã đầy! Pháp khí của con đã sẵn sàng. Hãy nhấn vào Hộ Mệnh Phù để bảo vệ Trống Đồng khỏi mọi thiệt hại trong 5 giây.',
      },
    ],
  },
  {
    id: 'TUT07',
    title: 'Hồi chiêu & Trạng thái pháp khí',
    triggerCondition: 'Lần đầu sử dụng vật phẩm',
    category: 'MECHANICS',
    pausesGame: false,
    isToast: true,
    targetRegion: 'item-btn',
    confirmLabel: 'Đã hiểu',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Pháp khí cần thời gian hồi phục trước khi có thể sử dụng lại. Hãy tiếp tục tích lũy Tụ Khí.',
      },
    ],
    bullets: [
      'Chưa đủ Tụ Khí: Chưa thể sử dụng.',
      'Sẵn sàng: Nhấn để kích hoạt.',
      'Đang hồi chiêu: Chờ hết thời gian hồi phục.',
    ],
  },
  {
    id: 'TUT08',
    title: 'Yêu quái di chuyển nhanh (Ma Trơi)',
    triggerCondition: 'Lần đầu gặp Ma Trơi',
    category: 'MECHANICS',
    pausesGame: true,
    targetRegion: 'enemy-spot',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'Cảnh báo tốc độ · Ma Trơi',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Cẩn thận! Ma Trơi di chuyển nhanh hơn những yêu quái thông thường. Hãy ưu tiên tiêu diệt chúng trước khi chúng tiếp cận vòng linh trận.',
      },
    ],
  },
  {
    id: 'TUT09',
    title: 'Yêu quái nhiều ký tự (Mộc Tinh)',
    triggerCondition: 'Lần đầu gặp Mộc Tinh',
    category: 'MECHANICS',
    pausesGame: true,
    requiresPractice: true,
    targetRegion: 'enemy-spot',
    confirmLabel: '',
    badgeLabel: 'Thực hành · Xóa toàn bộ ký tự trên Mộc Tinh',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Những yêu quái mạnh hơn mang nhiều ký tự trên cơ thể. Con phải xóa hết tất cả ký tự mới có thể tiêu diệt chúng. Không cần vẽ theo thứ tự.',
      },
    ],
  },
  {
    id: 'TUT10',
    title: 'Minigame Nối Mạch',
    triggerCondition: 'Thắng màn thường đầu tiên',
    category: 'OUT_OF_COMBAT',
    pausesGame: true,
    targetRegion: 'none',
    confirmLabel: 'Tiếp tục',
    badgeLabel: 'Nghi thức Long Mạch',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Yêu quái đã bị đẩy lùi, nhưng Long Mạch nơi đây vẫn chưa được khôi phục. Hãy nối lại những dòng linh khí để vùng đất trở về trạng thái cân bằng.',
      },
    ],
    bullets: [
      'Nhận thêm Linh Đồng thưởng lần đầu.',
      'Lưu Checkpoint tiến trình và nhận lợi thế khi đối đầu với Boss.',
    ],
  },
  {
    id: 'TUT11',
    title: 'Cửa hàng pháp khí Mộc Lan',
    triggerCondition: 'Lần đầu vào cửa hàng',
    category: 'OUT_OF_COMBAT',
    pausesGame: false,
    isToast: true,
    targetRegion: 'none',
    confirmLabel: 'Đã hiểu',
    lines: [
      {
        speaker: 'Mộc Lan',
        text: 'Hãy sử dụng Linh Đồng thu thập được trong hành trình để sở hữu những pháp khí mới. Mỗi pháp khí mang một công dụng riêng, hãy lựa chọn loại phù hợp với cách chiến đấu của mình.',
      },
    ],
  },
  {
    id: 'TUT12',
    title: 'Hồi sinh bằng Hồi Mạch Ngọc',
    triggerCondition: 'Linh Lực bằng 0 ở màn thường và có ngọc',
    category: 'OUT_OF_COMBAT',
    pausesGame: true,
    targetRegion: 'none',
    confirmLabel: 'Đã hiểu',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Linh Lực đã cạn kiệt! Sử dụng Hồi Mạch Ngọc để khôi phục 40% Linh Lực và tiếp tục chiến đấu?',
      },
    ],
    bullets: ['Mỗi màn thường chỉ được hồi sinh tối đa 1 lần.'],
  },
  {
    id: 'TUT13',
    title: 'Cảnh báo không hồi sinh trong màn Boss',
    triggerCondition: 'Chuẩn bị vào màn Boss',
    category: 'BOSS',
    pausesGame: false,
    targetRegion: 'none',
    confirmLabel: 'Đã hiểu',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Hồi Mạch Ngọc không có hiệu lực khi đối đầu với Đại yêu. Nếu Linh Lực cạn kiệt, trận chiến sẽ kết thúc. Hãy khôi phục các điểm Long Mạch để nhận thêm lợi thế trước trận chiến.',
      },
    ],
  },
  {
    id: 'TUT14',
    title: 'Giới thiệu Boss Xương Cuồng',
    triggerCondition: 'Lần đầu gặp Boss',
    category: 'BOSS',
    pausesGame: true,
    targetRegion: 'boss-top',
    confirmLabel: 'Tiếp tục',
    headline: 'XƯƠNG CUỒNG',
    subheadline: 'Mộc quỷ ngàn năm',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Đây không phải yêu quái thông thường. Xương Cuồng có sức mạnh vượt xa những kẻ con từng đối mặt. Muốn phong ấn nó, con phải hoàn thành từng chuỗi ký tự theo đúng trình tự.',
      },
    ],
  },
  {
    id: 'TUT15',
    title: 'Quái bảo vệ Boss',
    triggerCondition: 'Bắt đầu trận Boss',
    category: 'BOSS',
    pausesGame: true,
    targetRegion: 'enemy-spot',
    confirmLabel: 'Tiếp tục',
    badgeLabel: 'Giai đoạn mở đầu · Dọn quái hộ vệ',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Xương Cuồng đang triệu hồi yêu quái để bảo vệ bản thân. Hãy xử lý chúng trước khi phá giải phong ấn của nó.',
      },
    ],
  },
  {
    id: 'TUT16',
    title: 'Chuỗi ký tự phong ấn Boss',
    triggerCondition: 'Lần đầu mở khóa chuỗi Boss',
    category: 'BOSS',
    pausesGame: true,
    targetRegion: 'boss-qte',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'Phong ấn Đại yêu',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Khác với yêu quái thông thường, chuỗi ký tự của Đại yêu phải được giải từ trái sang phải. Hãy tập trung vào ký tự đang phát sáng.',
      },
    ],
    bullets: [
      'Boss không có thanh máu; hoàn thành toàn bộ chuỗi để kết thúc giai đoạn.',
      'Vẽ sai thứ tự không làm mất tiến trình đã hoàn thành.',
      'Một ký tự vẫn tác động đồng thời lên quái thường và chuỗi Boss nếu khớp.',
    ],
  },
  {
    id: 'TUT17',
    title: 'Cảnh báo và ngắt đòn tấn công',
    triggerCondition: 'Lần đầu Boss cảnh báo tung đòn',
    category: 'BOSS',
    pausesGame: true,
    targetRegion: 'boss-qte',
    confirmLabel: 'Đã hiểu',
    badgeLabel: 'Cảnh báo nguy hiểm · Phá đòn',
    lines: [
      {
        speaker: 'Lạc Vũ',
        text: 'Cẩn thận! Đại yêu sắp tấn công!',
      },
      {
        speaker: 'Lạc Ông',
        text: 'Hãy giải nhanh hai ký tự tiếp theo trong chuỗi phong ấn để ngắt đòn tấn công. Con cũng có thể sử dụng Hộ Mệnh Phù nếu pháp khí đã sẵn sàng.',
      },
    ],
  },
  {
    id: 'TUT18',
    title: 'Chuyển giai đoạn Boss',
    triggerCondition: 'Hoàn thành chuỗi giai đoạn 1',
    category: 'BOSS',
    pausesGame: true,
    targetRegion: 'boss-top',
    confirmLabel: 'Tiếp tục',
    badgeLabel: 'Chuyển sang Giai đoạn 2',
    lines: [
      {
        speaker: 'Lạc Ông',
        text: 'Lớp phong ấn đầu tiên đã bị phá giải. Nhưng hãy cẩn thận, Xương Cuồng đang trở nên hung dữ hơn!',
      },
    ],
  },
];

export const TUTORIAL_MAP = new Map<TutorialId, TutorialStepEntry>(
  TUTORIAL_CATALOG.map((entry) => [entry.id, entry])
);

export function buildItemTutorialCopy(item: ItemDefinition): string {
  switch (item.effectType) {
    case 'DAMAGE_IMMUNITY':
      return `Tụ Khí đã đầy! Pháp khí của con đã sẵn sàng. Hãy nhấn vào ${item.displayName} để bảo vệ Trống Đồng khỏi mọi thiệt hại trong ${item.duration} giây.`;
    case 'GLOBAL_SLOW':
      return `Tụ Khí đã đầy! Pháp khí của con đã sẵn sàng. Hãy nhấn vào ${item.displayName} để làm chậm 50% tốc độ toàn bộ yêu quái trong ${item.duration} giây.`;
    case 'INSTANT_CLEAR':
      return `Tụ Khí đã đầy! Pháp khí của con đã sẵn sàng. Hãy nhấn vào ${item.displayName} để tiêu diệt ngay toàn bộ yêu quái thường đang hiện diện.`;
    default:
      return `Tụ Khí đã đầy! Pháp khí của con đã sẵn sàng. Hãy nhấn vào ${item.displayName} để kích hoạt hỗ trợ chiến đấu.`;
  }
}
