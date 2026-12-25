import { PRICE_BUCKETS, PriceTerm } from '@/utils/priceRanges';
import { formatRoomTypeLabel, isKnownRoomType } from '@/utils/roomType';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Room } from '@/types';
import { roomApi } from '@/services/roomApi';
import { RoomCard } from '@/components/common/RoomCard';
import { RoomSlider } from '@/components/home/RoomSlider';
import { HotLocationsSlider } from '@/components/home/HotLocationsSlider';
import { BannerSlider } from '@/components/home/BannerSlider';
import { NewsArticlesSlider } from '@/components/home/NewsArticlesSlider';
import { ShieldCheck, Zap, PhoneCall, Sparkles, Building2, ChevronRight, ChevronDown, HeartHandshake, MapPin, History, Calendar, House, CircleDollarSign } from 'lucide-react';
import { useSearchFacets } from '@/hooks/useSearchFacets';
import { usePublicPlatformSettings } from '@/hooks/usePublicPlatformSettings';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { HOME_SECTION_ROOM_COUNT, ROOM_GRID_CLASS } from '@/components/common/roomGrid';
import { Seo } from '@/components/common/Seo';
import { CONTACT, CONTACT_TEL_HREF } from '@/constants/contact';
import { JsonLd } from '@/components/common/JsonLd';
import { SITE_URL, SITE_NAME, DEFAULT_SEO } from '@/config/seo';
import { recentlyViewedApi } from '@/utils/recentlyViewed';

type HeroTermId = 'LONG_TERM' | 'SHORT_TERM';

// Slide "Phòng nổi bật mới đăng": 20 phòng = 4 lượt × 5 thẻ ở màn rộng.
const FEATURED_ROOM_COUNT = 20;

// 2 tab hình thức thuê ở hero, khớp 2 loại thuê của backend (dài hạn/ngắn hạn).
const HERO_TERMS: { id: HeroTermId; emoji: string; labelKey: string; rentalTermType: PriceTerm }[] = [
  { id: 'LONG_TERM', emoji: '🏠', labelKey: 'home.termLongTerm', rentalTermType: 'LONG_TERM' },
  { id: 'SHORT_TERM', emoji: '🛏️', labelKey: 'home.termShortTerm', rentalTermType: 'SHORT_TERM' },
];

// Gợi ý nhanh dưới thanh tìm kiếm — tất cả là thuê dài hạn. Từ khoá `search` khớp theo tên phòng, tên nhà
// và địa chỉ (xem rent-rooms.service ở backend); "0-5m" là khoảng giá chỉ dùng cho link (utils/priceRanges).
const QUICK_SEARCHES: { labelKey: string; params: Record<string, string> }[] = [
  { labelKey: 'home.quickNearHoangCau', params: { rentalTermType: 'LONG_TERM', search: 'Hoàng Cầu' } },
  { labelKey: 'home.quickCauGiayUnder5m', params: { rentalTermType: 'LONG_TERM', search: 'Cầu Giấy', priceRange: '0-5m' } },
  { labelKey: 'home.quickFullyFurnished', params: { rentalTermType: 'LONG_TERM', search: 'full nội thất' } },
  { labelKey: 'home.quickNoLandlord', params: { rentalTermType: 'LONG_TERM', search: 'không chung chủ' } },
];

// 1 ô chọn trong thanh tìm kiếm hero: icon + nhãn nhỏ in hoa + <select> trơn (giữ select gốc để dùng được
// bàn phím/trình đọc màn hình và bảng chọn native trên điện thoại).
const HeroSelectField: React.FC<{
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}> = ({ icon: Icon, label, value, onChange, children }) => (
  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-slate-50 focus-within:bg-sky-50/70 md:rounded-full md:px-5">
    <Icon className="h-8 w-8 shrink-0 text-[#3a7cb8]" strokeWidth={1.75} />
    <span className="min-w-0 flex-1">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full cursor-pointer appearance-none truncate bg-transparent pr-6 text-base font-bold text-slate-800 focus:outline-none"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </span>
    </span>
  </label>
);

