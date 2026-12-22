import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usePublicPlatformSettings } from '@/hooks/usePublicPlatformSettings';
import { Room, FilterState } from '@/types';
import { roomApi } from '@/services/roomApi';
import { RoomCard } from '@/components/common/RoomCard';
import { RoomFilterBar } from '@/components/filter/RoomFilterBar';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Building2, ArrowUpDown, Info, Map, LayoutGrid, WifiOff } from 'lucide-react';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { ROOM_GRID_CLASS } from '@/components/common/roomGrid';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { vietmapService } from '@/services/vietmapService';
import { Seo } from '@/components/common/Seo';
import { JsonLd } from '@/components/common/JsonLd';
import { absoluteUrl } from '@/config/seo';
import { useToast } from '@/context/ToastContext';
import { formatVnd } from '@/utils/money';
import { formatPriceUnit, getRoomPriceDisplay, type RoomPriceTerm } from '@/utils/roomPrice';
import { formatDateKey } from '@/utils/comingSoon';
import { isKnownRoomType } from '@/utils/roomType';

const PAGE_SIZE = 10;

type SortKey = 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'DISTANCE';

const SORT_TO_BACKEND: Record<SortKey, 'newest' | 'price_asc' | 'price_desc' | 'distance'> = {
  NEWEST: 'newest',
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
  DISTANCE: 'distance',
};

// Rỗng = "tất cả quận/huyện" (danh sách quận thật lấy từ backend nên không còn mục "Tất cả" cứng trong
// danh sách). LEGACY_ALL_DISTRICTS là chuỗi cũ từng nằm trong URL (link/bookmark đã lưu) — coi như rỗng.
const DEFAULT_DISTRICT = '';
const LEGACY_ALL_DISTRICTS = 'Tất cả quận/huyện';

// Đọc toàn bộ trạng thái tìm kiếm (filter + sort + trang) từ query string — cho phép 1 URL đại
// diện chính xác cho 1 lượt tìm kiếm cụ thể, dùng để: (1) chia sẻ link kèm đúng kết quả đang xem,
// (2) vào thẳng URL đã lưu/bookmark ra đúng kết quả đó, (3) Google index/hiển thị link có ngữ
// cảnh (kèm ?search=... khi phù hợp) thay vì luôn chỉ mỗi "/rooms" trần.
const dateKeyFromParam = (raw: string | null): string | null => (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null);

const filtersFromSearchParams = (sp: URLSearchParams): FilterState => ({
  district: sp.get('district') === LEGACY_ALL_DISTRICTS ? DEFAULT_DISTRICT : sp.get('district') || DEFAULT_DISTRICT,
  priceRange: sp.get('priceRange') || 'ALL',
  // Mã kiểu phòng cũ (link/bookmark trước khi đổi danh mục) coi như "tất cả"; link cũ ?hasMezzanine=true → "Có gác xép".
  roomType: isKnownRoomType(sp.get('roomType'))
    ? sp.get('roomType')!
    : sp.get('hasMezzanine') === 'true'
      ? 'LOFT'
      : 'ALL',
  isRecommended: sp.get('isRecommended') === 'true' ? true : null,
  rentalTermType: (sp.get('rentalTermType') as FilterState['rentalTermType']) || 'SHORT_TERM',
  amenities: sp.get('amenities') ? sp.get('amenities')!.split(',').filter(Boolean) : [],
  // ?search= (không phải ?keyword=) giữ nguyên tên cũ — Google "Sitelinks Search Box"
  // (JSON-LD SearchAction ở Home.tsx) đã trỏ vào đúng tên param này từ trước.
  keyword: sp.get('search') || '',
  userLat: sp.get('lat') ? Number(sp.get('lat')) : null,
  userLng: sp.get('lng') ? Number(sp.get('lng')) : null,
  radiusInKm: sp.get('radius') ? Number(sp.get('radius')) : null,
  checkIn: dateKeyFromParam(sp.get('checkIn')),
  checkOut: dateKeyFromParam(sp.get('checkOut')),
});

