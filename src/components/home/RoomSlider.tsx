import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Room } from '@/types';
import { RoomCard } from '@/components/common/RoomCard';

interface RoomSliderProps {
  rooms: Room[];
  priceTerm?: 'SHORT_TERM' | 'LONG_TERM';
}

// Bề rộng mỗi thẻ khớp số cột của ROOM_GRID_CLASS (1 → 2 → 3 → 4 → 5 thẻ mỗi lượt), trừ phần khoảng cách giữa các thẻ.
// Màn hẹp nhất chừa một phần thẻ kế tiếp để người dùng biết còn vuốt ngang được.
const SLIDE_WIDTH_CLASS =
  'shrink-0 basis-[85%] sm:basis-[calc((100%-1rem)/2)] md:basis-[calc((100%-2rem)/3)] lg:basis-[calc((100%-3rem)/4)] xl:basis-[calc((100%-5rem)/5)]';

const ARROW_CLASS =
  'pointer-events-auto absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:bg-slate-50 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

/** Một hàng thẻ phòng cuộn ngang: bấm mũi tên trái/phải (hoặc vuốt) để chuyển sang nhóm phòng khác. */
export const RoomSlider: React.FC<RoomSliderProps> = ({ rooms, priceTerm }) => {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  // Ẩn mũi tên ở đầu/cuối danh sách (và ẩn cả hai khi số phòng vừa đủ một hàng).
  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const left = track.scrollLeft > 1;
    const right = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
    setCanScroll((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateArrows();
    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);
    return () => observer.disconnect();
  }, [rooms, updateArrows]);

  // Mỗi lần bấm chuyển đúng số thẻ đang nhìn thấy trọn (5 thẻ ở màn rộng).
  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    const slide = track?.firstElementChild as HTMLElement | null | undefined;
    if (!track || !slide) return;
    const style = getComputedStyle(track);
    const gap = parseFloat(style.columnGap) || 0;
    const visibleWidth = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const step = slide.offsetWidth + gap;
    const perPage = Math.max(1, Math.floor((visibleWidth + gap + 1) / step));
    track.scrollBy({ left: direction * perPage * step, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* Đệm quanh dải cuộn để bóng đổ và hiệu ứng nhấc thẻ khi rê chuột không bị cắt. */}
      <div
        ref={trackRef}
        onScroll={updateArrows}
        className="-mx-3 -my-3 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 py-3 [scrollbar-width:none] xl:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {rooms.map((room) => (
          <div key={room.id} className={`grid snap-start ${SLIDE_WIDTH_CLASS}`}>
            <RoomCard room={room} priceTerm={priceTerm} />
          </div>
        ))}
      </div>

      {/* Khung phủ cao đúng bằng ảnh của một thẻ (4:3) để mũi tên nằm giữa phần ảnh, không che chữ bên dưới. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start">
        <div className={`aspect-[4/3] ${SLIDE_WIDTH_CLASS}`} />
        {canScroll.left && (
          <button type="button" onClick={() => scrollByPage(-1)} aria-label={t('home.scrollLeft')} className={`${ARROW_CLASS} left-1 xl:-left-5`}>
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {canScroll.right && (
          <button type="button" onClick={() => scrollByPage(1)} aria-label={t('home.scrollRight')} className={`${ARROW_CLASS} right-1 xl:-right-5`}>
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};