// Dùng chung cho 2 section "Nhà ngắn hạn"/"Nhà dài hạn" ở trang chủ — cùng 1 khuôn hình
// (header + lưới phòng + nút "Xem thêm"), chỉ khác rentalTermType/icon/tiêu đề. Tự ẩn hẳn khi
// không có phòng nào (giống section "Phòng đã xem gần đây"), tránh hiện tiêu đề trơ trọi không
// có nội dung bên dưới.
const RentalTermSection: React.FC<{ type: 'SHORT_TERM' | 'LONG_TERM' }> = ({ type }) => {
  const { t } = useTranslation();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    roomApi
      .getRoomsPaginated({ rentalTermType: type, pageNumber: 1, pageSize: HOME_SECTION_ROOM_COUNT, sortBy: 'newest' })
      .then((res) => setRooms(res.rooms))
      .finally(() => setLoading(false));
  }, [type]);

  if (!loading && rooms.length === 0) return null;

  const isShortTerm = type === 'SHORT_TERM';
  const Icon = isShortTerm ? Zap : Calendar;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
            <Icon className="w-4 h-4" />
            <span>{isShortTerm ? t('home.shortTermTag') : t('home.longTermTag')}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            {isShortTerm ? t('home.shortTermTitle') : t('home.longTermTitle')}
          </h2>
        </div>
        <Link
          to={`/rooms?rentalTermType=${type}`}
          className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group shrink-0"
        >
          <span>{t('home.viewMore')}</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <CardGridSkeleton count={HOME_SECTION_ROOM_COUNT} gridClassName={ROOM_GRID_CLASS} />
      ) : (
        <div className={ROOM_GRID_CLASS}>
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} priceTerm={type} />
          ))}
        </div>
      )}
    </section>
  );
};

