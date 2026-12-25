import { priceBucketToMinMax } from '@/utils/priceRanges';
import { Room } from '@/types';
import { axiosClient } from './axiosClient';

// Helper to map backend RentRoom model to user app Room interface — cũng dùng lại ở
// favoriteApi.ts (danh sách phòng yêu thích trả về đúng shape RentRoom này).
export const mapBackendRoomToRoom = (item: any): Room => {
  const house = item.rentHouse || {};

  const images = (item.images || [])
    .map((img: any) => img.image?.link || img.link)
    .filter(Boolean);
  // Song song với `images` — cùng nguồn, chỉ khác ưu tiên `thumbnailLink` trước (ảnh cũ upload
  // trước khi có tính năng resize tự động không có field này, rơi về ảnh gốc).
  const imageThumbnails = (item.images || [])
    .map((img: any) => img.image?.thumbnailLink || img.image?.link || img.link)
    .filter(Boolean);

  const amenities = (item.roomFurniture || [])
    .map((f: any) => f.name || f.furniture?.name)
    .filter(Boolean);

  const services = (item.usedServices || []).map((s: any) => ({
    id: s.id,
    name: s.name,
    price: s.price !== undefined && s.price !== null ? Number(s.price) : undefined,
    note: s.note || undefined,
    pricingType: s.pricingType || undefined,
    unit: s.unit || undefined,
  }));

  const priceNum = Number(item.price || house.defaultPrice || 0);
  const areaNum = Number(item.roomArea || 0);

  return {
    id: item.id,
    name: item.name || house.name || 'Phòng trọ',
    houseName: house.name || 'Nhà trọ',
    houseId: item.rentHouseId || house.id,
    price: priceNum,
    depositPrice: priceNum, // Default deposit to 1 month price if unspecified
    area: areaNum,
    roomFloor: item.roomFloor || 1,
    maxPeople: house.maxPeoplePerRoom || 2,
    status: item.status || 'EMPTY',
    roomType: item.type || 'ONE_BEDROOM',
    // Toà nhà chưa nhập địa chỉ thì để trống — không tự điền khu vực, tránh hiện sai vị trí.
    address: house.address || '',
    district: house.district || '',
    city: house.city || '',
    images: images.length > 0 ? images : [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
    ],
    imageThumbnails: imageThumbnails.length > 0 ? imageThumbnails : (images.length > 0 ? images : [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
    ]),
    // Phòng chưa khai tiện ích thì để trống — không tự điền, khách sẽ tưởng phòng có thật.
    amenities,
    description: `Phòng thuộc ${house.name || 'nhà trọ'}${house.address ? `, địa chỉ ${house.address}` : ''}. Diện tích ${areaNum}m², vị trí thoáng mát, an ninh tốt.`,
    latitude: house.lat !== undefined && house.lat !== null ? Number(house.lat) : undefined,
    longitude: house.long !== undefined && house.long !== null ? Number(house.long) : undefined,
    hasMezzanine: !!item.hasMezzanine,
    isFeatured: true,
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt,
    infoUpdatedAt: item.infoUpdatedAt,
    services,
    roomGroupId: item.roomGroupId || null,
    availableCount: item.availableCount,
    // Backend chỉ trả ngày này khi đang trong cửa sổ hiện "sắp trống" của phòng đang có khách.
    expectedAvailableDate:
      item.status === 'OCCUPIED' && item.expectedAvailableDate ? String(item.expectedAvailableDate).slice(0, 10) : undefined,
    distanceInKm: item.distanceInKm !== undefined && item.distanceInKm !== null ? Number(item.distanceInKm) : undefined,
    isRecommended: item.isRecommended !== undefined ? !!item.isRecommended : false,
    acceptForeignTenants: !!house.acceptForeignTenants,
    rentalTermType: house.rentalTermType || item.rentalTermType || 'SHORT_TERM',
    shortTermPrice: item.shortTermPrice !== undefined && item.shortTermPrice !== null ? Number(item.shortTermPrice) : undefined,
    shortTermPriceUnit: item.shortTermPriceUnit || undefined,
    shortTermDurationValue: item.shortTermDurationValue ? Number(item.shortTermDurationValue) : 1,
    shortTermDayPrice: item.shortTermDayPrice !== undefined && item.shortTermDayPrice !== null ? Number(item.shortTermDayPrice) : undefined,
    shortTermHourPrice: item.shortTermHourPrice !== undefined && item.shortTermHourPrice !== null ? Number(item.shortTermHourPrice) : undefined,
    checkInMinute: item.checkInMinute ?? undefined,
    checkOutMinute: item.checkOutMinute ?? undefined,
    hourlyMinHours: item.hourlyMinHours ?? undefined,
    hourlyMaxHours: item.hourlyMaxHours ?? undefined,
    hourlyOpenMinute: item.hourlyOpenMinute ?? null,
    hourlyCloseMinute: item.hourlyCloseMinute ?? null,
    bufferMinutes: item.bufferMinutes ?? undefined,
    longTermPriceUnit: item.longTermPriceUnit || 'PER_MONTH',
    longTermDurationValue: item.longTermDurationValue ? Number(item.longTermDurationValue) : 1,
    minContractTermMonths: item.minContractTermMonths ? Number(item.minContractTermMonths) : undefined,
    // Chỉ nói "đã bao gồm" khi chủ nhà thật sự tick; không tick không có nghĩa là đã khai "chưa gồm".
    shortTermPriceIncludesServices: house.shortTermPriceIncludesServices === true ? true : null,
    // Phòng không ghi phụ phí riêng thì dùng ghi chú chung của toà nhà.
    shortTermExtraCostsNote: item.shortTermExtraCostsNote || house.shortTermExtraCostsNote || undefined,
    shortTermExtraFees: Array.isArray(item.shortTermExtraFees) ? item.shortTermExtraFees : [],
    longTermPriceIncludesServices: item.longTermPriceIncludesServices ?? null,
    longTermExtraCostsNote: item.longTermExtraCostsNote || undefined,
  };
};

