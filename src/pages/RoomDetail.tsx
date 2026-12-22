import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Room } from '@/types';
import { roomApi } from '@/services/roomApi';
import { appointmentApi, Appointment } from '@/services/appointmentApi';
import { collaboratorApi, HouseCollaborator } from '@/services/collaboratorApi';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { recentlyViewedApi } from '@/utils/recentlyViewed';
import { RoomReviews } from '@/components/room/RoomReviews';
import { ReportRoomButton } from '@/components/room/ReportRoomButton';
import { RoomCard } from '@/components/common/RoomCard';
import { ContactCollaboratorModal } from '@/components/common/ContactCollaboratorModal';
import { ShortTermBookingModal } from '@/components/booking/ShortTermBookingModal';
import { ShortTermFeeList } from '@/components/booking/ShortTermFeeList';
import { ViewingSlotPicker, ViewingSlotSelection } from '@/components/appointment/ViewingSlotPicker';
import { ViewingBookingForm, ViewingBookingFormValues } from '@/components/appointment/ViewingBookingForm';
import { ViewingConfirmationPanel } from '@/components/appointment/ViewingConfirmationPanel';
import { MapPin, Maximize2, Users, ShieldCheck, CalendarCheck, CheckCircle2, Building2, ChevronLeft, Share2, Heart, ArrowRight, Clock, AlertCircle, Receipt, Wallet, Users2, Globe2 } from 'lucide-react';
import { formatDateKey } from '@/utils/comingSoon';
import { VietMapViewer } from '@/components/common/VietMapViewer';
import { useToast } from '@/context/ToastContext';
import { RoomDetailSkeleton } from '@/components/ui/Skeleton';
import { getApiErrorMessage } from '@/utils/apiError';
import { Seo } from '@/components/common/Seo';
import { JsonLd } from '@/components/common/JsonLd';
import { absoluteUrl } from '@/config/seo';
import { formatVnd } from '@/utils/money';
import { formatMoney } from '@/utils/money';
import { formatPriceUnit, getRoomPriceDisplay, hasRoomPriceForTerm, resolveRoomPriceTerm, RoomPriceTerm } from '@/utils/roomPrice';
import { HOURLY_RENTAL_ENABLED } from '@/config/features';
import { ROOM_GRID_CLASS } from '@/components/common/roomGrid';

