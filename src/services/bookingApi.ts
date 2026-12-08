import { axiosClient } from './axiosClient';

export interface Booking {
  id: string;
  status: 'PENDING_PAYMENT' | 'EXPIRED' | 'PAID' | 'CHECKED_IN' | 'PAYOUT_COMPLETED' | 'CANCELLED';
  roomName: string;
  amount: string | number;
  commissionPercent: string | number;
  commissionAmount: string | number;
  payoutAmount: string | number;
  qrPaymentCode: string;
  qrRawContent?: string;
  qrImageBase64?: string;
  expiresAt: string;
  paidAt?: string | null;
  checkedInAt?: string | null;
  payoutCompletedAt?: string | null;
  checkInDate?: string | null;
  checkOutDate?: string | null;
  rentRoomId: string;
  rentHouseId: string;
  refund?: BookingRefund | null;
  // Voucher đã áp dụng (null/0 nếu không dùng): `amount` là số khách phải trả sau giảm, `listAmount` là giá niêm yết.
  voucherCode?: string | null;
  listAmount?: string | number | null;
  discountAmount?: string | number;
  // Đơn đang chờ và được trả bằng thẻ quốc tế qua 9Pay.
  cardPaymentAvailable?: boolean;
  [key: string]: unknown;
}

// Khoảng ngày phòng đang bận — từ Booking ngắn hạn còn sống hoặc Contract dài hạn đang hiệu lực
// (xem RentRoomsService.getRoomAvailability phía backend). Dùng để tô xám ngày trong lịch chọn.
export type RefundStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

// Yêu cầu huỷ + hoàn tiền của đơn đã thanh toán. Mức hoàn trong `suggested*` chỉ là GỢI Ý theo chính sách —
// mức chính thức (`approved*`) do Pimi quyết định.
export interface BookingRefund {
  id?: string;
  status: RefundStatus;
  suggestedPolicy?: string;
  suggestedPercent?: number;
  suggestedAmount?: string | number;
  approvedPercent?: number | null;
  approvedAmount?: string | number | null;
  adminNote?: string | null;
  refundReference?: string | null;
  refundBankName?: string;
  refundAccountNumber?: string;
}

export interface CancelPreview {
  bookingId: string;
  status: Booking['status'];
  amount: number;
  checkInDate?: string | null;
  // IMMEDIATE: chưa thanh toán → huỷ ngay. REQUEST: đã thanh toán → gửi yêu cầu cho Pimi. null: không huỷ được.
  mode: 'IMMEDIATE' | 'REQUEST' | null;
  suggestion: { policy: string; percent: number; amount: number } | null;
  rules: Array<{ key: string; percent: number }>;
  // Đơn trả bằng thẻ: tiền hoàn về thẻ.
  paidByCard?: boolean;
}

export interface CancelBookingPayload {
  reason?: string;
  refundBankName?: string;
  refundAccountNumber?: string;
  refundAccountHolder?: string;
}

export interface BusyRange {
  start: string;
  end: string;
  // Ngày theo giờ Việt Nam (YYYY-MM-DD) của khoảng bận — đơn theo ngày chiếm các ĐÊM từ startDate tới trước endDate.
  startDate?: string;
  endDate?: string;
  mode?: 'DAILY' | 'HOURLY' | null;
  bufferMinutes?: number;
  source: 'booking' | 'contract' | 'external' | 'blocked';
}

export interface BookingQuote {
  amount: number;
  nights: number | null;
  hours: number | null;
  discountPercent: number;
  appliedTier: { minNights: number; discountPercent: number } | null;
  mode: 'DAILY' | 'HOURLY';
  // Mốc nhận/trả phòng thật (ISO) mà đơn sẽ lưu.
  checkInAt: string;
  checkOutAt: string;
  unitPrice: number;
  cappedByDailyPrice: boolean;
  // Giá từng đêm — chỉ có khi ít nhất 1 đêm dùng giá riêng của chủ nhà (giá không đều giữa các đêm).
  nightPrices?: { date: string; price: number }[];
  // `amount` đã trừ voucher (số khách trả); `listAmount` là giá trước voucher.
  listAmount: number;
  discountAmount: number;
  voucher: { code: string; title: string | null; funder: 'PLATFORM' | 'OWNER'; discountType: 'FIXED' | 'PERCENT'; discountValue: number } | null;
}

// Lựa chọn thời gian thuê gửi cho báo giá/đặt phòng: DAILY gửi 2 ngày (YYYY-MM-DD, giờ nhận/trả theo phòng),
// HOURLY gửi giờ bắt đầu (ISO) + số giờ.
export interface BookingTimePayload {
  mode: 'DAILY' | 'HOURLY';
  checkInDate: string;
  checkOutDate?: string;
  hours?: number;
  voucherCode?: string;
}

export const bookingApi = {
  createBooking: (rentRoomId: string, time: BookingTimePayload) => {
    // choosePaymentLater: chưa tạo giao dịch nào, trang thanh toán cho khách chọn phương thức trước.
    return axiosClient.post('/v1/bookings', { rentRoomId, ...time, choosePaymentLater: true });
  },

  getQuote: (rentRoomId: string, time: BookingTimePayload) => {
    return axiosClient.post('/v1/bookings/quote', { rentRoomId, ...time });
  },

  // Voucher công khai khách có thể áp dụng cho phòng này (màn thanh toán) — không trả mã của voucher riêng.
  getPublicVouchers: (roomId: string) => {
    return axiosClient.get(`/v1/public-vouchers/rooms/${roomId}`);
  },

  getAvailability: (roomId: string) => {
    return axiosClient.get(`/v1/rent-rooms/public/${roomId}/availability`);
  },

  // Giá riêng theo đêm do chủ nhà đặt (chỉ các đêm khác giá ngày mặc định), từ hôm nay trở đi: [{ date: 'YYYY-MM-DD', price }].
  getDayPrices: (roomId: string) => {
    return axiosClient.get(`/v1/rent-rooms/public/${roomId}/day-prices`);
  },

  getOne: (id: string) => {
    return axiosClient.get(`/v1/bookings/${id}`);
  },

  // Khách chọn chuyển khoản: tạo QR (nếu chưa có) và trả về đơn.
  createBankTransfer: (id: string) => {
    return axiosClient.post(`/v1/bookings/${id}/bank-transfer`);
  },

  // Link trang nhập thẻ của 9Pay cho đơn đang chờ thanh toán.
  createCardPayment: (id: string) => {
    return axiosClient.post(`/v1/bookings/${id}/card-payment`);
  },

  // Xác nhận kết quả 9Pay gắn trên link trả về (không cần đăng nhập).
  confirmCardReturn: (result: string, checksum: string) => {
    return axiosClient.post('/v1/payments/webhook/9pay/return', { result, checksum });
  },

  getCancelPreview: (id: string) => {
    return axiosClient.get(`/v1/bookings/${id}/cancel-preview`);
  },

  cancel: (id: string, payload: CancelBookingPayload) => {
    return axiosClient.post(`/v1/bookings/${id}/cancel`, payload);
  },

  getTenantBookings: (params?: { status?: string; pageNumber?: number; pageSize?: number }) => {
    return axiosClient.get('/v1/bookings/tenant', { params });
  },
};

export interface PublicVoucher {
  code: string;
  title: string | null;
  funder: 'PLATFORM' | 'OWNER';
  discountType: 'FIXED' | 'PERCENT';
  discountValue: number;
  maxDiscountAmount: number | null;
  startsAt: string | null;
  endsAt: string | null;
  maxUsesPerUser: number;
  /** null = không giới hạn tổng lượt. */
  remainingUses: number | null;
}