// Kết quả GET /rent-rooms/public/search-facets — chỉ gồm các lựa chọn CÓ phòng thật đang công khai
// (theo loại hình ngắn/dài hạn) nên không bao giờ gợi ý 1 khu vực/loại phòng/tiện ích ra 0 kết quả.
// `province` là cột `county` của toà nhà (tỉnh/thành), `districts[].name` là cột `city` (quận/huyện).
export interface SearchFacetDistrict {
  name: string;
  roomCount: number;
}

export interface SearchFacetLocation {
  province: string;
  roomCount: number;
  districts: SearchFacetDistrict[];
}

export interface SearchFacets {
  locations: SearchFacetLocation[];
  roomTypes: { type: string; roomCount: number }[];
  amenities: string[];
  mezzanineCount: number;
}

interface PublicFeedParams {
  district?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  roomType?: string;
  isRecommended?: boolean | null;
  rentalTermType?: 'SHORT_TERM' | 'LONG_TERM';
  amenities?: string[];
  userLat?: number | null;
  userLng?: number | null;
  radiusInKm?: number | null;
  checkInDate?: string | null;
  checkOutDate?: string | null;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'distance';
}

interface PublicFeedResult {
  rooms: Room[];
  totalItems: number;
  totalPages: number;
  // true nếu request thất bại (mất mạng, lỗi server...) và kết quả rỗng ở trên chỉ là giá trị
  // fallback — KHÔNG phải nghĩa "không có phòng nào khớp bộ lọc". Caller (vd RoomList.tsx) cần
  // check field này để phân biệt 2 trạng thái, thay vì coi mọi mảng rỗng là "không tìm thấy".
  hadError?: boolean;
}


// In-flight deduplication promise maps
const inFlightFeedPromises = new Map<string, Promise<PublicFeedResult>>();
const inFlightDetailPromises = new Map<string, Promise<Room | null>>();
const inFlightGroupDetailPromises = new Map<string, Promise<Room | null>>();