export const RoomDetail: React.FC = () => {
  const { t } = useTranslation();
  const { id, groupId } = useParams<{ id?: string; groupId?: string }>();
  const isGroupView = !!groupId;
  const targetId = groupId || id;
  const navigate = useNavigate();
  // Loại hình người dùng đang tìm (RoomCard gắn ?term= vào link chi tiết) — quyết định giá + đơn vị hiển thị và luồng đặt.
  const [searchParams] = useSearchParams();
  const termParam: RoomPriceTerm | null =
    searchParams.get('term') === 'LONG_TERM' || searchParams.get('term') === 'SHORT_TERM'
      ? (searchParams.get('term') as RoomPriceTerm)
      : null;
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [room, setRoom] = useState<Room | null>(null);
  const [similarRooms, setSimilarRooms] = useState<Room[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
  const [collaborators, setCollaborators] = useState<HouseCollaborator[]>([]);
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false);

  // Đặt phòng ngắn hạn: bấm "Đặt phòng & Thanh toán" mở modal chọn thời gian (ShortTermBookingModal tự quản lý chọn ngày/giờ,
  // báo giá, lịch bận và tạo đơn) — không còn khối chọn thời gian nằm trong trang.
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Luồng đặt lịch xem nhà tự chọn (thay hẳn nút bấm đơn cũ) — modal 3 bước: chọn slot trên lịch
  // trống của TOÀ NHÀ (không phải riêng phòng) → điền form bắt buộc (SĐT/email/...) → xem panel
  // xác nhận. 'closed' = không có modal nào đang mở. pendingSlotSelection sống giữa bước 1 và 2;
  // confirmedAppointment sống ở bước 3 (chính là response đầy đủ của POST /v1/appointments, đủ
  // dữ liệu cho panel xác nhận, không cần gọi thêm request).
  const [viewingModalStep, setViewingModalStep] = useState<'closed' | 'slot' | 'form' | 'confirmation'>('closed');
  const [pendingSlotSelection, setPendingSlotSelection] = useState<ViewingSlotSelection | null>(null);
  const [viewingSubmitting, setViewingSubmitting] = useState(false);
  const [viewingFormError, setViewingFormError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  const fetchActiveAppointment = async (currentRoom: Room | null) => {
    if (!isAuthenticated || !targetId || !currentRoom) return;
    try {
      const res: any = await appointmentApi.getTenantAppointments();
      const list: Appointment[] = res.data?.data || res.data || (Array.isArray(res) ? res : []);
      const found = list.find((app) => {
        const matchesRoom = currentRoom.roomGroupId
          ? app.rentRoom?.roomGroupId === currentRoom.roomGroupId
          : app.rentRoomId === targetId;
        // PENDING_APPROVAL — đặt vào khung giờ mặc định (nhà chưa cấu hình giờ mở cửa), đang chờ
        // chủ nhà duyệt — CŨNG phải chặn đặt lại/hiện đúng trạng thái "đang chờ" như PENDING_OWNER,
        // khác CONFIRMED (cố tình không chặn, xem comment ở handleRequestViewing()).
        return (
          matchesRoom &&
          ['PENDING_OWNER', 'PENDING_APPROVAL', 'OWNER_OFFERED_TIMES', 'USER_ACCEPTED'].includes(app.status)
        );
      });
      setActiveAppointment(found || null);
    } catch (err) {
      console.warn('Failed to fetch tenant appointment:', err);
    }
  };

  useEffect(() => {
    if (targetId) {
      window.scrollTo(0, 0);
      setLoading(true);
      // RoomDetail được React Router tái sử dụng NGUYÊN component instance khi điều hướng qua 1 phòng khác bằng
      // client-side nav (vd bấm "similar rooms") — đóng modal đặt phòng của phòng cũ (modal dựng state riêng mỗi lần mở).
      setShowBookingModal(false);
      const fetchDetail = isGroupView
        ? roomApi.getRoomGroupById(targetId, termParam ?? undefined)
        : roomApi.getRoomById(targetId);
      fetchDetail
        .then((data) => {
          setRoom(data);
          setActiveImageIndex(0);
          fetchActiveAppointment(data);
          if (data) {
            recentlyViewedApi.add(data);
          }
          if (data?.houseId) {
            collaboratorApi
              .getHouseCollaborators(data.houseId)
              .then((res: any) => setCollaborators(res?.data || res || []))
              .catch(() => setCollaborators([]));
          }
        })
        .finally(() => setLoading(false));

      // Phòng gợi ý cùng loại hình với phòng đang xem (mặc định ngắn hạn như danh sách gốc) để giá/đơn vị khớp.
      roomApi.getRooms({ rentalTermType: termParam ?? 'SHORT_TERM' }).then((all) => {
        // Grouped listings are keyed by roomGroupId (the representative room's
        // own id != the group's id), so exclude by group id when applicable —
        // otherwise the current group could show up in its own recommendations.
        setSimilarRooms(
          all.filter((r) => (r.roomGroupId ? r.roomGroupId !== targetId : r.id !== targetId)).slice(0, 5)
        );
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, isGroupView, isAuthenticated, termParam]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RoomDetailSkeleton />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 font-heading">{t('roomDetail.notFoundTitle')}</h2>
        <p className="text-sm text-slate-500">{t('roomDetail.notFoundDesc')}</p>
        <Link to="/rooms" className="text-indigo-600 font-bold text-sm hover:underline">
          {t('roomDetail.backToList')}
        </Link>
      </div>
    );
  }

  const formatPrice = (price: number) => formatVnd(price);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.info(t('roomDetail.toastLinkCopied'));
  };

  // Mở bước 1 (chọn slot) của luồng đặt lịch xem nhà tự chọn — thay cho việc tạo lịch hẹn ngay
  // (hành vi cũ). activeAppointment ở đây khớp lịch hẹn LEGACY (PENDING_OWNER/OWNER_OFFERED_TIMES/
  // USER_ACCEPTED) + PENDING_APPROVAL (luồng mới, đặt vào khung giờ mặc định — đang chờ chủ nhà
  // duyệt, xem filter trong fetchActiveAppointment) — cố tình KHÔNG mở rộng để khớp cả CONFIRMED,
  // vì sản phẩm cho phép đặt nhiều lần/nhiều khung giờ khác nhau không giới hạn ở luồng mới (chỉ
  // chặn trùng slot ở phía server khi cùng 1 slot, không chặn đặt thêm slot khác).
  const handleRequestViewing = () => {
    if (!isAuthenticated) {
      toast.warning(t('roomDetail.toastNeedLogin'));
      navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
      return;
    }

    if (activeAppointment) {
      if (activeAppointment.status === 'OWNER_OFFERED_TIMES' || activeAppointment.status === 'USER_ACCEPTED') {
        navigate('/appointments');
      }
      return;
    }

    if (!room.houseId) {
      // Không nên xảy ra với dữ liệu thật (mọi phòng đều thuộc 1 toà nhà) — chặn sớm thay vì mở
      // modal rồi lộ lỗi tải lưới lịch trống khó hiểu hơn.
      toast.error(t('errors.generic'));
      return;
    }

    setViewingFormError(null);
    setViewingModalStep('slot');
  };

  const handleViewingSlotNext = (selection: ViewingSlotSelection) => {
    setPendingSlotSelection(selection);
    setViewingModalStep('form');
  };

  const handleViewingFormBack = () => {
    setViewingModalStep('slot');
  };

  const handleCloseViewingModal = () => {
    setViewingModalStep('closed');
    setPendingSlotSelection(null);
    setConfirmedAppointment(null);
    setViewingFormError(null);
  };

  const handleViewingFormSubmit = async (values: ViewingBookingFormValues) => {
    if (!pendingSlotSelection || !room) return;

    setViewingSubmitting(true);
    setViewingFormError(null);
    try {
      const res: any = await appointmentApi.createAppointment({
        ...(room.roomGroupId ? { roomGroupId: room.roomGroupId } : { rentRoomId: room.id }),
        note: values.note,
        viewingDate: pendingSlotSelection.viewingDate,
        startMinute: pendingSlotSelection.startMinute,
        slotCount: pendingSlotSelection.slotCount,
        viewerType: values.viewerType,
        contactPhone: values.contactPhone,
        contactEmail: values.contactEmail,
        expectedOccupantsCount: values.expectedOccupantsCount,
        expectedOccupantName: values.expectedOccupantName,
      });
      const created: Appointment = res?.data || res;
      setConfirmedAppointment(created);
      setViewingModalStep('confirmation');
      // Cập nhật activeAppointment/nút hành động chính ở nền — không chặn hiển thị panel xác
      // nhận, và cố tình không await (lỗi ở đây không nên làm hỏng trải nghiệm vừa đặt thành công).
      fetchActiveAppointment(room);
    } catch (err: any) {
      setViewingFormError(getApiErrorMessage(err));
    } finally {
      setViewingSubmitting(false);
    }
  };

  // Ngắn hạn = thanh toán QR trong app ngay; dài hạn = đặt lịch xem phòng như cũ.
  // Cả 2 loại đều có thể "Liên hệ cộng tác viên" (ẩn nếu chưa có ai được gán cho toà nhà).
  // Chỉ vào luồng đặt + thanh toán ngay khi đang xem phòng theo loại ngắn hạn — phòng "cả hai" có đủ 2 giá mà đang tìm dài hạn
  // thì hiện giá thuê tháng + đặt lịch xem phòng.
  // Phòng "sắp trống" chỉ nhận đặt lịch xem (backend từ chối đặt ngắn hạn) nên luôn xem theo giá thuê tháng.
  const viewTerm: RoomPriceTerm =
    room.expectedAvailableDate && hasRoomPriceForTerm(room, 'LONG_TERM')
      ? 'LONG_TERM'
      : resolveRoomPriceTerm(room, termParam);
  const viewDisplay = getRoomPriceDisplay(room, viewTerm);
  const otherTerm: RoomPriceTerm = viewTerm === 'SHORT_TERM' ? 'LONG_TERM' : 'SHORT_TERM';
  const otherDisplay = getRoomPriceDisplay(room, otherTerm);
  const termLabel = (term: RoomPriceTerm) => t(term === 'SHORT_TERM' ? 'roomDetail.shortTermPrice' : 'roomDetail.longTermPrice');
  const canBookShortTerm =
    (room.rentalTermType === 'SHORT_TERM' || room.rentalTermType === 'BOTH') &&
    hasRoomPriceForTerm(room, 'SHORT_TERM') &&
    viewTerm === 'SHORT_TERM' &&
    !room.expectedAvailableDate;
  // Xem thuê tháng: phòng đang có khách mà chưa mở "sắp trống" (mở từ link/yêu thích) thì không nói là "trống".
  const notVacant =
    viewTerm === 'LONG_TERM' &&
    (isGroupView && room.availableCount !== undefined
      ? room.availableCount === 0
      : room.status === 'OCCUPIED' || room.status === 'MAINTENANCE');
  const hasCollaborators = collaborators.length > 0;

  const handleBookAndPay = () => {
    if (!isAuthenticated) {
      toast.warning(t('roomDetail.toastNeedLogin'));
      navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
      return;
    }
    setShowBookingModal(true);
  };

  const handleBooked = (bookingId: string) => {
    setShowBookingModal(false);
    navigate(`/payment/${bookingId}`);
  };

  const detailPath = isGroupView ? `/room-groups/${targetId}` : `/rooms/${targetId}`;
  // Đường dẫn quay lại sau đăng nhập giữ loại hình đang xem (detailPath riêng cho SEO/canonical, không kèm ?term=).
  // Giữ cả ngày khách đã tìm (?checkIn/checkOut) để sau đăng nhập lịch đặt phòng vẫn chọn sẵn ngày; mã hoá khi đưa vào ?redirect=
  // (nếu không dấu & cắt mất các tham số phía sau).
  const redirectParams = new URLSearchParams();
  if (termParam) redirectParams.set('term', termParam);
  const stayIn = searchParams.get('checkIn');
  const stayOut = searchParams.get('checkOut');
  if (stayIn && /^\d{4}-\d{2}-\d{2}$/.test(stayIn)) {
    redirectParams.set('checkIn', stayIn);
    if (stayOut && /^\d{4}-\d{2}-\d{2}$/.test(stayOut)) redirectParams.set('checkOut', stayOut);
  }
  const redirectQuery = redirectParams.toString();
  const redirectPath = redirectQuery ? `${detailPath}?${redirectQuery}` : detailPath;
  const effectivePrice =
    room.price || room.shortTermDayPrice || (HOURLY_RENTAL_ENABLED ? room.shortTermHourPrice : 0) || room.shortTermPrice || 0;
  const roomSeoDescription = (room.description || '').replace(/\s+/g, ' ').trim().slice(0, 160) ||
    t('seo.roomDetailFallbackDescription', { name: room.name, address: room.address });

  // Nút hành động chính (giống hệt logic trong sidebar gốc) — dùng lại nguyên khối này ở cả
  // sidebar (>= lg) lẫn thanh CTA sticky mobile (< lg) để KHÔNG tạo ra 2 nguồn sự thật cho
  // cùng 1 hành vi (đặt & thanh toán / đặt lịch xem phòng / trạng thái lịch hẹn hiện tại).
  const primaryActionButton = canBookShortTerm ? (
    <button
      onClick={handleBookAndPay}
      className="w-full py-4 rounded-2xl gradient-bg text-white font-bold text-sm shadow-xl shadow-indigo-500/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
    >
      <Wallet className="w-5 h-5" />
      <span>{t('roomDetail.bookAndPayButton')}</span>
    </button>
  ) : activeAppointment ? (
    activeAppointment.status === 'PENDING_OWNER' ? (
      <div className="w-full py-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed text-center px-3">
        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
        <span>{t('roomDetail.statusPending')}</span>
      </div>
    ) : /* Khung giờ mặc định (nhà chưa cấu hình giờ mở cửa) — đang chờ chủ nhà duyệt, KHÔNG
           được rơi vào nhánh "statusConfirmed" bên dưới (sẽ báo sai là đã xác nhận). */
    activeAppointment.status === 'PENDING_APPROVAL' ? (
      <div className="w-full py-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed text-center px-3">
        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
        <span>{t('roomDetail.statusPendingApproval')}</span>
      </div>
    ) : activeAppointment.status === 'OWNER_OFFERED_TIMES' ? (
      <button
        onClick={() => navigate('/appointments')}
        className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 text-center px-3"
      >
        <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
        <span>{t('roomDetail.statusOffered')}</span>
      </button>
    ) : (
      <button
        onClick={() => navigate('/appointments')}
        className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-center px-3"
      >
        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
        <span>{t('roomDetail.statusConfirmed')}</span>
      </button>
    )
  ) : (
    <button
      onClick={handleRequestViewing}
      className="w-full py-4 rounded-2xl gradient-bg text-white font-bold text-sm shadow-xl shadow-indigo-500/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
    >
      <CalendarCheck className="w-5 h-5" />
      <span>{t('roomDetail.requestViewingButton')}</span>
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:pb-8 space-y-10">
      <Seo
        title={`${room.name} - ${room.address}`}
        description={roomSeoDescription}
        path={detailPath}
        image={room.images?.[0]}
        type="article"
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: room.name,
          description: roomSeoDescription,
          image: room.images?.length ? room.images : undefined,
          brand: { '@type': 'Organization', name: room.houseName },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'VND',
            price: effectivePrice || undefined,
            availability: ['EMPTY', 'OPEN'].includes(room.status as string) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url: absoluteUrl(detailPath),
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t('navbar.home'), item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: t('roomList.title'), item: absoluteUrl('/rooms') },
            { '@type': 'ListItem', position: 3, name: room.name, item: absoluteUrl(detailPath) },
          ],
        }}
      />

      {/* Back link & actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/rooms"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t('roomDetail.backLink')}</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">{t('roomDetail.share')}</span>
          </button>
          <button
            onClick={async () => {
              if (!isAuthenticated) {
                toast.warning(t('roomDetail.toastNeedLogin'));
                navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
                return;
              }
              try {
                const nowFavorited = await toggleFavorite(room.id);
                toast.success(nowFavorited ? t('roomDetail.toastSaved') : t('roomDetail.toastUnsaved'));
              } catch (err) {
                toast.error(getApiErrorMessage(err));
              }
            }}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              isFavorited(room.id) ? 'bg-rose-50 text-rose-600 border border-rose-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorited(room.id) ? 'fill-rose-600' : ''}`} />
            <span className="hidden sm:inline">{isFavorited(room.id) ? t('roomDetail.savedLabel') : t('roomDetail.saveRoom')}</span>
          </button>
          {/* Tố cáo phòng — ngang hàng cùng Chia sẻ / Lưu phòng. Bất kỳ khách đã đăng nhập nào
              cũng gửi được, không cần từng thuê phòng (khác RoomReviews bên dưới). */}
          <ReportRoomButton
            roomId={room.id}
            roomName={room.name}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          />
        </div>
      </div>

      {/* Main Grid: Left Gallery + Right Landlord Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Gallery & Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Photo Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-200">
              <img
                src={room.images[activeImageIndex] || room.images[0]}
                alt={room.name}
                // Ảnh chính là nội dung LCP của trang chi tiết phòng — tải ngay + ưu tiên cao,
                // KHÔNG lazy (khác các ảnh thumbnail bên dưới).
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
              {room.expectedAvailableDate ? (
                <div className="absolute top-4 left-4 bg-sky-600/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1 shadow-md">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t('roomDetail.comingSoon', { date: formatDateKey(room.expectedAvailableDate) })}</span>
                </div>
              ) : notVacant ? (
                <div className="absolute top-4 left-4 bg-slate-700/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1 shadow-md">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t('roomDetail.notVacant')}</span>
                </div>
              ) : (
                <div className="absolute top-4 left-4 bg-emerald-500/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1 shadow-md">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {isGroupView && room.availableCount !== undefined
                      ? t('roomDetail.availableCount', { count: room.availableCount })
                      : t('roomDetail.roomAvailable')}
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail Selector */}
            {room.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {room.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      activeImageIndex === idx
                        ? 'border-indigo-600 scale-105 shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & House Info */}
          <div className="space-y-3 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest">
              <Building2 className="w-4 h-4" />
              <span>{room.houseName} • {room.district}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              {room.name}
            </h1>
            {isGroupView && (
              <p className="text-xs text-slate-500">
                {t('roomDetail.groupDescription', { count: room.availableCount ?? t('roomDetail.several'), houseName: room.houseName })}
              </p>
            )}
            <p className="flex items-center gap-1.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{room.address}, {room.district}, {room.city}</span>
            </p>
            {/* Chỉ hiện khi phòng CÓ nhận khách nước ngoài; không nhận thì ẩn. */}
            {room.acceptForeignTenants && (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                <Globe2 className="w-4 h-4 shrink-0" />
                <span>{t('roomCard.acceptsForeignTenants')}</span>
              </p>
            )}
          </div>

          {/* Giá gồm/chưa gồm dịch vụ + chi phí thêm, theo loại hình đang xem */}
          {(() => {
            const included =
              viewTerm === 'SHORT_TERM' ? room.shortTermPriceIncludesServices : room.longTermPriceIncludesServices;
            const note = viewTerm === 'SHORT_TERM' ? room.shortTermExtraCostsNote : room.longTermExtraCostsNote;
            const fees = viewTerm === 'SHORT_TERM' ? room.shortTermExtraFees || [] : [];
            if (typeof included !== 'boolean' && !note && fees.length === 0) return null;
            return (
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-1">
                {typeof included === 'boolean' && (
                  <p className="text-sm font-bold text-slate-800">
                    {included ? t('roomDetail.priceIncludesServices') : t('roomDetail.priceExcludesServices')}
                  </p>
                )}
                {fees.length > 0 && (
                  <>
                    <p className="text-xs font-semibold text-slate-600">{t('roomDetail.shortFeesLabel')}</p>
                    <ShortTermFeeList fees={fees} />
                  </>
                )}
                {note && (
                  <p className="text-xs text-slate-600 whitespace-pre-line">
                    <span className="font-semibold">{t('roomDetail.extraCostsLabel')}: </span>
                    {note}
                  </p>
                )}
              </div>
            );
          })()}

          {/* Key Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-3xl border border-slate-200/80">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-semibold block">
                {viewTerm === 'LONG_TERM' ? t('roomDetail.rentPrice') : termLabel('SHORT_TERM')}
              </span>
              <span className="text-lg font-black text-emerald-600 font-heading">
                {viewDisplay.amount !== undefined ? `${formatPrice(viewDisplay.amount)} ${formatPriceUnit(viewDisplay, t)}` : '-'}
              </span>
              {viewDisplay.secondary && (
                <span className="block text-sm font-bold text-emerald-700 font-heading">
                  {formatPrice(viewDisplay.secondary.amount)} / {t(viewDisplay.secondary.unitKey)}
                </span>
              )}
            </div>

            {otherDisplay.amount !== undefined ? (
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-semibold block">{termLabel(otherTerm)}</span>
                <span className="text-base font-bold text-amber-600 font-heading">
                  {formatPrice(otherDisplay.amount)} {formatPriceUnit(otherDisplay, t)}
                </span>
              </div>
            ) : (
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-semibold block">{t('roomDetail.deposit')}</span>
                <span className="text-sm font-bold text-slate-800">
                  {formatPrice(room.depositPrice)}
                </span>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-semibold block">{t('roomDetail.area')}</span>
              <span className="text-sm font-bold text-slate-800 flex items-center gap-1">
                <Maximize2 className="w-4 h-4 text-indigo-500" />
                {room.area} m²
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-semibold block">{t('roomDetail.minContractTerm')}</span>
              <span className="text-sm font-bold text-indigo-600">
                {room.minContractTermMonths
                  ? t('roomDetail.minContractMonths', { count: room.minContractTermMonths })
                  : t('roomDetail.minContractFlexible')}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-semibold block">{t('roomDetail.occupancy')}</span>
              <span className="text-sm font-bold text-slate-800 flex items-center gap-1">
                <Users className="w-4 h-4 text-indigo-500" />
                {t('roomCard.maxPeople', { count: room.maxPeople })}
              </span>
            </div>
          </div>

          {/* Amenities Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 font-heading">
              {t('roomDetail.amenitiesTitle')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {room.amenities.map((amt, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/60 text-xs font-bold text-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{amt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Services Section */}
          {room.services && room.services.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                {t('roomDetail.servicesTitle')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.services.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60"
                  >
                    <Receipt className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-slate-800">{svc.name}</p>
                      {/* Giá dịch vụ là phí hàng tháng: xem thuê theo ngày thì chỉ liệt kê tên. */}
                      {viewTerm === 'LONG_TERM' && (
                      <p className="text-xs text-emerald-600 font-semibold">
                        {svc.price !== undefined ? `${formatMoney(svc.price)} ${t('roomDetail.currency')}${
                          svc.pricingType === 'PER_PERSON'
                            ? t('roomDetail.perPersonSuffix')
                            : svc.pricingType === 'USAGE_BASED'
                              ? svc.unit
                                ? `/${svc.unit}`
                                : t('roomDetail.perUnitSuffix')
                              : t('roomDetail.perRoomSuffix')
                        }` : t('roomDetail.contactOwner')}
                      </p>
                      )}
                      {svc.note && <p className="text-[11px] text-slate-400 mt-0.5">{svc.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description Section */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 font-heading">
              {t('roomDetail.descriptionTitle')}
            </h3>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/50 p-5 rounded-2xl border border-slate-200/60">
              {room.description}
            </div>
          </div>

          {/* VietMap Map Section */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <VietMapViewer
              lat={room.latitude}
              lng={room.longitude}
              roomName={room.name}
              address={`${room.address}, ${room.district}, ${room.city}`}
              height="320px"
            />
          </div>

        </div>

        {/* Right Sticky Sidebar: Landlord Card & Action Buttons */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl shadow-xl border border-slate-200/90 sticky top-28 space-y-6">
            
            {/* Price Box */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-1">
              <span className="text-xs text-slate-400 font-semibold">{t('roomDetail.listedPrice')}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-emerald-400 font-heading">
                  {viewDisplay.amount !== undefined ? formatPrice(viewDisplay.amount) : '-'}
                </span>
                <span className="text-xs text-slate-300">{formatPriceUnit(viewDisplay, t)}</span>
              </div>
              {viewDisplay.secondary && (
                <p className="text-sm font-bold text-emerald-300">
                  {formatPrice(viewDisplay.secondary.amount)} <span className="text-xs font-normal text-slate-300">/ {t(viewDisplay.secondary.unitKey)}</span>
                </p>
              )}
            </div>

            {/* Direct Primary Actions */}
            <div className="space-y-3">
              {primaryActionButton}
              {room.expectedAvailableDate && !canBookShortTerm && (
                <p className="text-[11px] leading-relaxed text-sky-700 bg-sky-50 border border-sky-100 rounded-xl px-3 py-2">
                  {t('roomDetail.comingSoonNote')}
                </p>
              )}

              {hasCollaborators && (
                <button
                  onClick={() => setShowCollaboratorModal(true)}
                  className="w-full py-3.5 rounded-2xl bg-amber-50 text-amber-700 hover:bg-amber-100 font-bold text-sm border border-amber-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Users2 className="w-4 h-4 text-amber-600" />
                  <span>{t('roomDetail.contactCollaboratorButton')}</span>
                </button>
              )}
            </div>

            {/* Trust Assurance Notes */}
            <div className="space-y-2 pt-2 border-t border-slate-200 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t('roomDetail.trustNote1')}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t('roomDetail.trustNote2')}</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Đánh giá sau khi ở — công khai, chỉ RENT_USER từng thuê phòng này mới viết được */}
      <RoomReviews roomId={room.id} />

      {/* Similar Rooms Recommendation */}
      {similarRooms.length > 0 && (
        <section className="pt-10 border-t border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 font-heading">
              {t('roomDetail.similarRoomsTitle')}
            </h2>
            <Link
              to="/rooms"
              className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <span>{t('roomDetail.exploreMore')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className={ROOM_GRID_CLASS}>
            {similarRooms.map((r) => (
              <RoomCard key={r.id} room={r} priceTerm={termParam ?? 'SHORT_TERM'} />
            ))}
          </div>
        </section>
      )}

      {showBookingModal && canBookShortTerm && (
        <ShortTermBookingModal room={room} onClose={() => setShowBookingModal(false)} onBooked={handleBooked} />
      )}

      {showCollaboratorModal && (
        <ContactCollaboratorModal
          collaborators={collaborators}
          onClose={() => setShowCollaboratorModal(false)}
        />
      )}

      {/* Đặt lịch xem nhà tự chọn — modal 3 bước, xem handleRequestViewing/handleViewingSlotNext/
          handleViewingFormSubmit. Lịch trống scope theo TOÀ NHÀ (room.houseId), không phải riêng
          phòng — đúng thiết kế (chủ nhà cấu hình 1 lịch dùng chung cho cả toà nhà). */}
      {viewingModalStep === 'slot' && room.houseId && (
        <ViewingSlotPicker
          rentHouseId={room.houseId}
          onNext={handleViewingSlotNext}
          onClose={handleCloseViewingModal}
        />
      )}

      {viewingModalStep === 'form' && (
        <ViewingBookingForm
          submitting={viewingSubmitting}
          serverError={viewingFormError}
          defaultContactPhone={user?.phoneNumber}
          defaultContactEmail={user?.email}
          defaultOccupantName={user?.fullName}
          onBack={handleViewingFormBack}
          onClose={handleCloseViewingModal}
          onSubmit={handleViewingFormSubmit}
        />
      )}

      {viewingModalStep === 'confirmation' && confirmedAppointment && (
        <ViewingConfirmationPanel appointment={confirmedAppointment} onClose={handleCloseViewingModal} />
      )}

      {/* Sticky mobile CTA — dưới lg, sidebar gốc (giá + nút hành động) nằm sau toàn bộ
          gallery/thông số/tiện ích/mô tả/bản đồ trong DOM khi xếp chồng 1 cột, nên người
          dùng phải cuộn rất xa mới thấy nút hành động chính. Thanh này luôn hiện trên mobile
          bất kể vị trí cuộn (chấp nhận trùng với sidebar gốc khi đã cuộn tới đó) để tránh
          logic ẩn/hiện theo scroll phức tạp không cần thiết. Từ lg trở lên ẩn hẳn — sidebar
          sticky gốc đã đủ tốt. */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-slate-200/80 shadow-[0_-8px_24px_-8px_rgba(15,23,42,0.15)] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <div className="shrink-0 leading-tight">
            <span className="block text-[10px] text-slate-500 font-semibold">{t('roomDetail.listedPrice')}</span>
            <span className="block text-base font-black text-emerald-600 font-heading whitespace-nowrap">
              {viewDisplay.amount !== undefined ? formatPrice(viewDisplay.amount) : '-'}{' '}
              <span className="text-[10px] font-semibold text-slate-500">{formatPriceUnit(viewDisplay, t)}</span>
            </span>
          </div>
          <div className="flex-1 min-w-0">{primaryActionButton}</div>
        </div>
      </div>
    </div>
  );
};