export const Home: React.FC = () => {
  const { publicListingEnabled } = usePublicPlatformSettings();
  const { t } = useTranslation();
  const [featuredRooms, setFeaturedRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  // Đọc thẳng từ localStorage lúc mount — không qua API nào, xem src/utils/recentlyViewed.ts.
  const [recentlyViewed] = useState(() => recentlyViewedApi.getAll());

  // Ô tìm nhanh ở hero: tab hình thức thuê quyết định danh sách quận/loại phòng (search-facets) và bộ khoảng
  // giá (tháng hay ngày). Rỗng/ALL = không lọc; lỗi/đang tải thì ô chọn chỉ có mục "Tất cả" — vẫn tìm được.
  const navigate = useNavigate();
  const [heroTerm, setHeroTerm] = useState<HeroTermId>('LONG_TERM');
  const rentalTermType = HERO_TERMS.find((term) => term.id === heroTerm)!.rentalTermType;
  const { facets } = useSearchFacets(rentalTermType);
  const [searchDistrict, setSearchDistrict] = useState('');
  const [searchRoomType, setSearchRoomType] = useState('ALL');
  const [searchPrice, setSearchPrice] = useState('ALL');

  // Đổi hình thức thuê thì quận/loại phòng/khoảng giá đã chọn có thể không còn trong danh sách mới → về "Tất cả".
  const handleHeroTermChange = (id: HeroTermId) => {
    setHeroTerm(id);
    setSearchDistrict('');
    setSearchRoomType('ALL');
    setSearchPrice('ALL');
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ rentalTermType });
    if (searchDistrict) params.set('district', searchDistrict);
    if (searchRoomType !== 'ALL') params.set('roomType', searchRoomType);
    if (searchPrice !== 'ALL') params.set('priceRange', searchPrice);
    navigate(`/rooms?${params.toString()}`);
  };

  useEffect(() => {
    setLoading(true);
    roomApi
      .getRoomsPaginated({ pageNumber: 1, pageSize: FEATURED_ROOM_COUNT })
      .then((res) => setFeaturedRooms(res.rooms))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Admin đang đóng tin công khai: báo rõ để khách hiểu vì sao chưa thấy phòng, thay vì tưởng web lỗi. */}
      {!publicListingEnabled && (
        <div className="bg-indigo-50 border-b border-indigo-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-start gap-3 text-sm text-indigo-900">
            <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-indigo-600" />
            <p>
              <strong>{t('platform.listingClosedTitle')}</strong> {t('platform.listingClosedDesc')}
            </p>
          </div>
        </div>
      )}
      <Seo path="/" />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: `${SITE_URL}/favicon.png`,
          description: DEFAULT_SEO.description,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: SITE_URL,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/rooms?search={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50/70 to-slate-50 pt-12 pb-14 sm:pt-16 sm:pb-16">
        {/* Quầng sáng xanh nhạt phía sau tiêu đề */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -z-0 h-[28rem] w-[56rem] max-w-full -translate-x-1/2 rounded-full bg-sky-200/50 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-4 py-2 text-xs sm:text-sm font-semibold text-[#24557f] shadow-sm">
              <span aria-hidden>✨</span>
              <span>{t('home.heroBadge')}</span>
            </span>

            <h1 className="mt-7 max-w-5xl text-4xl sm:text-5xl lg:text-[64px] font-bold tracking-tight leading-[1.1] text-slate-900 font-heading text-balance">
              {t('home.heroTitlePrefix')} <span className="text-[#3f87c4]">{t('home.heroTitleHighlight')}</span>{' '}
              {t('home.heroTitleSuffix')}
            </h1>

            <p className="mt-5 text-lg sm:text-2xl text-slate-600">{t('home.heroSubtitle')}</p>

            {/* Hình thức thuê */}
            <div
              role="group"
              aria-label={t('home.termTabsLabel')}
              className="mt-7 grid w-full max-w-lg grid-cols-2 gap-1 rounded-full border border-slate-200/80 bg-white/90 p-1.5 shadow-sm"
            >
              {HERO_TERMS.map((term) => {
                const active = heroTerm === term.id;
                return (
                  <button
                    key={term.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleHeroTermChange(term.id)}
                    className={`flex items-center justify-center gap-2 rounded-full px-2 py-3 text-sm sm:text-lg font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f87c4] focus-visible:ring-offset-2 ${
                      active ? 'bg-[#3a7cb8] text-white shadow-md shadow-sky-800/20' : 'text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    <span aria-hidden>{term.emoji}</span>
                    <span>{t(term.labelKey)}</span>
                  </button>
                );
              })}
            </div>

            {/* Thanh tìm nhanh: khu vực + loại chỗ ở + khoảng giá */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex w-full max-w-5xl flex-col gap-1 rounded-3xl border border-slate-200/80 bg-white p-2 text-left shadow-xl shadow-sky-900/5 md:flex-row md:items-center md:rounded-full"
            >
              <HeroSelectField
                icon={MapPin}
                label={t('home.searchAreaLabel')}
                value={searchDistrict}
                onChange={setSearchDistrict}
              >
                <option value="">{t('roomFilterBar.districtAll')}</option>
                {facets?.locations.map((loc) => (
                  <optgroup key={loc.province} label={loc.province}>
                    {loc.districts.map((d) => (
                      <option key={`${loc.province}-${d.name}`} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </HeroSelectField>
              <span aria-hidden className="hidden h-10 w-px shrink-0 bg-slate-200 md:block" />
              <HeroSelectField
                icon={House}
                label={t('home.searchRoomTypeLabel')}
                value={searchRoomType}
                onChange={setSearchRoomType}
              >
                <option value="ALL">{t('home.searchRoomTypeAll')}</option>
                {facets?.roomTypes
                  .filter((rt) => isKnownRoomType(rt.type))
                  .map((rt) => (
                    <option key={rt.type} value={rt.type}>
                      {formatRoomTypeLabel(rt.type, t)}
                    </option>
                  ))}
              </HeroSelectField>
              <span aria-hidden className="hidden h-10 w-px shrink-0 bg-slate-200 md:block" />
              <HeroSelectField
                icon={CircleDollarSign}
                label={t(rentalTermType === 'LONG_TERM' ? 'home.searchPriceMonthLabel' : 'home.searchPriceDayLabel')}
                value={searchPrice}
                onChange={setSearchPrice}
              >
                <option value="ALL">{t('home.priceAll')}</option>
                {PRICE_BUCKETS[rentalTermType].map((b) => (
                  <option key={b.id} value={b.id}>
                    {t(b.labelKey)}
                  </option>
                ))}
              </HeroSelectField>
              <button
                type="submit"
                className="mt-1 flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#3a7cb8] px-9 py-4 text-base sm:text-lg font-bold text-white shadow-lg shadow-sky-800/20 transition-colors hover:bg-[#2f6aa0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f87c4] focus-visible:ring-offset-2 md:mt-0 md:ml-2"
              >
                <span aria-hidden>🔍</span>
                <span>{t('home.searchNow')}</span>
              </button>
            </form>

            {/* Gợi ý nhanh */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="text-sm text-slate-400">{t('home.quickSuggestLabel')}</span>
              {QUICK_SEARCHES.map((q) => (
                <Link
                  key={q.labelKey}
                  to={`/rooms?${new URLSearchParams(q.params).toString()}`}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-[#2f6aa0]"
                >
                  {t(q.labelKey)}
                </Link>
              ))}
              <Link
                to="/rooms?nearby=true"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t('home.nearbyButton')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Banner quảng cáo/khuyến mãi do admin quản lý */}
      <BannerSlider />

      {/* Hot Locations Horizontal Slider Section */}
      <HotLocationsSlider />

      {/* Recently Viewed — hoàn toàn từ localStorage (xem utils/recentlyViewed.ts), tự ẩn nếu
          chưa từng xem phòng nào. Đặt lên trước "Phòng nổi bật" vì đây là nội dung cá nhân hoá,
          có giá trị gợi nhớ cao hơn với người dùng quay lại. */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
                <History className="w-4 h-4" />
                <span>{t('home.recentlyViewedTag')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {t('home.recentlyViewedTitle')}
              </h2>
            </div>
            <Link
              to="/recently-viewed"
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
            >
              <span>{t('home.viewAllRooms')}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className={ROOM_GRID_CLASS}>
            {recentlyViewed.slice(0, HOME_SECTION_ROOM_COUNT).map(({ room }) => (
              <RoomCard key={room.id} room={room} priceTerm="SHORT_TERM" />
            ))}
          </div>
        </section>
      )}

      {/* Featured Rooms Section — ẩn hẳn cả tiêu đề (không chỉ lưới phòng) khi tải xong mà không
          có phòng nào, tránh hiện tiêu đề trơ trọi không có nội dung bên dưới. */}
      {(loading || featuredRooms.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
                <Building2 className="w-4 h-4" />
                <span>{t('home.featuredTag')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {t('home.featuredTitle')}
              </h2>
            </div>
            <Link
              to="/rooms"
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
            >
              <span>{t('home.viewAllRooms')}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <CardGridSkeleton count={5} gridClassName={ROOM_GRID_CLASS} />
          ) : (
            <RoomSlider rooms={featuredRooms} priceTerm="SHORT_TERM" />
          )}
        </section>
      )}

      {/* Nhà Ngắn Hạn / Nhà Dài Hạn — mỗi section fetch riêng theo rentalTermType, nút "Xem thêm"
          dẫn tới trang tìm phòng đã lọc sẵn đúng loại hình thuê tương ứng. */}
      <RentalTermSection type="SHORT_TERM" />
      <RentalTermSection type="LONG_TERM" />

      {/* Why Choose Pimi Feature Grid */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              {t('home.whyChooseTag')}
            </span>
            <h2 className="text-3xl font-black font-heading">
              {t('home.whyChooseTitle')}
            </h2>
            <p className="text-sm text-slate-400">
              {t('home.whyChooseSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/80 p-8 rounded-3xl border border-slate-700/80 space-y-4 hover:border-indigo-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">{t('home.feature1Title')}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t('home.feature1Desc')}
              </p>
            </div>

            <div className="bg-slate-800/80 p-8 rounded-3xl border border-slate-700/80 space-y-4 hover:border-emerald-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">{t('home.feature2Title')}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t('home.feature2Desc')}
              </p>
            </div>

            <div className="bg-slate-800/80 p-8 rounded-3xl border border-slate-700/80 space-y-4 hover:border-purple-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">{t('home.feature3Title')}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t('home.feature3Desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* News & Articles Horizontal Slider Section */}
      <NewsArticlesSlider />

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gradient-bg rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="space-y-3 max-w-xl z-10">
            <h2 className="text-2xl sm:text-3xl font-black font-heading">
              {t('home.ctaTitle')}
            </h2>
            <p className="text-indigo-100 text-sm leading-relaxed">
              {t('home.ctaDesc')}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 z-10">
            <a
              href={CONTACT_TEL_HREF}
              className="bg-white text-indigo-700 hover:bg-indigo-50 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-xl flex items-center gap-2 transition-transform hover:scale-105"
            >
              <PhoneCall className="w-4 h-4 text-indigo-600" />
              <span>{t('home.ctaCallHotline', { phone: CONTACT.phoneDisplay })}</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