const fetchPublicFeed = (params: PublicFeedParams): Promise<PublicFeedResult> => {
  const cacheKey = JSON.stringify(params);
  if (inFlightFeedPromises.has(cacheKey)) {
    return inFlightFeedPromises.get(cacheKey)!;
  }

  const promise = axiosClient
    .get('/v1/rent-rooms/public/feed', {
      params: {
        // Tên quận/huyện lấy từ search-facets là cột `city` của toà nhà (xem getPublicSearchFacets bên
        // backend: county = tỉnh/thành, city = quận/huyện) nên phải lọc bằng param `city` — param
        // `district` của backend khớp cột `district` khác, không khớp được các giá trị đó.
        city: params.district || undefined,
        search: params.search || undefined,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        roomType: params.roomType && params.roomType !== 'ALL' ? params.roomType : undefined,
        isRecommended:
          params.isRecommended !== null && params.isRecommended !== undefined
            ? params.isRecommended
            : undefined,
        rentalTermType: params.rentalTermType || 'SHORT_TERM',
        amenities: params.amenities && params.amenities.length > 0 ? params.amenities.join(',') : undefined,
        userLat: params.userLat ?? undefined,
        userLng: params.userLng ?? undefined,
        radiusInKm: params.radiusInKm ?? undefined,
        checkInDate: params.checkInDate ?? undefined,
        checkOutDate: params.checkOutDate ?? undefined,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortBy: params.sortBy,
      },
    })
    .then((response: any) => {
      const items = response?.data || [];
      const metadata = response?.metadata || {};
      return {
        rooms: Array.isArray(items) ? items.map(mapBackendRoomToRoom) : [],
        totalItems: metadata.totalItems ?? 0,
        totalPages: metadata.totalPages ?? 0,
        hadError: false,
      };
    })
    .catch((error) => {
      // Vẫn KHÔNG throw lên trên — nhiều nơi gọi gián tiếp hàm này (Home.tsx phòng nổi bật,
      // RoomDetail.tsx phòng tương tự...) qua roomApi.getRooms()/getRoomsPaginated() mà không có
      // .catch() riêng, throw thẳng ở đây sẽ tạo unhandled rejection ở những chỗ đó. Thay vào đó
      // đánh dấu hadError:true để caller nào cần phân biệt (RoomList.tsx) tự throw lại đúng lúc
      // họ cần (trong queryFn của react-query) — xem RoomList.tsx.
      console.warn('Failed to fetch rooms from backend API:', error);
      return { rooms: [], totalItems: 0, totalPages: 0, hadError: true };
    })
    .finally(() => {
      setTimeout(() => {
        inFlightFeedPromises.delete(cacheKey);
      }, 500);
    });

  inFlightFeedPromises.set(cacheKey, promise);
  return promise;
};

const fetchRoomDetail = (id: string): Promise<Room | null> => {
  if (inFlightDetailPromises.has(id)) {
    return inFlightDetailPromises.get(id)!;
  }

  const promise = axiosClient
    .get(`/v1/rent-rooms/public/detail/${id}`)
    .then((response: any) => {
      const raw = response?.data || response;
      if (raw && raw.id) {
        return mapBackendRoomToRoom(raw);
      }
      return null;
    })
    .catch((error) => {
      console.warn(`Failed to fetch room detail from backend for id ${id}:`, error);
      return null;
    })
    .finally(() => {
      setTimeout(() => {
        inFlightDetailPromises.delete(id);
      }, 500);
    });

  inFlightDetailPromises.set(id, promise);
  return promise;
};

const fetchRoomGroupDetail = (groupId: string, rentalTermType?: 'SHORT_TERM' | 'LONG_TERM'): Promise<Room | null> => {
  // Phòng đại diện của nhóm khác nhau giữa xem theo ngày và theo tháng.
  const cacheKey = `${groupId}:${rentalTermType ?? ''}`;
  if (inFlightGroupDetailPromises.has(cacheKey)) {
    return inFlightGroupDetailPromises.get(cacheKey)!;
  }

  const promise = axiosClient
    .get(`/v1/rent-rooms/public/group-detail/${groupId}`, { params: { rentalTermType } })
    .then((response: any) => {
      const raw = response?.data || response;
      if (raw && raw.id) {
        return mapBackendRoomToRoom(raw);
      }
      return null;
    })
    .catch((error) => {
      console.warn(`Failed to fetch room group detail for id ${groupId}:`, error);
      return null;
    })
    .finally(() => {
      setTimeout(() => {
        inFlightGroupDetailPromises.delete(cacheKey);
      }, 500);
    });

  inFlightGroupDetailPromises.set(cacheKey, promise);
  return promise;
};

