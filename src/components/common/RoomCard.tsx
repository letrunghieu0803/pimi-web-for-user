import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Room } from '@/types';
import { MapPin, Maximize2, Users, Navigation, Sparkles, Heart, Globe2, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { formatVnd } from '@/utils/money';
import { formatPriceUnit, getRoomPriceDisplay } from '@/utils/roomPrice';
import { getPostedAgo } from '@/utils/postedAt';
import { formatDateKey } from '@/utils/comingSoon';

interface RoomCardProps {
  room: Room;
  // Loại hình đang tìm/xem — danh sách ngắn hạn hiện giá ngắn hạn, danh sách dài hạn hiện giá dài
  // hạn (phòng toà nhà "cả hai" có đủ 2 giá, không được lấy giá ngắn hạn đặt vào mục dài hạn).
  // Bỏ trống (yêu thích, đã xem...) thì giữ cách cũ: có giá ngắn hạn thì hiện giá ngắn hạn.
  priceTerm?: 'SHORT_TERM' | 'LONG_TERM';
  /** Khách đang tìm theo ngày: mang ngày nhận/trả sang trang chi tiết để lịch đặt phòng chọn sẵn. */
  stay?: { checkIn: string; checkOut: string | null };
}

// React.memo: RoomCard được render lặp lại rất nhiều lần trong 1 danh sách (RoomList/Home/...) —
// bọc memo để tránh re-render khi component cha (danh sách) re-render vì lý do không liên quan gì
// đến chính thẻ này (prop `room` không đổi). Không giải quyết được trường hợp TOÀN BỘ thẻ đang
// mounted re-render khi có 1 phòng BẤT KỲ được toggle yêu thích (FavoritesContext broadcast theo
// Context API, không phân biệt theo từng roomId) — đó là hạn chế kiến trúc sâu hơn, cần tách
// context theo từng item mới giải quyết triệt để, ngoài phạm vi sửa nhanh này.
const RoomCardComponent: React.FC<RoomCardProps> = ({ room, priceTerm, stay }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const favorited = isFavorited(room.id);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.warning(t('roomDetail.toastNeedLogin'));
      navigate('/login');
      return;
    }

    try {
      await toggleFavorite(room.id);
    } catch (err) {
      toast.error(t('roomCard.favoriteError'));
    }
  };
  // Luôn hiển thị đủ dạng 3.500.000đ — không rút gọn "3,5 triệu".
  const formatPrice = (price: number) => formatVnd(price);
  const priceDisplay = getRoomPriceDisplay(room, priceTerm);

  // "Đăng X trước" chỉ hiện ở thẻ phòng thuê DÀI hạn (đang tìm dài hạn, hoặc thẻ không có loại hình thì xem đơn vị giá đang
  // hiện là tháng/năm). Quá 7 ngày thì getPostedAgo vẫn trả mốc 7 ngày. Mốc tính = lần cập nhật thông tin phòng gần nhất
  // (infoUpdatedAt), dữ liệu cũ/cache chưa có thì dùng thời điểm tạo.
  const isLongTermCard = priceTerm
    ? priceTerm === 'LONG_TERM'
    : priceDisplay.unitKey === 'roomCard.unitMonth' || priceDisplay.unitKey === 'roomCard.unitYear';
  const postedAgo = isLongTermCard ? getPostedAgo(room.infoUpdatedAt || room.createdAt) : null;

  // Đang tìm theo loại hình nào thì chuyển loại đó sang trang chi tiết (?term=) để giá + đơn vị + luồng đặt khớp với danh sách.
  const detailBase = room.roomGroupId ? `/room-groups/${room.roomGroupId}` : `/rooms/${room.id}`;
  const detailParams = new URLSearchParams();
  if (priceTerm) detailParams.set('term', priceTerm);
  if (stay?.checkIn) {
    detailParams.set('checkIn', stay.checkIn);
    if (stay.checkOut) detailParams.set('checkOut', stay.checkOut);
  }
  const detailQuery = detailParams.toString();
  const detailLink = detailQuery ? `${detailBase}?${detailQuery}` : detailBase;

  return (
    <article className="relative glass-card rounded-3xl overflow-hidden flex flex-col group border border-slate-200/80 hover:border-indigo-200">

      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={room.imageThumbnails[0] || room.images[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'}
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
          loading="lazy"
          decoding="async"
        />

        {/* Top Badges */}
        {/* Thẻ hẹp không đủ chỗ cho cả 2 nhóm nhãn trên 1 hàng thì nhóm bên phải xuống hàng (căn phải), không đè nhau. */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-1.5 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {room.expectedAvailableDate && priceTerm !== 'SHORT_TERM' && (
              <span className="badge-tag bg-sky-600 text-white font-bold backdrop-blur-md shadow-md">
                <Clock className="w-3.5 h-3.5" />
                <span>{t('roomCard.comingSoon', { date: formatDateKey(room.expectedAvailableDate) })}</span>
              </span>
            )}
            {room.isRecommended && (
              <span className="badge-tag bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black backdrop-blur-md shadow-md">
                <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                <span>{t('roomCard.recommendedBadge')}</span>
              </span>
            )}
          </div>

          <div className="ml-auto flex flex-col items-end gap-1.5 shrink-0 whitespace-nowrap">
            {postedAgo && (
              <span className="badge-tag bg-slate-900/75 text-white backdrop-blur-md shadow-sm">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {postedAgo.unit === 'justNow'
                    ? t('roomCard.postedJustNow')
                    : t(
                        postedAgo.unit === 'minute'
                          ? 'roomCard.postedMinutes'
                          : postedAgo.unit === 'hour'
                            ? 'roomCard.postedHours'
                            : 'roomCard.postedDays',
                        { count: postedAgo.count },
                      )}
                </span>
              </span>
            )}
            {room.distanceInKm !== undefined && (
              <span className="badge-tag bg-amber-500/95 text-white backdrop-blur-md shadow-sm animate-pulse">
                <Navigation className="w-3.5 h-3.5" />
                <span>{room.distanceInKm} km</span>
              </span>
            )}
          </div>
        </div>

        {/* Price Tag Overlay — ẩn khi phòng không có giá của loại hình đang tìm (không lấy giá loại kia thay thế). */}
        {priceDisplay.amount !== undefined && (
        // Thẻ có thể hẹp (lưới 5 cột): chừa chỗ nút tim bên phải, giá phụ (giá giờ) xuống dòng thay vì tràn.
        <div className="absolute bottom-3 left-3 max-w-[calc(100%-3.75rem)] bg-slate-900/85 backdrop-blur-md text-white px-2.5 py-1.5 rounded-2xl shadow-lg flex flex-wrap items-baseline gap-x-1">
          <span className="text-base font-black text-emerald-400 font-heading whitespace-nowrap">{formatPrice(priceDisplay.amount)}</span>
          <span className="text-[11px] text-slate-300 whitespace-nowrap">{formatPriceUnit(priceDisplay, t)}</span>
          {priceDisplay.secondary && (
            <span className="text-[11px] text-slate-300 whitespace-nowrap">
              {formatPrice(priceDisplay.secondary.amount)} / {t(priceDisplay.secondary.unitKey)}
            </span>
          )}
        </div>
        )}

        {/* Favorite Button — z-10 để nổi trên lớp link phủ toàn thẻ (::after của tiêu đề), nhờ đó
            bấm tim vẫn tách bạch với hành vi "bấm thẻ -> vào chi tiết". */}
        <button
          onClick={handleToggleFavorite}
          aria-label={favorited ? t('roomCard.unfavorite') : t('roomCard.favorite')}
          className={`absolute bottom-2.5 right-2.5 z-10 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg transition-colors ${
            favorited ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4.5 h-4.5 ${favorited ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col space-y-4">
        <div>
          {/* House Name & District */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-semibold mb-1.5">
            <span className="truncate min-w-0 text-indigo-600 font-bold">{room.houseName}</span>
            {room.district && (
              <span className="bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-700 font-medium truncate max-w-[50%] shrink-0">
                {room.district}
              </span>
            )}
          </div>

          {/* Title — <Link> thật (<a href>) cho SEO, đồng thời ::after phủ kín <article> để bấm
              bất kỳ đâu trên thẻ đều điều hướng sang trang chi tiết (bỏ 2 nút "Xem chi tiết" /
              "Đặt lịch xem" ở footer trước đây). */}
          <Link
            to={detailLink}
            className="block after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-indigo-500"
          >
            <h3 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug font-heading group-hover:text-indigo-600 transition-colors">
              {room.name}
            </h3>
          </Link>

          {/* Address */}
          {room.address && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-2 line-clamp-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{room.address}</span>
            </p>
          )}

          {/* Nhận khách nước ngoài — chỉ hiện khi CÓ nhận; không nhận thì ẩn (không ghi "Không nhận khách nước ngoài"). */}
          {room.acceptForeignTenants && (
            <p className="flex items-center gap-1.5 text-xs font-medium mt-1.5 text-emerald-600">
              <Globe2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('roomCard.acceptsForeignTenants')}</span>
            </p>
          )}

          {/* Key Specs Grid */}
          <div className="grid grid-cols-2 gap-2 my-3 p-2.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>{room.area} m²</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-500" />
              <span>{t('roomCard.maxPeople', { count: room.maxPeople })}</span>
            </div>
          </div>

          {/* Amenities Badges (First 3) */}
          {room.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {room.amenities.slice(0, 3).map((amt, idx) => (
                <span key={idx} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">
                  {amt}
                </span>
              ))}
              {room.amenities.length > 3 && (
                <span className="text-[11px] text-slate-400 font-medium">
                  +{room.amenities.length - 3} {t('roomCard.more')}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export const RoomCard = React.memo(RoomCardComponent);