const sortFromSearchParams = (sp: URLSearchParams, fallback: SortKey): SortKey => {
  const raw = sp.get('sort');
  return raw && raw in SORT_TO_BACKEND ? (raw as SortKey) : fallback;
};

const pageFromSearchParams = (sp: URLSearchParams): number => {
  const raw = Number(sp.get('page'));
  return Number.isInteger(raw) && raw > 0 ? raw : 1;
};

// Chiều ngược lại: state hiện tại -> query string. Bỏ qua field đang ở giá trị mặc định để URL
// gọn, dễ đọc (không lộ ?roomType=ALL&page=1... cho 1 lượt tìm kiếm trống).
const buildSearchParams = (
  filters: FilterState,
  sortBy: SortKey,
  pageNumber: number
): Record<string, string> => {
  const params: Record<string, string> = {};
  if (filters.district) params.district = filters.district;
  if (filters.priceRange !== 'ALL') params.priceRange = filters.priceRange;
  if (filters.roomType !== 'ALL') params.roomType = filters.roomType;
  if (filters.isRecommended === true) params.isRecommended = 'true';
  if (filters.rentalTermType !== 'SHORT_TERM') params.rentalTermType = filters.rentalTermType;
  if (filters.amenities.length > 0) params.amenities = filters.amenities.join(',');
  if (filters.keyword.trim()) params.search = filters.keyword.trim();
  if (filters.userLat != null && filters.userLng != null) {
    params.lat = String(filters.userLat);
    params.lng = String(filters.userLng);
    if (filters.radiusInKm != null) params.radius = String(filters.radiusInKm);
  }
  if (filters.rentalTermType === 'SHORT_TERM' && filters.checkIn) {
    params.checkIn = filters.checkIn;
    if (filters.checkOut) params.checkOut = filters.checkOut;
  }
  if (sortBy !== 'NEWEST') params.sort = sortBy;
  if (pageNumber > 1) params.page = String(pageNumber);
  return params;
};

// Tên phòng do chủ nhà nhập được ghép thẳng vào HTML của popup.
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

interface RoomsMapViewProps {
  rooms: Room[];
  priceTerm: RoomPriceTerm;
  userLat?: number | null;
  userLng?: number | null;
}