export const roomApi = {
  // Fetch a page of rooms from backend public feed (no authentication required).
  // All filters (price/type/amenities/search/district) and sorting are
  // applied server-side, and the result comes back already paginated.
  getRoomsPaginated: async (params?: {
    district?: string;
    priceRange?: string;
    roomType?: string;
    keyword?: string;
    amenities?: string[];
    isRecommended?: boolean | null;
    rentalTermType?: 'SHORT_TERM' | 'LONG_TERM';
    userLat?: number | null;
    userLng?: number | null;
    radiusInKm?: number | null;
    checkIn?: string | null;
    checkOut?: string | null;
    pageNumber?: number;
    pageSize?: number;
    sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'distance';
  }): Promise<PublicFeedResult> => {
    const { minPrice, maxPrice } = priceBucketToMinMax(params?.priceRange, params?.rentalTermType || 'SHORT_TERM');
    return fetchPublicFeed({
      district: params?.district,
      search: params?.keyword,
      minPrice,
      maxPrice,
      roomType: params?.roomType,
      isRecommended: params?.isRecommended,
      rentalTermType: params?.rentalTermType,
      amenities: params?.amenities,
      userLat: params?.userLat,
      userLng: params?.userLng,
      radiusInKm: params?.radiusInKm,
      checkInDate: params?.checkIn,
      checkOutDate: params?.checkOut,
      pageNumber: params?.pageNumber,
      pageSize: params?.pageSize,
      sortBy: params?.sortBy,
    });
  },

  // Lựa chọn bộ lọc thật từ backend (khu vực + số phòng, loại phòng, tiện ích, số phòng gác xép) cho
  // loại hình thuê đang xem — dùng cho RoomFilterBar và ô tìm nhanh/khu vực hot ở trang chủ.
  getSearchFacets: async (rentalTermType: 'SHORT_TERM' | 'LONG_TERM' = 'SHORT_TERM'): Promise<SearchFacets> => {
    const response: any = await axiosClient.get('/v1/rent-rooms/public/search-facets', {
      params: { rentalTermType },
    });
    const raw = response?.data ?? response ?? {};
    return {
      locations: Array.isArray(raw.locations) ? raw.locations : [],
      roomTypes: Array.isArray(raw.roomTypes) ? raw.roomTypes : [],
      amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
      mezzanineCount: Number(raw.mezzanineCount) || 0,
    };
  },

  // Back-compat helper for callers that just want a flat list (Home.tsx preview,
  // the getRoomById fallback below) — fetches a single reasonably-sized page.
  getRooms: async (params?: {
    district?: string;
    priceRange?: string;
    roomType?: string;
    keyword?: string;
    amenities?: string[];
    userLat?: number | null;
    userLng?: number | null;
    radiusInKm?: number | null;
    sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'distance';
    rentalTermType?: 'SHORT_TERM' | 'LONG_TERM';
  }): Promise<Room[]> => {
    const result = await roomApi.getRoomsPaginated({ ...params, pageNumber: 1, pageSize: 100 });
    return result.rooms;
  },

  // Get Room detail by ID
  getRoomById: async (id: string): Promise<Room | null> => {
    const detail = await fetchRoomDetail(id);
    if (detail) return detail;

    const allRooms = await roomApi.getRooms();
    const room = allRooms.find((r) => r.id === id);
    if (room) return room;

    return null;
  },

  // Get an aggregated Room-group detail by group ID (shows shared info +
  // availableCount + a representative room's photos/amenities)
  getRoomGroupById: async (groupId: string, rentalTermType?: 'SHORT_TERM' | 'LONG_TERM'): Promise<Room | null> => {
    return fetchRoomGroupDetail(groupId, rentalTermType);
  },
};

export { axiosClient } from './axiosClient';
