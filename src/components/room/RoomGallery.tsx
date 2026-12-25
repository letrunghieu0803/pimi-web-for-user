import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface RoomGalleryProps {
  images: string[];
  alt: string;
  /** Nhãn đè lên góc ảnh (trạng thái phòng). */
  children?: React.ReactNode;
}

// Ảnh nhiều hơn số này thì dãy chấm chỉ hiện một đoạn quanh ảnh đang xem, để không tràn khỏi ảnh trên điện thoại.
const MAX_DOTS = 9;

// Điện thoại vuốt ngang nên ẩn nút mũi tên.
const ARROW_CLASS =
  'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg transition hover:bg-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:flex';

/** Bộ ảnh ở trang chi tiết phòng: slide ngang (mũi tên / vuốt), dấu chấm báo vị trí và dải ảnh nhỏ. */
export const RoomGallery: React.FC<RoomGalleryProps> = ({ images, alt, children }) => {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  // Ảnh đang được cuộn tới khi bấm nút — trong lúc cuộn thì không tính lại vị trí theo các ảnh lướt qua, nhờ vậy
  // bấm liên tiếp vẫn đi đúng số ảnh.
  const targetRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = images.length;

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(Math.max(index, 0), count - 1);
    targetRef.current = next;
    setActiveIndex(next);
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    if (targetRef.current !== null) {
      if (Math.abs(track.scrollLeft - targetRef.current * track.clientWidth) < 2) targetRef.current = null;
      return;
    }
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  // Người dùng tự vuốt/lăn thì bỏ đích đang cuộn dở.
  const releaseTarget = () => {
    targetRef.current = null;
  };

  // Cuộn đã dừng (kể cả bị ngắt giữa chừng bằng bàn phím...) thì lấy lại vị trí thật.
  const handleScrollEnd = () => {
    releaseTarget();
    handleScroll();
  };

  // Giữ ảnh nhỏ đang chọn nằm trong khung nhìn (chỉ cuộn dải ảnh nhỏ, không cuộn trang).
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[activeIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeIndex]);

  const dotStart = Math.min(Math.max(activeIndex - Math.floor(MAX_DOTS / 2), 0), Math.max(count - MAX_DOTS, 0));
  const dotIndexes = Array.from({ length: Math.min(count, MAX_DOTS) }, (_, i) => dotStart + i);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-200">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onScrollEnd={handleScrollEnd}
          onTouchStart={releaseTarget}
          onWheel={releaseTarget}
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={idx === 0 ? alt : `${alt} – ${idx + 1}`}
              // Ảnh đầu là nội dung LCP của trang chi tiết phòng — tải ngay + ưu tiên cao; các ảnh sau tải khi cần.
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              decoding="async"
              className="h-full w-full shrink-0 snap-center snap-always object-cover"
            />
          ))}
        </div>

        {children}

        {activeIndex > 0 && (
          <button type="button" onClick={() => goTo(activeIndex - 1)} aria-label={t('roomDetail.prevImage')} className={`${ARROW_CLASS} left-3`}>
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {activeIndex < count - 1 && (
          <button type="button" onClick={() => goTo(activeIndex + 1)} aria-label={t('roomDetail.nextImage')} className={`${ARROW_CLASS} right-3`}>
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {count > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-slate-900/55 px-2 backdrop-blur-sm">
            {dotIndexes.map((idx) => {
              const active = idx === activeIndex;
              // Chấm ở mép thu nhỏ để báo phía đó còn ảnh.
              const hasMore = (idx === dotStart && dotStart > 0) || (idx === dotStart + MAX_DOTS - 1 && idx < count - 1);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={t('roomDetail.imagePosition', { index: idx + 1, total: count })}
                  aria-current={active}
                  className="flex h-6 items-center px-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span
                    className={`block rounded-full transition-all ${
                      active ? 'h-2 w-5 bg-white' : hasMore ? 'h-1 w-1 bg-white/60' : 'h-2 w-2 bg-white/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Thumbnail Selector */}
      {count > 1 && (
        <div ref={thumbsRef} className="relative flex items-center gap-3 overflow-x-auto py-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => goTo(idx)}
              className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                activeIndex === idx ? 'border-indigo-600 scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
