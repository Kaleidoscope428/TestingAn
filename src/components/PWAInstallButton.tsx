import { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#38d9c0]/45 bg-[#122623] px-3.5 py-2 text-xs font-semibold text-[#38d9c0] hover:bg-[#193531] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="h-4 w-4 shrink-0" />
        Cài vào điện thoại
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#38d9c0]/45 bg-[#122623] px-3.5 py-2 text-xs font-semibold text-[#38d9c0] hover:bg-[#193531] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          Chơi toàn màn hình iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5">
            <div className="w-full max-w-xs rounded-2xl border border-[#d4a24c]/35 bg-[#1b1713] p-5 text-left">
              <h3 className="font-display text-xl font-bold text-[#f4ede2]">
                Cài lên màn hình chính iPhone
              </h3>
              <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#cbbda6]">
                <li>1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh Safari.</li>
                <li>2. Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</li>
                <li>3. Mở biểu tượng <strong>Hộ Mạch</strong> để chơi toàn màn hình và ngoại tuyến.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[44px] rounded-lg bg-[#d4a24c] py-2 text-sm font-semibold text-[#17120c]"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-lg border border-[#d4a24c]/40 bg-[#1b1713]/95 px-3 py-1.5 text-xs font-medium text-[#e2b25c] shadow-lg">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Đang ngoại tuyến · Dùng dữ liệu đã lưu</span>
    </div>
  );
}