const RoomsMapView: React.FC<RoomsMapViewProps> = ({ rooms, priceTerm, userLat, userLng }) => {
  const { t } = useTranslation();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const centerLat = userLat || rooms[0]?.latitude || 21.0285;
    const centerLng = userLng || rooms[0]?.longitude || 105.8542;

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        scrollWheelZoom: false,
      }).setView([centerLat, centerLng], 13);

      L.tileLayer(vietmapService.getTileLayerUrl(), {
        attribution: '&copy; VietMap',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView([centerLat, centerLng], 13);
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Add User Location Marker
    if (userLat && userLng) {
      const userIcon = L.divIcon({
        className: 'custom-user-marker',
        html: `<div style="
          background: #2563EB;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 0 0 8px rgba(37, 99, 235, 0.3);
        "></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      L.marker([userLat, userLng], { icon: userIcon })
        .addTo(map)
        .bindPopup(`<strong style="font-size: 12px;">${t('roomList.mapYourLocation')} 📍</strong>`);
    }

    // Add Room Markers
    rooms.forEach((room) => {
      if (!room.latitude || !room.longitude) return;

      // Giá và đơn vị theo đúng loại hình đang tìm, như thẻ phòng.
      const display = getRoomPriceDisplay(room, priceTerm);
      const priceLabel = display.amount !== undefined ? formatVnd(display.amount) : '-';
      const comingSoon =
        priceTerm === 'LONG_TERM' && room.expectedAvailableDate
          ? t('roomCard.comingSoon', { date: formatDateKey(room.expectedAvailableDate) })
          : '';

      const roomIcon = L.divIcon({
        className: 'custom-room-marker',
        html: `<div style="
          background: linear-gradient(135deg, #4F46E5 0%, #10B981 100%);
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-weight: bold;
          font-size: 11px;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
          border: 2px solid white;
        ">${priceLabel}${room.distanceInKm !== undefined ? ` (${room.distanceInKm}km)` : ''}</div>`,
        iconSize: [75, 26],
        iconAnchor: [37, 13],
      });

      const detailUrl = `${room.roomGroupId ? `/room-groups/${room.roomGroupId}` : `/rooms/${room.id}`}?term=${priceTerm}`;

      L.marker([room.latitude, room.longitude], { icon: roomIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: inherit; width: 180px; padding: 2px;">
            <img src="${room.images[0]}" style="width: 100%; height: 95px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <strong style="display: block; font-size: 12px; line-height: 1.3; margin-bottom: 4px; color: #0F172A;">${escapeHtml(room.name)}</strong>
            <div style="color: #059669; font-weight: 800; font-size: 13px;">${priceLabel} ${formatPriceUnit(display, t)}</div>
            ${comingSoon ? `<div style="color: #0284C7; font-size: 11px; font-weight: bold; margin-top: 2px;">🕒 ${comingSoon}</div>` : ''}
            ${room.distanceInKm !== undefined ? `<div style="color: #D97706; font-size: 11px; font-weight: bold; margin-top: 2px;">📍 ${t('roomList.mapDistanceFromYou', { km: room.distanceInKm })}</div>` : ''}
            <a href="${detailUrl}" style="display: block; margin-top: 8px; padding: 6px; background: #4F46E5; color: white; text-align: center; border-radius: 8px; text-decoration: none; font-size: 11px; font-weight: bold;">${t('roomList.mapViewDetail')}</a>
          </div>
        `);
    });
  }, [rooms, priceTerm, userLat, userLng, t]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full h-[520px] rounded-3xl overflow-hidden border border-slate-200 shadow-xl relative">
      <div ref={mapRef} className="w-full h-full z-0" />
    </div>
  );
};

export const RoomList: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const isNearbyQuery = searchParams.get('nearby') === 'true';

  // Đây là bộ lọc ĐANG ÁP DỤNG THẬT (đã submit, dùng để gọi API) — khởi tạo từ URL nên vào thẳng
  // 1 link đã chia sẻ ra đúng kết quả đó. RoomFilterBar tự quản lý bản NHÁP riêng, chỉ gọi
  // `handleSearchSubmit` khi người dùng bấm "Tìm kiếm" — filters ở đây chỉ đổi lúc đó (hoặc lúc
  // Đặt lại bộ lọc / tự động lấy vị trí GPS ban đầu bên dưới), không đổi theo từng thao tác gõ/
  // chọn dở dang trong filter bar nữa.
  const [filters, setFilters] = useState<FilterState>(() => filtersFromSearchParams(searchParams));

  const [pageNumber, setPageNumber] = useState(() => pageFromSearchParams(searchParams));
  const [sortBy, setSortBy] = useState<SortKey>(() =>
    sortFromSearchParams(searchParams, isNearbyQuery ? 'DISTANCE' : 'NEWEST')
  );
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Mỗi lần bấm "Tìm kiếm" tăng bộ đếm này và đưa vào queryKey. Trước đây khi điều kiện KHÔNG đổi, queryKey y hệt nên
  // react-query coi là cùng truy vấn (và còn trong staleTime 5 phút) -> nút "Tìm kiếm" không làm gì cả. Có nonce thì mỗi lần
  // bấm là 1 truy vấn mới: luôn gọi lại API (làm mới dữ liệu), hiện khung chờ như lúc tìm lần đầu.
  const [searchNonce, setSearchNonce] = useState(0);

  const handleSearchSubmit = (newFilters: FilterState) => {
    setFilters(newFilters);
    // Tìm kiếm luôn về trang 1 (kể cả khi điều kiện không đổi — effect theo `filters` bên dưới không chạy trong trường hợp đó).
    setPageNumber(1);
    setSearchNonce((n) => n + 1);
  };

  // Auto-acquire location if nearby flag is passed in URL
  useEffect(() => {
    if (isNearbyQuery && !filters.userLat && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFilters((prev) => ({
            ...prev,
            userLat: pos.coords.latitude,
            userLng: pos.coords.longitude,
            radiusInKm: prev.radiusInKm || 5,
          }));
          setSortBy('DISTANCE');
        },
        (err) => {
          console.warn('Geolocation failed:', err);
          toast.warning(t('roomFilterBar.gpsDenied'));
        }
      );
    }
  }, [isNearbyQuery]);

  // Đổi filter/sort (tìm kiếm mới) thì về trang 1 — nhưng KHÔNG chạy ở lần render đầu tiên, nếu
  // không sẽ xoá mất ?page=N của 1 link đã chia sẻ ngay khi vừa vào trang.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setPageNumber(1);
  }, [filters, sortBy]);

  // Ghi lại toàn bộ trạng thái tìm kiếm hiện tại vào URL — one-way (state -> URL), chạy sau MỌI
  // thay đổi filters/sortBy/pageNumber (kể cả lần đầu, để chuẩn hoá URL ban đầu, ví dụ trim bớt
  // khoảng trắng thừa trong từ khoá). `replace: true` để tránh mỗi lần đổi trang/sort/tìm kiếm lại
  // đẩy thêm 1 mục vào lịch sử trình duyệt (nút Back sẽ rất khó dùng nếu không).
  useEffect(() => {
    setSearchParams(buildSearchParams(filters, sortBy, pageNumber), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortBy, pageNumber]);

  // roomApi.getRoomsPaginated() không throw khi API lỗi (mất mạng, lỗi server...) — nó trả về
  // { rooms: [], hadError: true } để không làm vỡ các nơi gọi khác (Home.tsx, RoomDetail.tsx)
  // vốn không có .catch() riêng. Ở đây, nơi cần phân biệt rõ "lỗi tải" với "không có kết quả",
  // ta tự throw lại dựa vào hadError để react-query bắt được qua isError/error/refetch.
  const { publicListingEnabled } = usePublicPlatformSettings();
  const {
    data: feedResult,
    isLoading: loading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['rooms-paginated', filters, sortBy, pageNumber, searchNonce],
    queryFn: async () => {
      const result = await roomApi.getRoomsPaginated({
        ...filters,
        pageNumber,
        pageSize: PAGE_SIZE,
        sortBy: SORT_TO_BACKEND[sortBy],
      });
      if (result.hadError) {
        throw new Error('Failed to load rooms from server');
      }
      return result;
    },
    retry: 1,
  });

  const rooms = feedResult?.rooms ?? [];
  const totalItems = feedResult?.totalItems ?? 0;
  const totalPages = feedResult?.totalPages ?? 0;

  const handleResetFilters = () => {
    setFilters({
      district: DEFAULT_DISTRICT,
      priceRange: 'ALL',
      roomType: 'ALL',
      rentalTermType: 'SHORT_TERM',
      amenities: [],
      keyword: '',
      userLat: null,
      userLng: null,
      radiusInKm: null,
      checkIn: null,
      checkOut: null,
    });
    setSortBy('NEWEST');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* canonical luôn trỏ về /rooms không kèm query-string — tránh các tổ hợp filter/sort
          (district, priceRange, sort...) bị Google index như những trang trùng nội dung. */}
      <Seo title={t('roomList.title')} description={t('seo.roomListDescription')} path="/rooms" />
      {rooms.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: rooms.map((room, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(room.roomGroupId ? `/room-groups/${room.roomGroupId}` : `/rooms/${room.id}`),
              name: room.name,
            })),
          }}
        />
      )}
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
            <Building2 className="w-4 h-4" />
            <span>{t('roomList.badge')}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 font-heading">
            {t('roomList.title')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t('roomList.foundPrefix')}{' '}
            <strong className="text-indigo-600 font-bold">{totalItems}</strong>{' '}
            {t('roomList.foundSuffix')}
          </p>
        </div>

        {/* View Mode Switcher (Grid vs Map) */}
        <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200/80 shrink-0">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>{t('roomList.viewList')}</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'map'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>{t('roomList.viewMap')}</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <RoomFilterBar
        appliedFilters={filters}
        onSubmit={handleSearchSubmit}
        onReset={handleResetFilters}
      />

      {/* Control Bar: Sort & Summary */}
      <div className="flex flex-col gap-4 1 pt-4 border-t border-slate-200">
        <div className="text-sm text-slate-600 font-medium">
          {t('roomList.showing')} <strong>{rooms.length}</strong> /{' '}
          <strong>{totalItems}</strong> {t('roomList.roomsAvailableSuffix')}
          {filters.userLat && filters.userLng && (
            <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              📍 {t('roomList.gpsEnabled')}
            </span>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-600 uppercase">
            {t('roomList.sortBy')}
          </span>
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            <option value="NEWEST">{t('roomList.sortNewest')}</option>
            {filters.userLat && filters.userLng && (
              <option value="DISTANCE">📍 {t('roomList.sortDistance')}</option>
            )}
            <option value="PRICE_ASC">{t('roomList.sortPriceAsc')}</option>
            <option value="PRICE_DESC">{t('roomList.sortPriceDesc')}</option>
          </select>
        </div>
      </div>

      {/* Main Content Area: Grid or Map */}
      {loading ? (
        <CardGridSkeleton count={PAGE_SIZE} gridClassName={ROOM_GRID_CLASS} />
      ) : isError ? (
        // Lỗi tải (mất mạng/lỗi server) — cố tình khác EmptyState "không có kết quả" bên dưới:
        // icon wifi-off, tone đỏ (rose) và nút Thử lại gọi refetch() thay vì đặt lại bộ lọc.
        <EmptyState
          icon={WifiOff}
          tone="rose"
          title={t('roomList.errorTitle')}
          description={t('roomList.errorDesc')}
          actionLabel={t('roomList.retryButton')}
          onAction={() => refetch()}
          className="max-w-lg mx-auto"
        />
      ) : rooms.length === 0 && !publicListingEnabled ? (
        // Admin đang đóng tin công khai (giai đoạn chủ nhà nhập liệu): thông báo đúng thay vì "không có phòng phù hợp"
        // — đặt lại bộ lọc cũng không giúp gì ở trạng thái này.
        <EmptyState
          icon={Building2}
          tone="indigo"
          title={t('platform.listingClosedTitle')}
          description={t('platform.listingClosedDesc')}
          className="max-w-lg mx-auto"
        />
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={Info}
          tone="amber"
          title={t('roomList.emptyTitle')}
          description={t('roomList.emptyDesc')}
          actionLabel={t('roomList.resetFilters')}
          onAction={handleResetFilters}
          className="max-w-lg mx-auto"
        />
      ) : viewMode === 'map' ? (
        <RoomsMapView
          rooms={rooms}
          priceTerm={filters.rentalTermType}
          userLat={filters.userLat}
          userLng={filters.userLng}
        />
      ) : (
        <div className={ROOM_GRID_CLASS}>
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              priceTerm={filters.rentalTermType}
              stay={filters.rentalTermType === 'SHORT_TERM' && filters.checkIn ? { checkIn: filters.checkIn, checkOut: filters.checkOut ?? null } : undefined}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && viewMode === 'grid' && (
        <Pagination
          currentPage={pageNumber}
          totalPages={totalPages}
          onPageChange={setPageNumber}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
        />
      )}

    </div>
  );
};
