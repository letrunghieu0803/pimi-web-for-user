# Development Log — Web-Pimi-for-user

Nhật ký các đợt phát triển tính năng (mới nhất ở trên cùng). Mỗi mục tương ứng với 1 (hoặc 1 nhóm) commit liên quan.

---

## 2026-12-25 (2) — Không tự điền địa chỉ, tiện ích; các mục trang chủ thành slide

**Thay đổi:**
- Toà nhà chưa nhập địa chỉ thì để trống (trước đây tự điền "Cầu Giấy, Hà Nội"); ẩn nhãn phường, dòng địa chỉ; bản đồ ẩn khi không có cả địa chỉ lẫn toạ độ.
- Phòng chưa khai tiện ích thì ẩn mục tiện ích (trước đây tự điền Điều hòa, Wifi, Nóng lạnh, Giờ giấc tự do).
- Trang chủ: "Đã xem gần đây", "Ngắn hạn", "Dài hạn" thành slide như mục phòng nổi bật, mỗi mục tối đa 20 phòng.

**Đã kiểm tra:** tsc sạch, `vite build` thành công; chạy thử trên localhost đọc dữ liệu công khai của server test.

**Còn lại (chưa sửa):** trang chi tiết vẫn tự lấy tiền cọc bằng giá một tháng, và mô tả phòng vẫn tự ghép câu "vị trí thoáng mát, an ninh tốt". "Đã xem gần đây" đã lưu trên trình duyệt còn giữ dữ liệu cũ đến khi mở lại phòng.

## 2026-12-25 — Slide phòng nổi bật và ảnh chi tiết phòng; sửa địa chỉ bị lặp

**Thay đổi:**
- Trang chủ: "Phòng Trọ Nổi Bật Mới Đăng" thành một hàng slide (5 thẻ ở màn rộng, tối đa 20 phòng), có mũi tên trái/phải; điện thoại vuốt ngang.
- Chi tiết phòng: ảnh dạng slide có mũi tên (máy tính), vuốt (điện thoại), dấu chấm báo vị trí; giữ dải ảnh nhỏ.
- Sửa địa chỉ bị lặp phường/quận ở trang chi tiết và bản đồ: chỉ nối thêm phần địa chỉ chưa có (`utils/address.ts`).

**Đã kiểm tra:** tsc sạch, `vite build` thành công; chạy thử trên localhost đọc dữ liệu công khai của server test, ở cỡ màn hình máy tính và điện thoại. Chưa vuốt thử trên điện thoại thật.

## 2026-12-22 — Người thuê: sửa hiển thị phòng sắp trống, phụ phí; chặn chèn mã ở popup bản đồ

**Thay đổi:**
- Phòng "sắp trống" luôn xem theo giá thuê tháng, không đặt ngắn hạn; phòng chưa trống mở từ link/yêu thích có nhãn "chưa trống".
- Popup bản đồ hiện giá và đơn vị theo loại hình đang tìm, kèm dòng "sắp trống".
- Xem theo ngày không hiện giá dịch vụ hàng tháng; hộp đặt ngắn hạn hiện ghi chú phụ phí.
- Chi tiết nhóm phòng gửi loại hình đang xem; "đã xem gần đây" không lưu ngày "sắp trống".
- **Bảo mật:** tên phòng trong popup bản đồ được escape (trước đây chủ nhà đặt tên chứa HTML thì chạy được trên trang người thuê).

**Đã kiểm tra:** tsc sạch, `vite build` thành công; chạy thử danh sách và chi tiết phòng trên backend cục bộ (chưa thử popup bản đồ).

**Lưu ý:** deploy backend trước.

## 2026-12-21 — Huy hiệu "Sắp trống" trên thẻ phòng và trang chi tiết

**Vì sao:** phiếu ghi chú của khách, điểm 5.

**Thay đổi:** phòng sắp trống (dài hạn) hiện huy hiệu "Sắp trống · từ {ngày}" ở thẻ phòng và ảnh trang chi tiết, kèm ghi chú dưới nút chính; người thuê chỉ đặt lịch xem phòng. Dữ liệu cấu trúc (JSON-LD) coi phòng sắp trống là còn hàng như phòng trống.

**Đã kiểm tra:** tsc sạch; chạy thử trên localhost với backend local: danh sách và trang chi tiết hiện huy hiệu, nút "Request A Viewing".

**Lưu ý:** cần backend mới thì trường `expectedAvailableDate` mới có.

## 2026-12-19 — Phụ phí ngắn hạn từng khoản, bỏ dòng phí quản lý cố định

**Vì sao:** khách hàng yêu cầu phụ phí thuê ngắn hạn ghi từng khoản như dài hạn, và bỏ dòng "Đã bao gồm tiền phí quản lý tòa nhà".

**Thay đổi:**
- Trang phòng và khung đặt phòng ngắn hạn liệt kê từng khoản phụ phí (tên, giá, /lượt · /đêm · /người · /giờ); khung đặt phòng ghi rõ chưa tính trong tổng tiền.
- Phí dịch vụ dài hạn hiện đơn vị: /người, /{đơn vị đo}, /phòng.
- Bỏ dòng cố định "phí quản lý tòa nhà" ở khung giá.

**Đã kiểm tra:** tsc sạch; chạy thử trên localhost: trang phòng và khung đặt phòng hiện đúng khoản.

**Lưu ý:** cần backend có `shortTermExtraFees` thì phụ phí mới hiện.

## 2026-12-19 — Hiện giá đã/chưa gồm dịch vụ, phụ phí và phí theo đầu người

**Vì sao:** phiếu ghi chú của khách, điểm 6, 7.

**Thay đổi:** trang chi tiết phòng thêm khung ghi chú giá/phụ phí (ghi chú của phòng, không có thì lấy của toà) và hậu tố "/người" cho dịch vụ tính theo đầu người; trang hoá đơn hiện dòng phí theo đầu người.

**Đã kiểm tra:** tsc + oxlint sạch; thử trên trình duyệt với backend local.

**Cần làm:** deploy sau backend. Thẻ giá còn dòng cố định "Đã bao gồm phí quản lý toà nhà", cần xác nhận với khách có giữ không.

## 2026-12-08 — Trang thanh toán: chọn chuyển khoản hoặc thẻ trước

**Vì sao:** Trang luôn hiện QR chuyển khoản trước, nút trả thẻ nằm phụ bên dưới.

**Thay đổi:**
- Đặt phòng gửi `choosePaymentLater`; trang thanh toán hiện 2 lựa chọn, chọn xong mới gọi API tương ứng (`bank-transfer` hoặc `card-payment`). Đang xem QR có nút "Chọn phương thức khác".
- Đơn chỉ chuyển khoản được vẫn hiện QR ngay.
- Chữ báo hết hạn/lỗi không còn nhắc "quét mã QR"; sửa một câu ở mục 6 Chính sách bảo mật cho đúng luồng mới.

**Đã kiểm tra:** tsc + build sạch; thử trên trình duyệt với backend local và 9Pay giả (đặt phòng → chọn chuyển khoản → đổi sang thẻ).

**Cần làm:** deploy sau backend (backend cũ từ chối trường mới).

## 2026-12-08 — Chính sách bảo mật bản 2.1: bổ sung thanh toán qua 9Pay

**Thay đổi:** trang Chính sách bảo mật nêu 9Pay ở mục 2, 3, 4, 5, 6, 12 (dữ liệu gửi cho 9Pay, thẻ nhập trên trang 9Pay, hoàn tiền); phiên bản 2.1, hiệu lực 08/12/2026 (`PRIVACY_VERSION`). Điều khoản vẫn 2.0 và chưa sửa.

**Đã kiểm tra:** mở trang `/privacy` local.

**Lưu ý:** deploy cùng backend (người dùng được yêu cầu đồng ý lại).

## 2026-12-08 — Trả đặt phòng bằng thẻ qua 9Pay

**Thay đổi:**
- Trang thanh toán có nút trả bằng thẻ (khi đơn báo `cardPaymentAvailable`), mở trang nhập thẻ của 9Pay.
- Trang công khai `/payment-result/:bookingId` xác minh kết quả khi 9Pay đưa trình duyệt về.
- Hộp huỷ đơn báo tiền hoàn về thẻ nếu đơn trả bằng thẻ.
- Thêm `vercel.json` rewrite SPA: mở thẳng đường dẫn con trên Vercel bị 404.

**Đã kiểm tra:** tsc + build sạch; thử trên trình duyệt với backend local và khoá giả.

**Cần làm:** deploy cùng backend; thử thẻ thật trên sandbox.

## 2026-12-01 — Thẻ phòng: mốc thời gian không kèm chữ "Đăng"

**Thay đổi:** Nhãn trên ảnh thẻ phòng chỉ còn mốc thời gian: "7 ngày trước", "3 giờ trước", "5 phút trước", "Vừa xong" (trước: "Đăng 7 ngày trước", "Vừa đăng"); en: "7d ago", "Just now". Đồng bộ với app.

**Đã kiểm tra:** trang Tìm phòng local, các thẻ hiện "7 ngày trước".

## 2026-12-01 — Logo thương hiệu: linh vật chim cánh cụt Pimi ở mọi chỗ

**Thay đổi:** Thêm `components/common/BrandLogo.tsx` (ảnh `/favicon.png`, kích thước/bo góc qua className) và thay ô tím icon toà nhà bằng logo này ở header, footer, trang Đăng nhập, Quên mật khẩu. Đồng bộ cùng đợt với web chủ nhà và admin.

**Đã kiểm tra:** web local: 4 chỗ hiện ảnh 512px nét ở 40–56px; `tsc -p tsconfig.app.json` sạch.

## 2026-12-01 — Trang chủ: làm lại phần hero theo thiết kế mới

**Thay đổi:**
- Hero mới: badge "✨ Xác thực chính chủ • Đặt lịch xem phòng miễn phí 30s", tiêu đề "Hôm nay bạn muốn **ở đâu** cùng Pimi?" (chữ "ở đâu" xanh), câu phụ, nền xanh nhạt.
- 2 tab hình thức thuê **Lâu dài** (mặc định) / **Qua ngày**, khớp 2 loại thuê của backend. Tab quyết định danh sách quận + loại phòng (search-facets theo loại thuê) và bộ khoảng giá (nhãn "Khoảng giá/tháng" hoặc "/ngày"); đổi tab thì các lựa chọn về "Tất cả". Trước đây ô tìm nhanh luôn tìm ngắn hạn.
- Thanh tìm kiếm 3 ô Khu vực / Loại chỗ ở (mới) / Khoảng giá + nút "🔍 Tìm ngay" (form, Enter để tìm); trên điện thoại các ô xếp dọc. Giữ `<select>` gốc cho bàn phím/trình đọc màn hình.
- "Gợi ý nhanh": Gần hồ Hoàng Cầu, Cầu Giấy dưới 5 triệu, Full nội thất, Không chung chủ (đều thuê dài hạn, tìm theo từ khoá trên tên phòng/tên nhà/địa chỉ) + giữ nút "Tìm trọ quanh đây" thành 1 gợi ý.
- `utils/priceRanges.ts`: thêm khoảng giá chỉ dùng cho link `0-5m` (dài hạn, ≤ 5 triệu) — không hiện trong bộ lọc /rooms nhưng `?priceRange=0-5m` vẫn lọc đúng.
- i18n vi/en: key hero mới, bỏ `home.heroTitleLine1`.

**Đã kiểm tra:** web local ở 375/800/1440px, vi + en; "Tìm ngay" (Qua ngày + Quận Đống Đa + 300–500k) ra đúng URL và API `minPrice/maxPrice/rentalTermType`; gợi ý "Cầu Giấy dưới 5 triệu" gửi `maxPrice=5000000`. Không lỗi console; `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Đồng bộ `main` vào `feat/booking-news-privacy` (sửa báo xung đột trên GitHub)

**Vì sao:** GitHub báo "Can't automatically merge" khi so `main` với `feat/booking-news-privacy`, dù không có dòng code nào xung đột: lịch sử bị bắt chéo (merge base: 6edcc01 8185b4a ) do `main` nhận nhánh qua nhiều PR trong khi nhánh lại merge `product`.

**Thay đổi:** Merge `origin/main` vào `feat/booking-news-privacy`. `main` chỉ có thêm các commit merge PR rỗng nên nội dung code của nhánh **không đổi** (đã so: cây file sau merge trùng nhánh trước merge). Sau commit này `main` là tổ tiên của nhánh → PR nhánh → `main` merge được bình thường.

**Đã kiểm tra:** thử merge trong worktree tạm: không xung đột, không đổi file nào.

## 2026-11-28 — Chỉ hiện "Nhận khách nước ngoài" khi phòng có nhận

**Thay đổi:** Thẻ phòng (`RoomCard`: trang chủ, Tìm phòng, Yêu thích, Đã xem, Phòng tương tự) và trang chi tiết phòng chỉ hiện dòng "Nhận khách nước ngoài" khi `acceptForeignTenants` là true; không nhận thì ẩn hẳn (trước đây hiện "Không nhận khách nước ngoài" màu xám). Xoá key i18n không còn dùng `roomCard.noForeignTenants` (vi/en). App không hiển thị thông tin này nên không đổi.

**Đã kiểm tra:** web local: trang chủ 27 thẻ chỉ phòng có nhận mới hiện dòng này; chi tiết phòng 605 (nhận) hiện, "Test NH 10" (không nhận) không hiện. `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Danh sách phòng 5 thẻ mỗi hàng

**Thay đổi:**
- `ROOM_GRID_CLASS` (`src/components/common/roomGrid.ts`): lưới thẻ phòng dùng chung 1 → 2 → 3 → 4 → 5 cột (5 cột từ 1280px), áp cho trang chủ (3 mục), Tìm phòng, Yêu thích, Đã xem, Phòng tương tự; `CardGridSkeleton` nhận `gridClassName` (tin tức giữ 3 cột).
- Số phòng theo bội 5: mỗi mục trang chủ 10 phòng (trước 6), phòng tương tự 5 (trước 3); trang Tìm phòng giữ 10/trang.
- `RoomCard` gọn cho cột hẹp (~227px): giá 16px, nút tim 40px, nhãn giá chừa chỗ nút tim và cho giá phụ xuống dòng; nhóm nhãn trên ảnh ("Đề cử" / "Đăng X trước") xuống hàng khi không đủ chỗ thay vì đè nhau; tên toà/quận cắt "…"; đệm nội dung 16px.

**Đã kiểm tra:** trang chủ và Tìm phòng ở 375/768/1024/1440px: số thẻ mỗi hàng 1/3/4/5, không tràn ngang, không nhãn nào đè nhau, nhãn giá không xuống dòng. `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Thanh trên cùng: menu không còn xuống 2 dòng ở 1024–1279px

**Vì sao:** Ở 1024–1279px (nhất là khi đã đăng nhập) logo + 4 mục menu có icon + khối tài khoản không đủ chỗ, chữ menu bị xuống 2 dòng.

**Thay đổi (`Navbar.tsx`):** chữ menu và nút Đăng nhập/Đăng ký không ngắt dòng; ở 1024–1279px ẩn icon menu, thu đệm/khoảng cách, nút tài khoản chỉ hiện ảnh đại diện (tên + vai trò có trong menu khi mở); logo và khối bên phải không bị co. Từ 1280px giữ như cũ.

**Đã kiểm tra:** đo ở 1024/1100/1280/1440px, chưa đăng nhập và đã đăng nhập (người thuê thử tên dài, đã xoá), cả vi/en: không mục nào xuống dòng, không tràn ngang, logo không chạm menu. `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Bảng thông báo và menu tài khoản đóng khi bấm ra ngoài

**Vì sao:** Bảng thông báo (chuông) và menu tài khoản trên thanh trên cùng chỉ đóng khi bấm lại vào nút mở.

**Thay đổi:** Hook mới `useDismissOnOutside(ref, open, onClose)` (`src/hooks/useDismissOnOutside.ts`): bấm/chạm ra ngoài vùng `ref` hoặc nhấn Esc thì đóng. Dùng cho bảng thông báo (`NotificationBell`, vùng = nút chuông + bảng) và menu tài khoản trong `Navbar`. Bấm bên trong bảng vẫn giữ mở; bấm lại nút vẫn bật/tắt như cũ.

**Đã kiểm tra:** người thuê thử (`tmp-lc-`, đã xoá) trên web local: mở chuông → bấm ra ngoài đóng; Esc đóng; bấm trong bảng vẫn mở; bấm lại chuông đóng; menu tài khoản bấm ra ngoài đóng. Thử cả bằng cú bấm chuột thật. `tsc -p tsconfig.app.json` sạch.

**Ghi chú (có từ trước, chưa sửa):** ở 1024px khi đã đăng nhập, các mục menu trên thanh trên cùng bị xuống 2 dòng.

## 2026-11-28 — Logo "Pimi.vn" và slogan mới

**Thay đổi:** Logo ở thanh trên cùng và chân trang đổi "PimiRent" → "Pimi.vn" (giữ màu nhấn cho ".vn"). Slogan `navbar.tagline`: "Trọn vẹn tổ ấm, an tâm cùng Pimi" / "A complete home, peace of mind with Pimi" (thay "Kênh Tìm Phòng Uy Tín" / "Trusted Rental Channel"). Slogan dài hơn nên bỏ in hoa + giãn chữ, dùng chữ thường 12px đậm vừa, một dòng.

**Đã kiểm tra:** trình duyệt ở 1440px và 375px, cả vi/en: không tràn ngang, logo không chạm nút menu trên điện thoại. `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Bộ lọc "Kiểu thiết kế" theo danh mục 8 kiểu phòng

**Thay đổi:**
- Nhãn `roomType.*` (vi/en) theo danh mục chuẩn: Studio · Có gác xép (Duplex / Loft) · 1 ngủ 1 khách (1N1K) · 2 ngủ 1 khách (2N1K) · 3 ngủ trở lên (3N+) · Phòng đơn (Giường đơn / Đôi) · Giường tầng / Kén ngủ · Phòng ở ghép (en: Studio (Open Space), Loft / Duplex, 1 Bedroom (1BR)...).
- Gộp 2 ô "Loại phòng" + nút "Có gác xép kiên cố" thành 1 ô "Kiểu thiết kế" (en "Room Layout"); chọn "Có gác xép" ra cả phòng kiểu Loft lẫn phòng có tick gác xép (backend lo). Bỏ `hasMezzanine` khỏi state/URL/tham số feed; link cũ `?hasMezzanine=true` tự chuyển sang `roomType=LOFT`, `?roomType=` mã cũ coi như "Tất cả".
- Kiểu `RoomType` (TS) và mặc định khi map phòng đổi theo enum mới.

**Đã kiểm tra:** BE local, dài hạn: ô lọc hiện "Có gác xép (Duplex / Loft) (1)", "1 ngủ 1 khách (1N1K) (7)"; link `?hasMezzanine=true` → "Có gác xép", 1 phòng; `?roomType=APARTMENT` → tất cả 7 phòng; đổi tiếng Anh nhãn đổi theo. `tsc -p tsconfig.app.json` sạch.

## 2026-11-28 — Nhãn loại phòng đúng danh mục chủ nhà chọn, đổi theo ngôn ngữ

**Vì sao:** Loại phòng là kiểu bố trí chủ nhà chọn khi tạo phòng (Studio, 1N, 1N1K…), lưu bằng mã enum lịch sử (`APARTMENT`, `MINI_CONDOMINIUM`…). Bộ lọc lại dịch theo tên mã thành "Căn hộ", "Chung cư mini"… nên lệch với dữ liệu chủ nhà nhập.

**Thay đổi:** `roomType.*` (vi/en) dùng chung bộ nhãn với web chủ nhà/app/admin: vi "Phòng Studio, Phòng 1N, Phòng 1N1K… Phòng ở ghép, Nguyên căn"; en "Studio, 1N · 1 bedroom, 1N1K · 1BR + living room…". Bộ lọc vẫn chỉ hiện loại đang có phòng (facet từ BE).

**Đã kiểm tra:** ô "Loại phòng" hiện "Phòng 1N (11)" (vi) và "1N · 1 bedroom (11)" (en), đổi ngay khi chuyển ngôn ngữ.

**Lưu ý:** nghĩa K/B trong nhãn tiếng Anh (K = phòng khách, B = bếp) chờ xác nhận.

## 2026-11-28 — "Đăng X trước" theo lần cập nhật thông tin phòng

**Thay đổi:** Thẻ phòng dài hạn tính nhãn "Đăng X trước" từ `infoUpdatedAt` (BE mới trả: lần gần nhất chủ nhà/admin sửa thông tin, ảnh, nội thất, dịch vụ, trạng thái phòng); thiếu (dữ liệu cũ/cache) thì dùng `createdAt`. Thêm field vào kiểu `Room` và `mapBackendRoomToRoom`.

**Đã kiểm tra:** BE local: phòng tạo từ 18/09, đặt mốc 2 giờ trước → thẻ trên trang chủ hiện "Posted 2h ago"; phòng khác vẫn "7d ago".

## 2026-11-26 — Gửi đồng ý điều khoản khi đăng ký, thông báo khi hệ thống chưa mở

**Thay đổi:** đăng ký gửi `agreedToTerms: true` (form đã bắt tích đồng ý). Hook `usePublicPlatformSettings` đọc cờ công khai (mặc định "mở" khi chưa tải được, không hiện đóng nhầm): khi admin đóng tin công khai, trang chủ có banner và trang danh sách phòng hiện "Pimi đang chuẩn bị mở cho người thuê" thay vì "không có phòng phù hợp". Thêm thông báo lỗi `000299`–`000306` vi/en (đặt phòng chưa mở hiện qua luồng lỗi báo giá sẵn có).

**Đã kiểm tra (trình duyệt + BE local):** tạm tắt `publicListingEnabled` → banner trang chủ và thông báo ở `/rooms` hiện đúng, mở lại về mặc định. `tsc` không lỗi. **Chưa kiểm tra:** đăng ký thật, và đặt phòng khi cờ đặt phòng đóng. Cần BE bản mới.

## 2026-11-26 — Đặt theo ngày cho hôm nay vẫn được dù đã quá giờ nhận phòng

**Thay đổi:** bỏ dòng gợi ý "Hôm nay đã quá giờ nhận phòng — hãy chọn ngày nhận từ ngày mai" ở hộp đặt phòng (`ShortTermBookingPanel`, kèm `vnMinuteNow` không còn dùng và chuỗi i18n `booking.todayPassedHint`). Lịch chọn ngày (`DateRangeCalendar`) vốn chỉ chặn ngày đã qua nên khách chọn được hôm nay; backend giờ cũng cho đặt hôm nay sau giờ nhận phòng, chỉ chặn ngày đã qua và đặt trùng.

**Đã kiểm tra:** `tsc` không lỗi. **Chưa kiểm tra:** đặt thật trên trình duyệt vào hôm nay sau giờ nhận phòng. Cần BE bản mới (xem log bff).

## 2026-11-26 — Ẩn cho thuê ngắn hạn theo giờ

**Thay đổi:** cờ `HOURLY_RENTAL_ENABLED` (`config/features.ts`, đọc `VITE_HOURLY_RENTAL_ENABLED === 'true'`, mặc định TẮT). Khi tắt: `getShortTermPrices` (`utils/roomPrice.ts`) coi phòng không có giá giờ (kể cả kiểu cũ 1 giá + đơn vị `PER_HOUR`) nên thẻ phòng không còn giá phụ theo giờ và phòng chỉ có giá giờ coi như chưa có giá ngắn hạn (không đặt được); `getShortTermOptions` (`utils/shortTermBooking.ts`) không bao giờ có lựa chọn đặt theo giờ nên hộp đặt phòng chỉ còn "Theo ngày"; `RoomDetail` không dùng giá giờ làm giá hiển thị. Nhãn "Thuê Theo Ngày/Giờ", "Thuê Ngắn Hạn (Ngày/Giờ)", "(VNĐ / Giờ Hoặc Ngày)" đổi thành chỉ "ngày".

**Đã kiểm tra (trình duyệt + BE local):** tìm phòng chỉ hiện "600.000đ / day" cho phòng có cả giá ngày và giờ; chi tiết phòng không có chữ giờ; hộp "Book & Pay" chỉ có "By the day". `tsc` không lỗi. **Chưa kiểm tra:** bật cờ lại để xác nhận lựa chọn "Thuê theo giờ" hiện lại. Cần BE có cờ tương ứng (xem log bff).

## 2026-11-25 — Hiện "Hướng dẫn xem nhà" của chủ nhà sau khi đặt lịch xem

**Thay đổi:** component mới `ViewingGuideSummary` (liên hệ chủ nhà trước tối thiểu 30 phút / SĐT liên hệ xem phòng bấm để gọi / hướng dẫn tự nhập, xuống dòng đúng, chỉ in mục chủ nhà đã điền). Hiện ở panel xác nhận ngay sau khi đặt lịch (`ViewingConfirmationPanel`, kèm trang xem công khai cho người xem hộ vì dùng chung panel) và ở thẻ lịch hẹn trong `TenantAppointments`. Chỉ hiện khi lịch `CONFIRMED`/`COMPLETED` (lịch chờ chủ nhà duyệt thì chưa). Kiểu `Appointment.rentHouse` thêm 3 trường; i18n vi/en `viewingGuideSummary.*`. Khối rich-text cũ (`guideContent`) giữ nguyên bên dưới.

**Đã kiểm tra (trình duyệt + BE local):** lịch `CONFIRMED` hiện đủ 3 dòng, lịch `PENDING_APPROVAL` không hiện. `tsc -p tsconfig.app.json` không lỗi ở file đã sửa. **Chưa kiểm tra:** panel ngay sau khi đặt (cùng component với danh sách, chưa chạy luồng đặt thật) và trang xem công khai bằng link ZNS thật. Cần BE mới (xem log bff).

## 2026-11-24 — Lịch chọn ngày hiện giá từng đêm

**Thay đổi:** `DateRangeCalendar` nhận thêm `priceOf?` và `basePrice?`: có thì mỗi ô ngày hiện giá đêm bắt đầu từ ngày đó (gọn "350k"/"1,3tr"; ngày đã qua/kín lịch không hiện), đêm khác giá ngày mặc định (giá riêng của chủ nhà) tô cam đậm + chú giải "Giá khác ngày thường"; lịch trong bộ lọc tìm kiếm không truyền nên giữ nguyên. `ShortTermBookingPanel` nạp `GET /rent-rooms/public/:roomId/day-prices` (`bookingApi.getDayPrices`) và truyền giá vào lịch. Bảng báo giá: khi `quote.nightPrices` có (có đêm giá riêng) hiện "N đêm (giá từng đêm)" và liệt kê từng đêm, ngược lại giữ dòng "N đêm × giá" cũ. i18n vi/en `booking.calendarLegendSpecialPrice`, `quoteNightsVariedLine`.

**Đã kiểm tra (trình duyệt + backend local):** đặt giá riêng 26/12 = 1.300.000, 27/12 = 900.000, 28/12 = 500.000 cho phòng demo → lịch hiện 350k ngày thường và 1,3tr/900k/500k màu cam; chọn 26→28 → báo giá liệt kê 3 đêm, tổng 2.700.000đ. `tsc -p tsconfig.app.json` sạch. App di động chưa hiện giá từng đêm.

## 2026-11-24 — Tìm phòng trống theo ngày ở

**Thay đổi:** `RoomFilterBar` thêm ô "Chọn ngày ở" (chỉ thuê ngắn hạn; dùng lại `DateRangeCalendar` qua portal, có nút bỏ chọn; chuyển sang dài hạn thì xoá ngày; tính vào badge số bộ lọc). `FilterState.checkIn/checkOut` ('YYYY-MM-DD', ngày trả loại trừ) ghi vào URL (`?checkIn&checkOut`) và gửi API (`checkInDate/checkOutDate`) qua `roomApi`. `RoomCard` mang ngày sang link chi tiết; `ShortTermBookingPanel` chọn sẵn ngày từ URL (bỏ qua ngày đã qua/sai định dạng/phòng không bán theo ngày). `RoomDetail`: đường dẫn quay lại sau đăng nhập giữ `checkIn/checkOut` và được `encodeURIComponent` (trước đó `&` cắt mất tham số). `BusyRange.source` thêm `'blocked'` (ngày chủ nhà đóng — lịch đặt phòng tự tô xám vì đã xử lý theo startDate/endDate).

**Đã kiểm tra (trình duyệt + backend local):** đóng 2 ngày của 1 phòng rồi tìm đúng 2 ngày đó → phòng biến mất (14 → 10 phòng), URL có `checkIn/checkOut`, API nhận `checkInDate/checkOutDate`; mở phòng với 27→29/12 → đăng nhập → quay lại đúng trang → ngày chọn sẵn, báo giá 2 đêm × 350.000đ = 700.000đ. `tsc -p tsconfig.app.json` sạch. Chưa hiện giá từng đêm trong lịch chọn ngày (API `day-prices` đã có); app di động chưa có tìm theo ngày.

## 2026-11-23 — Tìm phòng: nút "Tìm kiếm" luôn làm mới dữ liệu

**Vì sao:** Bấm "Tìm kiếm" khi không đổi điều kiện thì không có gì xảy ra: queryKey của react-query y hệt lần trước (và còn trong staleTime 5 phút) nên không gọi lại API.

**Thay đổi:** `pages/RoomList.tsx`: thêm bộ đếm `searchNonce` tăng mỗi lần `handleSearchSubmit` và đưa vào `queryKey` của `rooms-paginated` → mỗi lần bấm là 1 truy vấn mới, luôn gọi lại API và hiện khung chờ như lúc tìm lần đầu. Tìm kiếm luôn về trang 1 (`setPageNumber(1)` tường minh vì effect theo `filters` không chạy khi điều kiện không đổi).

**Đã kiểm tra (trình duyệt + backend local):** bấm Tìm kiếm 2 lần không đổi gì → thêm đúng 2 request `public/feed`; đang ở trang 2 (4/14) bấm Tìm kiếm → về trang 1 (10/14). `tsc -p tsconfig.app.json` sạch.

**Lỗi có sẵn, chưa sửa:** mở thẳng `/rooms?page=2` ở chế độ dev bị đưa về trang 1 (StrictMode chạy effect đặt lại trang 2 lần); kiểm tra với code gốc cũng vậy.

## 2026-11-23 — Kiểu dữ liệu lịch bận: thêm nguồn `external`

**Thay đổi:** `bookingApi.ts`: `source` của khoảng bận phòng thêm giá trị `'external'` (khoảng bận nhập từ lịch Airbnb, backend mới trả). Chỉ là kiểu dữ liệu, giao diện lịch chọn ngày vẫn tô xám mọi khoảng bận như cũ.

## 2026-11-19 — Thẻ phòng: bỏ nhãn "Phòng trống"/"Có gác xép"; "Đăng X trước" tối đa 7 ngày

**Vì sao:** Người dùng luôn tìm phòng trống nên nhãn "Phòng trống" thừa; "Có gác xép" cũng không cần trên thẻ (vẫn xem được ở trang chi tiết). Phòng đăng quá 7 ngày không nên mất nhãn đăng mà giữ mốc "7 ngày trước".

**Thay đổi:** `RoomCard`: xoá nhãn xanh "Phòng trống / N phòng trống" và nhãn "Có gác xép" (bỏ import `ShieldCheck`, `Layers`); nhãn khoảng cách đứng riêng dưới nhãn đăng. `utils/postedAt.ts`: quá 7 ngày trả `{ day, 7 }` thay vì `null` (chỉ còn `null` khi thiếu/sai ngày). Thẻ nhóm phòng không còn hiện số phòng trống.

**Đã kiểm tra:** `tsc -p tsconfig.app.json` sạch; chưa mở trình duyệt.

## 2026-11-18 — Thẻ phòng thuê dài hạn: "Đăng X trước"

**Vì sao:** Cho người xem thấy phòng mới đăng được bao lâu, tạo cảm giác mới mẻ cho căn phòng.

**Thay đổi:** `utils/postedAt.ts` (`getPostedAgo`): từ `room.createdAt` ra "vừa đăng" (<1 phút) / N phút / N giờ / N ngày; quá 7 ngày hoặc thiếu/sai ngày thì ẩn; đồng hồ lệch về tương lai coi như vừa đăng. `RoomCard`: nhãn có biểu tượng đồng hồ ở cột góc trên bên phải ảnh (trên nhãn khoảng cách/gác xép, cột `shrink-0 whitespace-nowrap`, nhóm nhãn bên trái cho phép xuống dòng để không chen nhau); chỉ hiện ở thẻ dài hạn (đang tìm `LONG_TERM`, hoặc thẻ không có loại hình thì xem đơn vị giá là tháng/năm). i18n vi/en `roomCard.posted*`. Backend không đổi (feed đã trả `createdAt`).

**Đã kiểm tra (trình duyệt + backend local):** đặt tạm `createdAt` 3 phòng dài hạn = 5 phút/3 giờ/3 ngày trước → hiện "Posted 5m/3h/3d ago", phòng cũ không hiện; thẻ có nhãn Recommended + Posted không bị xuống dòng. `tsc -p tsconfig.app.json` sạch. Đã trả `createdAt` về giá trị gốc.

## 2026-11-18 — Màn đặt phòng: danh sách voucher công khai áp dụng được

**Thay đổi:** `bookingApi.getPublicVouchers` + type `PublicVoucher`; `ShortTermBookingPanel` hiện mục "Voucher áp dụng được cho phòng này" dưới ô nhập mã (khi chưa áp mã): thẻ nét đứt gồm mã, mức giảm (% hoặc số tiền), mô tả, tối đa/HSD/số lượt còn; bấm thẻ điền mã và áp luôn nếu đã chọn ngày. i18n vi/en (`booking.publicVouchersTitle`, `voucherOff*`, `voucherUse`…).

**Đã kiểm tra (trình duyệt + backend local):** phòng "Test NH 01 - Chỉ ngày" hiện 2 voucher công khai, không hiện voucher riêng; chọn 1 ngày + bấm UIPUBLIC10 → 1 đêm 450.000đ, voucher −45.000đ, cần thanh toán 405.000đ.

## 2026-11-18 — Chọn ngày thuê theo ngày: "từ ngày A đến hết ngày B" (hoặc 1 ngày)

**Vì sao:** Chọn ngày nhận rồi ngày trả dễ nhầm với đêm ở; giờ bấm 1 ngày là thuê 1 ngày, bấm thêm ngày thứ hai là thuê liên tiếp đến hết ngày đó (nhận phòng ngày A, trả phòng ngày B + 1).

**Thay đổi:**
- `DateRangeCalendar`: ngày thứ hai là ngày CUỐI CÙNG ở (tính cả ngày đó), có thể bỏ trống; kiểm tra ngày bận gồm cả ngày cuối; nút "Xong" dùng được khi đã có ngày nhận; phần tóm tắt hiện "Thuê A → B (N đêm)" và "trả phòng ngày B+1"; bỏ prop `allowSameDay` không còn dùng.
- `ShortTermBookingPanel`: gửi API `checkOutDate` = (ngày cuối hoặc ngày nhận) + 1 — hợp đồng API không đổi nên backend cũ vẫn đúng; nút chọn hiện 1 ngày hoặc "A → B".
- i18n vi/en (`booking.calendarTitle/NavHint/selectDatesButton/calStayLabel/calCheckoutNote/dailyTimesHint`); `Terms.tsx` mục 8 mô tả cách chọn ngày mới.

**Đã kiểm tra (trình duyệt + backend local, tài khoản demo):** chọn 1 ngày → 1 đêm, trả hôm sau; chọn 26→28/11 → 3 đêm, nhận 14:00 26/11, trả 11:00 29/11, 3 × 450.000 = 1.350.000. `tsc -p tsconfig.app.json` sạch. Thuê theo giờ không đổi.

## 2026-11-18 — Viết lại Điều khoản sử dụng + Chính sách bảo mật theo hệ thống thật; đổi thông tin liên hệ

**Vì sao:** Hệ thống bên server test đã ổn định, cần bộ điều khoản/chính sách khớp cách hệ thống đang chạy và thông tin liên hệ chính thức (hotline 0889.625.908, email piminest.vn@gmail.com, địa chỉ Xóm Kim Tân, Xã Kim Phượng, tỉnh Thái Nguyên). Bản cũ còn mốc hoàn tiền sai và nhiều chỗ để trống.

**Thay đổi:**
- `constants/contact.ts` (mới): nguồn duy nhất cho tên đơn vị, người đại diện, hotline, email, địa chỉ và ngày hiệu lực/phiên bản (14/11/2026, v2.0). Footer, `Contact`, `FAQ`, nút gọi ở `Home`, hai trang pháp lý đều đọc từ đây; bỏ key i18n `footer.address` và `*.effectiveDate`; `home.ctaCallHotline` nhận `{{phone}}`.
- `components/legal/LegalSection.tsx` (mới): khối mục + danh sách liên hệ dùng chung cho `Terms`/`Privacy`.
- `Terms.tsx` (20 mục): sửa mốc hoàn tiền đúng code backend (huỷ ≤2h sau đặt và còn ≥4h tới giờ nhận: 100%; còn ≥3 ngày: 100%; ≥1 ngày: 50%; còn lại 0%), mức hoàn chỉ là gợi ý và Pimi chốt, yêu cầu huỷ gửi trong app kèm tài khoản nhận tiền; thêm mục đặt lịch xem phòng, mã giảm giá (bên chịu: Pimi trừ vào hoa hồng, chủ nhà trừ vào tiền nhận; hoàn tiền tính trên số thực trả), cộng tác viên, gói thành viên, khoá KYC sau 5 lần thất bại; bỏ cam kết "hoàn trong 7 ngày làm việc".
- `Privacy.tsx` (14 mục): thêm bên xử lý dữ liệu thật — Google Gemini (đọc giấy tờ, viết tin, nhập bảng tính), Tingee (QR/đối soát), Zalo ZNS, FCM, SMTP, VietMap, AWS S3; quyền camera/thư viện ảnh; bỏ cam kết "xoá hồ sơ KYC bị từ chối sau 90 ngày" (hệ thống không có tác vụ này) và thay bằng lưu trong thời gian cần thiết; thêm cơ chế dọn ảnh mồ côi sau ~24h; thời hạn xử lý yêu cầu xoá dữ liệu theo pháp luật thay vì cam kết 30 ngày.
- Nhãn "Hotline 24/7" đổi thành "Hotline" (giờ làm việc ở trang Liên hệ là 08:00–20:00).

**Đã kiểm tra:** `tsc -p tsconfig.app.json` sạch; mở `/terms`, `/privacy`, `/contact`, `/faq`, `/` trên trình duyệt — không còn số/email/địa chỉ cũ, link `tel:` và `mailto:` đúng. Repo chưa có cấu hình ESLint nên chưa lint.

**Lưu ý:** tên đơn vị "Công ty TNHH Pimi Nest" và người đại diện giữ như bản cũ; đã bỏ hai dòng "[Bổ sung mã số doanh nghiệp / trụ sở đăng ký]" — nên thêm lại mã số doanh nghiệp khi có. Nội dung là bản soạn theo cách hệ thống hoạt động, cần luật sư rà soát trước khi dùng chính thức (giữ hộ tiền, giới hạn trách nhiệm 6 tháng, lưu chứng từ 5 năm, dữ liệu cá nhân).

## 2026-11-13 — Nhập mã voucher trong modal đặt phòng ngắn hạn

**Vì sao:** Tính năng voucher giảm giá (xem log bff-for-pimi cùng ngày).

**Thay đổi:**
- `ShortTermBookingPanel`: ô nhập mã + Áp dụng; báo giá hiện giá gốc, dòng "Voucher X −N" và "Cần thanh toán"; mã sai/hết hạn/hết lượt hiện lỗi dưới ô nhập và báo giá tự chạy lại không kèm mã; `voucherCode` nằm trong `BookingSelection` gửi khi tạo đơn.
- `BookingPayment`: dòng "Giá gốc − voucher (−N)" khi đơn có voucher. Types `BookingQuote`/`Booking`, i18n vi/en.
- Đã thử trên trình duyệt với backend local: 900.000đ − 80.000đ = 820.000đ; mã không tồn tại báo lỗi và về giá gốc.

## 2026-11-11 — Đặt phòng ngắn hạn: chọn thời gian trong modal khi bấm "Đặt Phòng & Thanh Toán"

**Vì sao:** Khối chọn ngày/giờ nằm trong sidebar trang chi tiết; nút "Đặt Phòng & Thanh Toán" chỉ cuộn tới khối đó khi chưa chọn, và bị mờ khi báo giá chưa xong — người dùng không biết nút có hoạt động không. Đổi sang cùng trải nghiệm với app mobile: bấm nút → modal chọn thời gian → Xác nhận / Hủy.

**Thay đổi:**
- `components/booking/ShortTermBookingModal.tsx` (mới): modal "Chọn thời gian thuê" bọc `ShortTermBookingPanel` (giữ nguyên logic chọn theo ngày/theo giờ + báo giá do server tính). **Xác nhận** chỉ bấm được khi đã chọn đủ và server báo giá được; bấm xong tạo đơn (`bookingApi.createBooking`) rồi chuyển sang `/payment/<id>`. **Hủy** (nút Hủy, nút ✕, Esc) đóng modal và bỏ lựa chọn; bấm nền mờ KHÔNG đóng (tránh mất lựa chọn do bấm nhầm). Đang tạo đơn: khoá các nút, Xác nhận hiện vòng xoay + "Đang tạo đơn...". Lỗi tạo đơn (phòng vừa có người đặt, chưa cấu hình ngân hàng/QR...) hiện ngay trong modal để đổi lựa chọn thử lại. Khoá cuộn trang nền khi mở, trả lại khi đóng; mobile hiện dạng bottom sheet, desktop hộp giữa màn hình.
- `pages/RoomDetail.tsx`: bỏ khối chọn thời gian khỏi sidebar và các state `selection`/`quoteOk`/`bookingSubmitting`/`bookingPanelRef`; nút đặt phòng (sidebar + thanh CTA mobile) luôn bấm được — chưa đăng nhập vẫn báo cần đăng nhập và chuyển tới trang đăng nhập như cũ, đã đăng nhập thì mở modal; chuyển sang phòng khác bằng client-side nav thì đóng modal.
- `i18n` vi/en: thêm `booking.modalTitle`, `booking.modalCancel`, `booking.modalConfirm`.

**Đã kiểm tra (web chạy thật localhost:5173, backend local, tài khoản khách thử đã xoá sau đó):** trang không còn khối chọn thời gian, nút luôn bấm được; modal mở, nền khoá cuộn; chọn theo giờ ngày 12/11 lúc 10:00 → báo giá 2 giờ × 150.000đ = 300.000đ và Xác nhận bật; chưa cấu hình ngân hàng → lỗi "Hệ thống chưa cấu hình tài khoản ngân hàng..." hiện trong modal, Xác nhận bật lại; Esc đóng modal và trả lại cuộn trang; tạm cấu hình ngân hàng thử → Xác nhận → chuyển `/payment/<id>`. `tsc -p tsconfig.app.json` sạch.

**Chưa kiểm tra / lưu ý:** giao diện mobile (bottom sheet) và lịch chọn khoảng ngày của chế độ "theo ngày" chưa thử (mới thử chế độ theo giờ); ảnh chụp của pane trình duyệt không hiện modal nên chưa xem trực quan bố cục (kiểm tra bằng DOM: modal `fixed` phủ toàn màn hình, hộp rộng 448px căn giữa). ESLint của repo này không chạy được do cấu hình có sẵn.

## 2026-10-15 — Thẻ phòng / chi tiết hiện cả giá NGÀY lẫn giá GIỜ khi thuê ngắn hạn (bước 4)

**Vì sao:** Backend đã tách thuê ngắn hạn thành 2 hình thức (giá ngày, giá giờ); thẻ phòng và trang chi tiết vẫn đọc 3 cột giá cũ (`shortTermPrice/Unit/DurationValue` — bản đại diện = giá ngày, không có thì giá giờ) nên phòng bán cả 2 chỉ hiện 1 giá.

**Thay đổi:**
- `utils/roomPrice.ts`: `getShortTermPrices` đọc `shortTermDayPrice`/`shortTermHourPrice` (dữ liệu cũ chỉ có 1 giá + 1 đơn vị thì quy theo đơn vị đó); `getRoomPriceDisplay` tìm ngắn hạn: giá chính = giá ngày (hoặc giá giờ nếu phòng chỉ bán theo giờ), `secondary` = giá giờ khi phòng bán cả 2; bỏ khái niệm "block" ở ngắn hạn (`durationValue` luôn 1).
- `RoomCard`: hiện thêm giá phụ cạnh giá chính ("600.000đ / day | 75.000đ / hour"). `RoomDetail`: ô thông số và hộp giá ở sidebar hiện thêm giá giờ; `canBookShortTerm` dùng `hasRoomPriceForTerm(room, 'SHORT_TERM')` (có giá ngày hoặc giờ) thay cho `shortTermPrice` cũ; `effectivePrice` của JSON-LD/SEO ưu tiên giá ngày/giờ mới.
- Cố ý KHÔNG đổi API/xoá cột giá cũ ở backend (tìm kiếm/sắp xếp/lọc giá và app cũ còn đọc chúng); web đã hết phụ thuộc vào chúng ngoài bước quy đổi dữ liệu cũ.
- App mobile làm cùng ngày (xem log phongtroapp).

**Đã kiểm tra (trình duyệt, backend local):** thẻ Phòng A1 ở trang chủ hiện "600.000đ / day 75.000đ / hour"; chi tiết `?term=SHORT_TERM`: hộp giá "600.000đ / day, 75.000đ / hour", ô thông số "Short-term price 600.000đ / day 75.000đ / hour"; `tsc -p tsconfig.app.json` sạch, `oxlint` không cảnh báo mới. **Chưa kiểm tra:** giao diện điện thoại (thẻ có thêm giá phụ trong ô overlay hẹp), trang danh sách `/rooms` ở tab ngắn hạn, sắp xếp/lọc giá của phòng có cả 2 giá vẫn so theo giá ngày.

## 2026-10-15 — Đặt phòng ngắn hạn: chọn THEO NGÀY hoặc THEO GIỜ, báo giá + giờ nhận/trả thật (bước 3)

**Vì sao:** Backend (bff-for-pimi, cùng ngày) tách thuê ngắn hạn thành 2 hình thức: theo ngày (chọn ngày nhận/trả, giờ theo cài đặt phòng — mặc định 14:00/11:00) và theo giờ (giờ bắt đầu + số giờ). Trang chi tiết cũ chỉ có lịch chọn khoảng ngày + 2 ô giờ (chỉ phòng PER_HOUR), tự coi hình thức theo đơn vị giá của phòng.

**Thay đổi:**
- `components/booking/ShortTermBookingPanel.tsx` (mới) thay khối chọn ngày/giờ + báo giá cũ ở sidebar `RoomDetail`: nút chuyển "Thuê theo ngày / theo giờ" (chỉ khi phòng bán cả 2). *Theo ngày:* dùng lại `DateRangeCalendar` (ngày bận = các đêm từ `startDate` tới trước `endDate`, ngày trả vẫn nhận được khách mới), ghi chú giờ nhận/trả của phòng. *Theo giờ:* ô ngày (`min` = hôm nay), giờ bắt đầu (`type=time`, bật sau khi chọn ngày), số giờ bằng nút −/+ trong [min, max] của phòng, "Kết thúc lúc …", khung giờ nhận khách; kiểm tra phía web (giờ đã qua, ngoài khung, ngoài khoảng giờ). Báo giá do server trả: "N đêm/giờ × đơn giá = tổng", giảm giá theo bậc, ghi chú chặn trần giá một đêm, giờ nhận/trả thật (hiển thị theo `Asia/Ho_Chi_Minh`); lỗi 400/409 hiện nguyên thông báo server.
- `pages/RoomDetail.tsx`: bỏ state/effect/hàm ngày giờ cũ (`checkIn/OutDate`, `checkIn/OutTime`, `isHourlyRoom`, `combineDateAndTime`, fetch availability, modal lịch); thay bằng `selection` + `quoteOk` từ panel (`key={room.id}` để dựng lại state khi đổi phòng); `handleBookAndPay` gửi `bookingApi.createBooking(room.id, selection)`, thiếu lựa chọn thì cuộn tới panel (mobile) + toast; nút đặt bị khoá khi báo giá không thành công.
- `utils/shortTermBooking.ts` (mới): cấu hình thuê ngắn hạn của phòng, tiện ích ngày/giờ VN (`vnInstant`, `vnToday`...), `validateHourlySelection`, `hourlyEndLabel`. `services/bookingApi.ts`: `createBooking`/`getQuote` nhận `BookingTimePayload`; `BookingQuote`/`BusyRange` mở rộng. `services/roomApi.ts` + `types/index.ts`: map thêm giá ngày/giờ, giờ nhận/trả, min/max giờ, khung giờ, đệm. i18n vi/en (`booking.*`).
- Lỗi đã gặp và sửa: lần đầu panel báo giá lặp vô hạn (hơn 1.700 request → 429) vì `fromDateKey(hourDate)` tạo `Date` mới mỗi lần render làm `selection` đổi identity liên tục; sửa bằng `useMemo` cho ngày + effect báo giá phụ thuộc khoá chuỗi của lựa chọn — sau đó chỉ 1 request mỗi lần chọn.
- App mobile làm cùng ngày (xem log phongtroapp).

**Đã kiểm tra (trình duyệt, backend local):** Phòng A1 — theo giờ: "2 hour(s) × 75.000đ = 150.000đ", 09:00→11:00 ngày 16/10; theo ngày (20→23/10): "3 night(s) × 600.000đ = 1.800.000đ", nhận 14:00 / trả 11:00; không còn vòng lặp (1 request khi đổi lựa chọn); `tsc -p tsconfig.app.json` + `oxlint` sạch. **Chưa kiểm tra:** bấm "Book & Pay" thật (DB dev chưa cấu hình tài khoản ngân hàng nhận tiền), giao diện điện thoại (CTA cố định cuộn tới panel), phòng chỉ bán 1 hình thức, hiển thị ngày bận từ đơn theo giờ trên lịch; thẻ phòng ở danh sách vẫn chỉ hiện 1 giá (bước 4).

## 2026-10-13 — Giá phòng theo đúng loại hình đang tìm (ngắn/dài hạn) và đúng đơn vị ở danh sách + chi tiết

**Vì sao:** Yêu cầu mới: tìm loại hình nào thì hiển thị giá của loại đó với đúng đơn vị cài đặt của phòng; đơn vị tháng/năm chỉ thuộc dài hạn, giờ/ngày chỉ thuộc ngắn hạn. Web trước đó: `RoomCard` ở tìm ngắn hạn mà phòng thiếu giá ngắn hạn thì lấy giá dài hạn thay; trang chi tiết luôn hiện `room.price` + "/ tháng" (0đ với phòng chỉ có giá ngắn hạn), ô giá sidebar/thanh dưới mobile hard-code "/ tháng", luôn vào luồng "Book & Pay" nếu phòng có giá ngắn hạn kể cả khi đang tìm dài hạn; phòng gợi ý luôn lấy từ danh sách ngắn hạn; tiêu đề lọc giá luôn ghi "VNĐ / Tháng".

**Thay đổi:**
- `utils/roomPrice.ts` (mới, cùng quy tắc với app mobile): `getRoomPriceDisplay(room, term)` — có `term` thì CHỈ lấy giá loại đó (thiếu → `amount` undefined, không thay bằng giá loại kia); không có `term` (Yêu thích/Đã xem) giữ cách cũ (ngắn hạn nếu có, không thì dài hạn, kèm đúng đơn vị). Thêm `hasRoomPriceForTerm`, `resolveRoomPriceTerm`, `formatPriceUnit`.
- `RoomCard`: dùng util; ẩn nhãn giá khi không có giá loại đang tìm; link chi tiết gắn `?term=` khi biết loại hình (`RoomList` và 2 mục ngắn hạn ở `Home` truyền `priceTerm`).
- `RoomDetail`: đọc `?term=` → `viewTerm`; ô giá chính + sidebar + thanh dưới mobile hiện giá/đơn vị của loại đang xem (giá loại còn lại là ô phụ nếu phòng có, nhãn mới `roomDetail.longTermPrice`); `canBookShortTerm` thêm điều kiện `viewTerm === 'SHORT_TERM'` (dài hạn → "Request A Viewing"); phòng gợi ý lấy theo loại đang xem (`roomApi.getRooms` thêm tham số `rentalTermType`); redirect đăng nhập giữ `?term=`.
- `RoomFilterBar`: tiêu đề khoảng giá theo loại hình (`roomFilterBar.priceRangeLabelShortTerm`: "VNĐ / Giờ Hoặc Ngày"); i18n vi/en.
- Backend/app mobile: xem log bff-for-pimi và phongtroapp cùng ngày (phòng thiếu giá loại hình đang tìm không còn trong kết quả).

**Đã kiểm tra (trình duyệt, backend local; phòng A1 đủ 36.000.000/năm + 150.000/giờ×2, B1 chỉ dài hạn):** tìm dài hạn ra A1 "…đ / year", B1 "…đ / month"; tìm ngắn hạn chỉ ra A1 "150.000đ / 2 hour" với link `?term=SHORT_TERM`; chi tiết `?term=LONG_TERM`: "Rent Price 36.000.000đ / year", giá phụ ngắn hạn, nút "Request A Viewing"; chi tiết `?term=SHORT_TERM`: giá chính "150.000đ / 2 hour", giá phụ dài hạn, "Book & Pay"; `tsc -p tsconfig.app.json` sạch. **Chưa kiểm tra:** tiêu đề lọc giá theo tab ngắn hạn trên giao diện, giao diện mobile, luồng đăng nhập quay lại giữ `?term=`; Yêu thích/Đã xem giữ hiển thị theo giá riêng của phòng (chưa lọc theo loại hình).

## 2026-10-10 — Deploy: build production trỏ link lịch hẹn sang bizpimi.vn

**Vì sao:** `AppointmentRedirect.tsx` (trang trung chuyển link "Xem chi tiết" lịch hẹn trong tin ZNS, `pimi.vn/appointment/{id}.{env}`) chuyển sang web chủ nhà theo `VITE_OWNER_WEB_URL`, mặc định rơi về `https://pimi-web-for-house-owner.vercel.app`. Workflow deploy không ghi biến này nên bản production sẽ chuyển người dùng sang bản Vercel cũ thay vì `bizpimi.vn`. `VITE_OWNER_WEB_TEST_URL` mặc định trùng `VITE_OWNER_WEB_URL`, không cần đặt riêng.

**Thay đổi:** `.github/workflows/deploy-product.yml` — bước "Write .env.production" thêm `VITE_OWNER_WEB_URL=https://bizpimi.vn` (giá trị công khai nên ghi thẳng trong workflow, không cần tạo secret).

**Chưa đặt (cố ý):** `VITE_TEST_SITE_URL` (chỉ dùng để chuyển link hoá đơn/lịch hẹn của môi trường test sang bản Vercel test — giữ mặc định).

## 2026-10-10 — Deploy: upload file .well-known đúng Content-Type; ghi nhận pipeline đang lỗi

**Vì sao:** `https://pimi.vn/.well-known/apple-app-site-association` và `assetlinks.json` trên production vẫn trả HTML của SPA (`x-cache: Error from cloudfront`, `last-modified` 4/10) nên Universal Links / App Links chưa chạy. Bucket `pimi-web-user-product` chưa có thư mục `.well-known`, lần ghi cuối 4/10 — chưa có lần deploy nào sau khi code deep link được merge vào `product`.

**Nguyên nhân (đã xác minh):** Các run "Deploy product to AWS" #3–#6 (mới nhất #6, commit b39174b) thất bại ở bước cấu hình AWS với lỗi `Input required and not supplied: aws-region` — biến `AWS_REGION` (repository/environment variable) chưa được tạo trên GitHub, nên workflow dừng trước khi upload gì lên S3.

**Thay đổi:** `.github/workflows/deploy-product.yml` thêm bước "Upload app-link files" sau `s3 sync`: `aws s3 cp` hai file trong `dist/.well-known/` với `Content-Type: application/json` + `Cache-Control: public,max-age=300`. Lý do: `apple-app-site-association` không có đuôi nên `s3 sync` gán kiểu nhị phân + cache 1 năm (iOS cần application/json, trả thẳng 200, không redirect; cache ngắn để sửa danh sách đường dẫn không phải chờ).

**Cần làm ngoài code (chủ repo):** (1) GitHub → Settings → Variables: `AWS_REGION=ap-southeast-1`, `AWS_S3_BUCKET=pimi-web-user-product`, `AWS_CLOUDFRONT_DISTRIBUTION_ID=EENUPSS9B3NBJ`; secret `AWS_DEPLOY_ROLE_ARN`. (2) Trust policy của role `pimi-web-user-deploy-role` hiện chỉ cho `sub = repo:letrunghieu0803/pimi-web-for-user:ref:refs/heads/product`; workflow lại dùng `environment: production` nên token OIDC có `sub = repo:letrunghieu0803/pimi-web-for-user:environment:production` → cần thêm sub này vào trust policy (hoặc bỏ `environment:` khỏi workflow).

**Đã kiểm tra:** YAML hợp lệ, 10 bước đúng thứ tự; `vite build` chép `public/.well-known/*` vào `dist/.well-known/`.

## 2026-10-07 — AASA: nhận thêm link hoá đơn /invoice/*

**Thay đổi:** `public/.well-known/apple-app-site-association` thêm `/invoice/*` (app đã có màn xem hoá đơn công khai). `assetlinks.json` không đổi (Android lọc theo đường dẫn ở `AndroidManifest.xml`).

**Đã kiểm tra:** JSON hợp lệ. Nhắc lại: phải deploy với `Content-Type: application/json` cho file không có đuôi (xem mục cùng ngày bên dưới).

## 2026-10-07 — File xác thực domain cho deep link vào app (Universal Links / App Links)

**Vì sao:** Để link pimi.vn mở thẳng app Pimi khi đã cài (xem log phongtroapp cùng ngày).

**Thay đổi:** `public/.well-known/apple-app-site-association` (appID `H3HQ9LLS3Q.com.piminest.prod`; chỉ `/rooms/*`, `/room-groups/*`, `/news/*`, `/payment/*`, `/bookings`, `/appointments`, `/appointment/*` — không có `/invoice/*`) và `public/.well-known/assetlinks.json` (package `com.phongtroapp`, chỉ fingerprint SHA-256 chứng chỉ release; cố tình KHÔNG thêm fingerprint debug vì keystore debug mặc định ai cũng có).

**Khi deploy (quan trọng):** `apple-app-site-association` không có đuôi file — phải upload lên S3 với `Content-Type: application/json` (mặc định S3 gán octet-stream thì iOS có thể từ chối); không được redirect. Hiện `https://pimi.vn/.well-known/...` trả 200 `text/html` (SPA fallback về index.html) nên trước khi deploy file là chưa hoạt động. Sau deploy kiểm tra: `curl -I https://pimi.vn/.well-known/apple-app-site-association` phải 200 + `application/json`. iOS cache AASA qua CDN của Apple (có thể trễ vài giờ–1 ngày); Android xác minh lúc cài/cập nhật app.

**Đã kiểm tra:** `vite build` đưa cả 2 file vào output; JSON hợp lệ.

## 2026-10-07 — Chế độ Bearer dự phòng khi trình duyệt chặn cookie (văng sau đăng nhập trên điện thoại)

**Vì sao:** Phản hồi: đăng nhập trên web bằng điện thoại bị văng ngay. Phiên web nằm hoàn toàn trong cookie httpOnly do API (domain khác site với web) set — iOS Safari/WebKit và webview chặn cookie bên thứ ba nên sau khi đăng nhập cookie không được lưu → `GET /users/me` 401 `000127` → refresh cũng hỏng → bị đăng xuất.

**Thay đổi:** Thêm chế độ Bearer dự phòng (`src/services/bearerSession.ts`): token từ body login giữ trong bộ nhớ làm "ứng viên"; nếu request có xác thực đầu tiên trả 401 `000127` thì lưu token vào localStorage (`pimi_bearer_session_user`) và thử lại với `Authorization: Bearer` (backend bỏ qua CSRF khi có header). Refresh dùng Bearer refresh token, logout gửi `{refreshToken}` rồi xoá phiên, socket gửi `auth.token`. Trình duyệt dùng cookie được thì giữ nguyên hành vi cũ (ứng viên bị bỏ khi `GET /users/me` thành công, token không bao giờ vào localStorage). Đánh đổi: ở chế độ Bearer token nằm trong localStorage nên lộ nếu có XSS — chỉ áp dụng khi cookie không dùng được. Giải pháp lâu dài: đưa API về cùng site với từng web (CloudFront `/api/*`).

**Đã kiểm tra:** `tsc -p tsconfig.app.json` sạch, `vite build` OK. Sửa thêm: request thử lại sau refresh luôn gắn lại access token mới (không giữ header cũ). CHƯA thử trên iPhone/Safari thật (backend: e2e `sessions.e2e-spec.ts` có ca Bearer thuần, 8/8).

## 2026-10-06 — Đồng bộ với app: hồ sơ thật, bảo mật tài khoản, bộ lọc từ backend, bỏ dữ liệu giả

**Vì sao:** Rà soát web↔app. Hồ sơ chỉ lưu localStorage (giả), bộ lọc/khu vực hot dùng danh sách cứng, nhiều chỗ mock.

**Thay đổi:** `Profile` đọc/lưu thật (`/users/me`), huy hiệu xác thực theo `isVerified`, số lịch hẹn thật; đổi mật khẩu, đổi email (OTP), khoá tài khoản, kích hoạt lại ở Login. Quận/loại phòng/tiện ích/khu vực hot lấy từ `search-facets` (lọc theo `city`). Bỏ: form Liên hệ giả, số liệu Home cứng, nút điền tài khoản mẫu, fallback tin tức mock, `mockData.ts`, `NewsArticleModal`. Thông báo cập nhật realtime (`notification:new`); chuỗi tiếng Việt cứng → i18n vi/en, `alert()` GPS → toast. **Bỏ qua KYC khách thuê:** backend chặn RENT_USER ở `POST /images/list`.

**Đã kiểm tra:** `tsc -p tsconfig.app.json` sạch; `vite build` OK. CHƯA chạy trên trình duyệt.

## 2026-10-06 — Khoảng giá theo loại hình tìm kiếm

**Vì sao:** Backend giờ lọc/sắp xếp tìm ngắn hạn theo giá ngắn hạn (đồng/ngày-giờ); các nút khoảng giá cũ (<3tr…>8tr) là giá tháng nên không còn hợp.

**Thay đổi:** `utils/priceRanges.ts` (mới): ngắn hạn `<300k / 300–500k / 500k–1tr / >1tr` (id `s0-300k`…), dài hạn giữ nguyên id cũ (`0-3m`…, URL cũ chạy tiếp).
`RoomFilterBar` hiện bộ khoảng giá theo công tắc ngắn/dài hạn và reset về "tất cả" khi đổi loại hình; `Home` ô tìm nhanh (dẫn tới danh sách ngắn hạn) dùng khoảng giá ngắn hạn;
`roomApi` quy đổi theo loại hình (id không thuộc loại hình đang tìm = không lọc). i18n `home.shortPrice*`.

**Đã kiểm tra:** `tsc` sạch; chạy thật: `/rooms?priceRange=s300k-500k` gọi API với `minPrice=300000&maxPrice=500000&rentalTermType=SHORT_TERM`, bộ lọc hiện nhãn ngắn hạn.

## 2026-10-06 — Huỷ đặt phòng ngắn hạn + theo dõi hoàn tiền

**Vì sao:** Đặt phòng ngắn hạn đã thanh toán chưa có cách huỷ/hoàn tiền (xem log bff cùng ngày).

**Thay đổi:** `CancelBookingModal` — xem trước hậu quả: đơn CHƯA thanh toán huỷ ngay; đơn ĐÃ thanh toán hiện mức hoàn GỢI Ý theo chính sách (2 giờ đầu + còn ≥ 4 giờ: 100%; ≥ 3 ngày: 100%; ≥ 1 ngày: 50%; còn lại: không hoàn — mốc tô đậm), nhập tài khoản nhận hoàn, gửi yêu cầu cho Pimi
(ghi rõ mức chính thức do Pimi xác nhận, phòng vẫn giữ cho tới khi duyệt). `RefundStatusNote` hiện trạng thái: chờ xem xét / đã duyệt (X% = Y) / đã hoàn (mã giao dịch) / bị từ chối. Trang thanh toán đặt phòng: nút huỷ cho đơn chờ thanh toán và đã thanh toán, khối "đã huỷ"; lịch sử thuê: đơn đã
huỷ nhưng từng thanh toán vẫn hiện kèm trạng thái hoàn tiền, nút "Huỷ đặt phòng" cho đơn PAID chưa có yêu cầu. i18n `bookingCancel.*`.

**Đã kiểm tra:** `tsc` sạch; chạy thật với backend cục bộ: đơn đặt 1 giờ trước, nhận phòng sau 5 ngày → gợi ý 100% (tô đậm dòng 2 giờ đầu) → gửi yêu cầu → thẻ đổi thành "đang chờ Pimi xem xét"; đơn đã duyệt 50% hiện "hoàn 50% = 500.000đ".
Chưa thử trên UI: huỷ ngay đơn chưa thanh toán ở trang thanh toán.

## 2026-10-06 — Thông báo khi thanh toán thành công + thẻ phòng đúng giá theo loại hình

**Vì sao:** Khi webhook xác nhận, trang thanh toán chỉ lặng lẽ đổi giao diện — khách đang nhìn app ngân hàng/tab
khác dễ bỏ lỡ. Thẻ phòng trong mục dài hạn có thể hiện giá ngắn hạn của phòng toà "cả hai".

**Thay đổi:** `BookingPayment.tsx` và `InvoiceDetail.tsx` hiện toast "Thanh toán thành công! Đã nhận X đ…" đúng lúc
trạng thái chuyển từ chờ thanh toán sang đã thanh toán (không báo khi mở lại đơn đã thanh toán từ trước); chuông
thông báo vẫn nhận thông báo từ backend qua socket như cũ. `RoomCard` thêm prop `priceTerm` — mục ngắn hạn hiện giá
ngắn hạn, mục dài hạn hiện giá dài hạn (`RoomList`, `Home` truyền vào; yêu thích/đã xem giữ cách cũ). Danh sách ngắn
hạn chỉ còn phòng có giá ngắn hạn do backend lọc (xem log bff cùng ngày).

**Đã kiểm tra:** `tsc` sạch; chạy thật trang hoá đơn công khai với backend cục bộ: đổi hoá đơn sang PAID trong DB →
toast "Payment successful! We received 2.500.000 đ for this invoice." xuất hiện, trang chuyển sang "đã thanh toán".
Chưa thử luồng `BookingPayment` trên giao diện (cần đăng nhập người thuê; cùng cơ chế toast) và `RoomCard`/`priceTerm`.

## 2026-10-06 — Trang hoá đơn công khai tự cập nhật khi khách đã thanh toán

**Vì sao:** Trang `/invoice/:token` chỉ tải 1 lần nên khách quét QR trả tiền xong vẫn thấy mã QR cho tới khi tải lại
(trang đặt phòng và các màn app/owner đã có poll, riêng trang này thiếu).

**Thay đổi:** `pages/InvoiceDetail.tsx` — hoá đơn `PENDING_PAYMENT`/`OVERDUE` tự hỏi lại server mỗi 5 giây (bỏ
qua khi tab ẩn, lỗi mạng thoáng qua giữ nguyên dữ liệu đang hiển thị) và làm mới ngay khi tab hiện lại (khách
quay từ app ngân hàng về).

**Đã kiểm tra:** `tsc` sạch; chạy thật với backend cục bộ: mở trang hoá đơn chờ thanh toán, đổi hoá đơn sang PAID
trong DB, trang tự chuyển "hoá đơn đã được thanh toán" sau ~4 giây không cần tải lại. (Pane trình duyệt ở trạng
thái tab ẩn nên phải giả lập `document.hidden=false` khi thử.)

## 2026-10-06 — Số tiền luôn hiển thị đủ dạng 3.500.000đ

**Vì sao:** Giá phòng đang rút gọn "3,5 triệu" / "3.5 tr" (thẻ phòng, chi tiết phòng, lịch sử, bản đồ),
yêu cầu thống nhất mọi số tiền dạng chấm ngăn cách hàng nghìn.

**Thay đổi:** thêm `utils/money.ts` (`formatMoney`/`formatVnd`); `RoomCard`, `RoomDetail`,
`BookingHistory`, `ViewingConfirmationPanel`, nhãn giá trên bản đồ `RoomList`, `BookingPayment`,
`InvoiceDetail` đều dùng chung; nhãn khoảng giá bộ lọc ("Dưới 3 triệu"...) đổi sang số đầy đủ (vi/en);
dữ liệu mẫu địa điểm hot.  Khoá i18n `roomCard.million` không còn được dùng ở code (chưa xoá khỏi file dịch).

**Đã kiểm tra:** `npx tsc --noEmit` sạch.

## 2026-10-04 — Đổi favicon sang logo chim cánh cụt

**Vì sao:** Thay favicon cũ bằng logo mới (chim cánh cụt) cho 3 trang production (pimi.vn,
bizpimi.vn, piminest.com).

**Thay đổi:**
- Thêm `favicon.png` (512), `favicon-32.png`, `apple-touch-icon.png` (180) từ ảnh gốc, sửa thẻ
  `<link rel="icon">` trong `index.html`, xoá `favicon.svg` cũ.
- `firebase-messaging-sw.js` (icon thông báo đẩy) + logo trong JSON-LD (`Home.tsx`,
  `NewsDetail.tsx`) đổi `/favicon.svg` → `/favicon.png`.
- Bản đang chạy trên S3 được vá trực tiếp (index.html + service worker + file icon, invalidate
  CloudFront) thay vì build lại, nên JSON-LD trong bundle vẫn trỏ `/favicon.svg` (file cũ còn trên
  S3) cho tới lần deploy build mới.

**Đã kiểm tra:** `npx tsc --noEmit` không đụng tới (chỉ sửa chuỗi). Live: pimi.vn trả đúng thẻ icon mới, 3 file PNG HTTP 200.

## 2026-10-02 — Giới hạn cửa sổ đặt lịch xem phòng: cách hiện tại 30 phút - 7 ngày

**Vì sao:** Backend (xem `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) thêm giới hạn: slot chỉ đặt
được nếu cách hiện tại ít nhất 30 phút và trong vòng 7 ngày tới. `ViewingSlotPicker.tsx` (lịch chọn
slot) đọc `isOpen` thẳng từ API public grid — field này giờ backend đã tự lọc đúng theo giới hạn
mới, nên **không cần sửa logic component nào cả**, slot/ngày ngoài cửa sổ tự động hiện khoá/gạch
ngang như khi chủ nhà khoá riêng.

**Thay đổi:**
- `services/appointmentAvailabilityApi.ts`: chỉ cập nhật comment giải thích `isOpen: false` giờ có
  2 nguyên nhân (chủ nhà khoá riêng HOẶC ngoài cửa sổ đặt lịch), không đổi code.
- `i18n/locales/{vi,en}/errors.json`: thêm bản dịch lỗi `000236` — phòng trường hợp slot hết hạn
  ngay lúc khách đang điền form (lưới đã tải trước đó, "now" trôi qua trong lúc thao tác), submit
  sẽ bị BE từ chối với thông báo rõ ràng thay vì lỗi chung chung.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Không cần live-test riêng UI — logic
lọc nằm hoàn toàn ở BE (đã verify qua API thật, xem log BE), FE chỉ đọc lại đúng field `isOpen` sẵn
có, hành vi UI (khoá/gạch ngang slot và ngày) đã được component xử lý từ trước.

## 2026-09-30 — Trang xem chi tiết lịch hẹn công khai cho người xem hộ (link trong tin ZNS)

**Vì sao:** Backend (xem `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) thêm tin ZNS xác nhận đặt
lịch thành công gửi tới SĐT liên hệ khách nhập lúc đặt. Nút "Xem chi tiết" trong tin đó cần 1
trang đích: nếu "xem hộ" (viewerType=PROXY), người nhận thường không có tài khoản Pimi nên phải
xem được KHÔNG cần đăng nhập (qua token); nếu "tự đi xem" (SELF), người nhận chính là chủ tài
khoản đã đặt lịch, chỉ cần đưa về trang danh sách lịch hẹn đã đăng nhập sẵn.

**Thay đổi:**
- Trang mới `pages/AppointmentPublicView.tsx`, route `/appointment-view/:composite` — đọc
  `{appointmentId}.{viewToken}.{env}` (viewToken RỖNG = SELF). Cùng cơ chế redirect-theo-môi-trường
  với `InvoiceDetail.tsx` (domain nút ZNS khoá cứng pimi.vn, bản production chỉ gọi được
  api.pimi.vn). Token rỗng → điều hướng `/appointments?highlight=<id>` (TenantAppointments.tsx đã
  sẵn hỗ trợ tham số này). Token có giá trị → gọi `GET /appointments/public/:id?token=` (không cần
  đăng nhập), tái dùng NGUYÊN `ViewingConfirmationPanel.tsx` để render (đúng layout/nội dung với
  panel xác nhận hiện ngay lúc đặt thành công, không viết lại UI mới).
- `services/appointmentApi.ts` thêm `getPublic(id, token)`.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch, `npm run lint` không phát sinh cảnh
báo mới. Live-test qua Browser pane (dev server cục bộ đang chạy sẵn của người dùng + BE cục bộ,
đã `prisma db push` áp cột `viewToken` mới): `/appointment-view/malformed` → "liên kết không hợp
lệ"; `/appointment-view/<id>..prod` (token rỗng) → điều hướng đúng
`/appointments?highlight=<id>`; `/appointment-view/<id>.<token>.prod` (id/token không tồn tại) →
gọi đúng API, nhận 404, hiện đúng "lịch hẹn không tồn tại".

## 2026-09-30 — Báo rõ cho người dùng khi phiên đăng nhập đã mất thật (không chỉ để lỗi thô trồi lên)

**Vì sao:** Phát hiện qua live-test cục bộ — `isAuthenticated` (AuthContext) chỉ dựa vào hồ sơ
cache trong `localStorage`, không xác thực lại với server, nên navbar vẫn hiện "đã đăng nhập" dù
cookie phiên thật đã mất (hết hạn cả access lẫn refresh, hoặc bị xoá). Hệ quả: người dùng điền hết
1 form dài (vd đặt lịch xem phòng) rồi mới thấy lỗi thô "Thiếu token xác thực" — không có hướng
dẫn gì để biết cần làm gì tiếp theo.

**Thay đổi:**
- `services/axiosClient.ts`: thêm `SESSION_EXPIRED_EVENT` — bắn ra (qua `window.dispatchEvent`,
  1 lần duy nhất cho tới khi có phiên mới) đúng lúc luồng tự làm mới token ngầm (thêm hôm
  2026-09-29) xác nhận phiên đã mất THẬT (refresh cũng thất bại), không phải chỉ access token hết
  hạn tạm thời.
- `context/AuthContext.tsx`: lắng nghe sự kiện trên — dọn sạch `user` (navbar tự chuyển về "chưa
  đăng nhập", xoá cache localStorage) + hiện toast rõ ràng "Phiên đăng nhập đã hết hạn, vui lòng
  đăng nhập lại". Chỉ báo khi trước đó đang tưởng đã đăng nhập (tránh làm phiền khách vãng lai).
- `i18n/locales/{vi,en}/errors.json`: sửa lại text 000127/000128 (trước đây dịch thô "Thiếu token
  xác thực"/"Token xác thực không hợp lệ") thành cùng 1 câu hướng dẫn hành động rõ ràng — 2 mã này
  luôn cùng ý nghĩa "chưa xác thực", không cần phân biệt.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch, `npm run lint` không phát sinh cảnh
báo mới. Live-test qua Browser pane (dev server cục bộ của chính người dùng, port 5174): tiêm hồ
sơ giả vào `localStorage` rồi reload — xác nhận toast hiện đúng câu, navbar tự chuyển về "Đăng
nhập/Đăng ký", `localStorage` được dọn sạch, và dù nhiều lời gọi nền cùng lúc thất bại 401
(unread-count gọi từ nhiều nơi) chỉ hiện đúng 1 toast (không spam).

## 2026-09-30 — Sửa form đặt lịch: chuyển tab "Xem hộ" không xoá dữ liệu tự điền của "Chính mình"

**Vì sao:** Phát hiện qua ảnh chụp thật — chọn tab "Xem hộ" vẫn còn nguyên SĐT/email/tên của
chính tài khoản đang đăng nhập (tự điền sẵn cho tab "Chính mình" lúc mở form, `useState` chỉ khởi
tạo 1 lần, đổi tab không đụng tới 3 field này). Sai vì SĐT/email/tên lúc xem hộ phải là của người
sẽ đi xem thay, không phải người đặt lịch.

**Thay đổi:**
- `components/appointment/ViewingBookingForm.tsx`: thêm `handleViewerTypeChange()` — chuyển sang
  "Chính mình" thì tự điền lại đúng thông tin tài khoản đang đăng nhập (phòng trường hợp khách đã
  gõ đè trước đó), chuyển sang "Xem hộ" thì xoá trắng cả 3 field, bắt khách tự nhập thông tin
  người xem hộ.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Chưa live-test qua browser (fix chỉ
đổi state phía client, không qua API — xác minh qua đọc logic trực tiếp thay vì click-through, vì
click-through cần tài khoản đã đăng nhập + phòng còn slot mở).

## 2026-09-30 — Trang trung chuyển cho nút "Xem chi tiết" lịch hẹn trong tin ZNS

**Vì sao:** Tin ZNS "có khách đặt lịch hẹn" gửi tới chủ nhà (xem `bff-for-pimi/DEVELOPMENT_LOG.md`
cùng ngày) có nút "Xem chi tiết" — Zalo bắt buộc domain nút phải là domain ĐÃ XÁC THỰC khai báo cố
định trên OA Manager. `pimi.vn` là domain duy nhất đã xác thực (dùng chung với hoá đơn), nhưng
trang chi tiết lịch hẹn THẬT lại nằm ở Web-Pimi-for-owner (app khác, chỉ deploy trên Vercel, chưa
có subdomain pimi.vn riêng). Cần 1 trang trung chuyển giữ domain pimi.vn rồi tự bắn sang đúng app.

**Thay đổi:**
- Trang mới `pages/AppointmentRedirect.tsx`, route `/appointment/:composite` — đọc
  `{appointmentId}.{env}` từ URL (cùng quy ước nối chuỗi với `/invoice/:composite`), redirect toàn
  trang (`window.location`, khác origin) sang `<OWNER_WEB_ORIGIN>/appointments?highlight=<id>` —
  đúng route + query param `AppointmentList.tsx` bên Web-Pimi-for-owner đã dùng sẵn để cuộn tới +
  làm nổi bật 1 lịch hẹn cụ thể. Không gọi API, không hiển thị nội dung — chỉ chuyển tiếp.
- Domain đích đọc từ `VITE_OWNER_WEB_URL`/`VITE_OWNER_WEB_TEST_URL` (mặc định fallback về domain
  Vercel hiện có của Web-Pimi-for-owner, CHƯA có bản test riêng nên tạm trùng bản production — set
  `VITE_OWNER_WEB_TEST_URL` khi có bản test thật).
- Thêm khoá i18n `appointmentRedirect.*` (vi/en).

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch, `npm run lint` không phát sinh cảnh
báo mới. Live-test qua Browser pane: `/appointment/<id>.test` build đúng URL đích kèm query param
đúng định dạng (redirect thật báo 404 vì bản Vercel test hiện không hoạt động — không liên quan
logic trang này); `/appointment/malformed` (thiếu dấu `.`) hiện đúng trạng thái "liên kết không
hợp lệ" thay vì crash.

## 2026-09-29 — Tự làm mới access token ngầm khi gặp 401/403-CSRF, tránh lỗi hiển thị sai bản chất

**Vì sao:** Phát hiện qua live-test trên server test — gửi lịch hẹn xem phòng bị 403 "Missing or
invalid CSRF token" dù phiên đăng nhập vẫn còn. Nguyên nhân gốc: access token (cookie httpOnly)
chỉ sống 1 ngày, ngắn hơn cookie CSRF/refresh (7 ngày) — phiên mở lâu sẽ có lúc access token hết
hạn giữa chừng, và trước khi FE kịp gọi refresh, request mutate tiếp theo bị CsrfGuard (chạy trước
AuthGuard) chặn nhầm bằng lỗi CSRF thay vì lỗi đúng bản chất là hết phiên. Backend tương ứng ở
`bff-for-pimi/DEVELOPMENT_LOG.md` (2026-09-29, public hoá `GET /auth/csrf-token`).

**Thay đổi:**
- `services/axiosClient.ts`: response interceptor bắt lỗi 401 (`000127`/`000128`) hoặc 403-CSRF
  (`000174`) — tự gọi ngầm `POST /auth/refresh-token` (dedupe qua 1 promise dùng chung), nạp lại
  CSRF token mới, rồi thử lại đúng request gốc (guard `_retriedAfterRefresh` tránh lặp vô hạn,
  loại trừ chính endpoint refresh-token/login). Người dùng không còn thấy lỗi mỗi khi access token
  hết hạn tự nhiên sau 24h.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch.

## 2026-09-29 — Đặt lịch xem phòng tự chọn slot (thay nút "Yêu cầu xem phòng" đơn giản cũ)

**Vì sao:** Đồng bộ backend đổi luồng lịch hẹn — khách thuê giờ tự chọn khung giờ 30 phút còn
trống trên lịch chủ nhà đã mở sẵn, xác nhận ngay lúc đặt, không cần chờ chủ nhà đề xuất giờ.
Backend tương ứng ở `bff-for-pimi/DEVELOPMENT_LOG.md` (2026-09-29).

**Thay đổi:**
- 3 component mới thay thế nút đơn cũ trong `RoomDetail.tsx`: `ViewingSlotPicker.tsx` (lịch +
  lưới slot 30 phút, đọc `GET .../public/:rentHouseId/grid`, cho chọn 1-2 slot liên tiếp),
  `ViewingBookingForm.tsx` (form bắt buộc: người xem hộ/chính mình, SĐT, email, số người ở dự
  kiến, tên người dự kiến ở, ghi chú tuỳ chọn), `ViewingConfirmationPanel.tsx` (hiện ngay sau đặt
  thành công — địa chỉ, ngày giờ, tên người xem, giá phòng, hướng dẫn xem nhà nếu có, sanitize qua
  DOMPurify). `services/appointmentAvailabilityApi.ts` mới.
- `TenantAppointments.tsx`: thêm tab/badge `CONFIRMED`, hiển thị field mới, nới điều kiện nút
  "xác nhận có mặt" sang cả `CONFIRMED`. Khối chọn giờ dạng radio cũ đánh dấu legacy.

**2 bug phát hiện + sửa lúc live-test:**
- `ViewingConfirmationPanel.tsx` hiện sai giờ xem phòng (lệch theo múi giờ máy khách) — cùng
  nguyên nhân "DateTime neo UTC" đã ghi ở BE log, sửa bằng ép `timeZone: 'UTC'` khi format.
- Giá phòng hiện thiếu dấu phân cách hàng nghìn + dư dấu `/` ("5600000đ / / tháng") — do
  `rentRoom.price` BE trả về dạng string (Prisma Decimal serialize qua JSON), code cũ gọi thẳng
  `.toLocaleString()` trên string là no-op. Sửa `formatPrice` ép `Number()` trước, bỏ dấu `/` dư.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Live-test qua Browser pane: đặt lịch
2 slot liên tiếp, panel xác nhận hiện đúng đủ giờ/giá/hướng dẫn, đặt trùng slot (không bị chặn,
đúng chủ đích tính năng), lịch sử "Lịch hẹn của tôi" hiển thị đúng dữ liệu `CONFIRMED`.

---

## 2026-09-28 (2) — Đổi route hoá đơn theo domain cố định của Zalo + tự redirect sang bản test

**Vì sao:** Zalo bắt buộc URL nút "Xem chi tiết" trong template ZNS thuộc domain ĐÃ XÁC THỰC —
base URL `https://pimi.vn/invoice/` giờ khai báo cố định trên OA Manager lúc tạo template, route
cũ `/invoices/:id?token=` (chọn tuỳ ý lúc mới xây trang) không còn khớp. Domain nút bấm cũng bị
khoá cứng về `pimi.vn` (production) dù hoá đơn có thể thuộc môi trường test — bản deploy production
chỉ gọi được `api.pimi.vn`, không thấy hoá đơn nằm trong DB test.

**Thay đổi:**
- `App.tsx`: route `/invoices/:id` → `/invoice/:composite`.
- `InvoiceDetail.tsx`: `parseComposite()` tách `{invoiceId}.{viewToken}.{env}` từ 1 tham số URL
  duy nhất (xem `zalo-zns-sender.service.ts` phía `bff-for-pimi` — nối bằng dấu `.` thay vì
  `?`/`&`/`=` vì Zalo có thể percent-encode giá trị tham số như 1 chuỗi đơn). Nếu `env === 'test'`
  mà đang đứng trên domain production, tự `window.location.href` redirect TOÀN TRANG (khác origin,
  không dùng React Router điều hướng nội bộ được) sang bản deploy test
  (`VITE_TEST_SITE_URL`, mặc định `pimi-web-for-user.vercel.app` — đã trỏ sẵn `VITE_API_ENDPOINT`
  sang `test.api.pimi.vn` từ đợt sửa domain trước) TRƯỚC KHI gọi API, tránh gọi nhầm production
  rồi hiện "không tìm thấy" trong lúc chờ redirect chạy.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` + `npx oxlint` sạch. Test qua browser
pane trên localhost với `id_invoice` giả: `env=prod` → gọi thẳng API, hiện đúng "Không tìm thấy
hoá đơn" (message thật từ BE); `env=test` trên localhost → **không** redirect (đúng thiết kế, vì
guard chỉ kích hoạt khi hostname thật sự kết thúc bằng `pimi.vn`), cũng gọi API và hiện lỗi tương
tự — xác nhận `parseComposite()` + guard domain hoạt động đúng. Chưa test được nhánh redirect
thật (cần deploy lên domain `pimi.vn` thật mới kích hoạt) + chưa test với hoá đơn thật (cần
template ZNS được Zalo duyệt).

---

## 2026-09-28 — Trang xem chi tiết hoá đơn public (nút "Xem chi tiết" trong tin ZNS)

**Vì sao:** Backend (bff-for-pimi) vừa nối API gửi hoá đơn qua Zalo ZNS thật, template có nút
"Xem chi tiết" cần trỏ tới 1 trang thật của web này — nhưng rà soát phát hiện repo này **chưa
từng có trang/route nào hiển thị chi tiết 1 hoá đơn**, kể cả trong luồng đăng nhập (notification
loại `INVOICE` trước đây bấm vào không đi đâu cả, xem `getNotificationLink` trong
`notificationApi.ts`). Đối tượng chính của tính năng ZNS là **khách vãng lai** (chủ nhà nhập
`guestTenantPhone`, không có tài khoản Pimi) nên trang này bắt buộc phải xem được mà **không cần
đăng nhập**.

**Thay đổi:**
- `services/invoiceApi.ts` (mới): gọi `GET /v1/invoices/public/:id?token=...` (endpoint mới phía
  BE, xác thực bằng `token` khớp `Invoice.viewToken` — không phải bằng đăng nhập).
- `pages/InvoiceDetail.tsx` (mới): đọc `token` từ query string (không phải header/body — link
  người dùng bấm thẳng từ tin nhắn, không gắn được Authorization), hiển thị dòng hoá đơn/tổng
  tiền/QR thanh toán (khi `PENDING_PAYMENT`)/trạng thái đã thanh toán hoặc quá hạn — cùng pattern
  UI với `BookingPayment.tsx` đã có (luồng đặt phòng ngắn hạn).
- `App.tsx`: route `/invoices/:id` — không bọc trong guard nào (repo này không có wrapper
  `ProtectedRoute` chung, từng trang tự quyết có cần đăng nhập hay không).
- i18n: namespace `invoiceDetail.*` đầy đủ vi/en.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` + `npx oxlint` sạch. Test qua browser
pane với ID/token giả → hiện đúng trạng thái "Không tìm thấy hoá đơn" (message thật từ BE, không
phải lỗi) + nút "Về trang chủ"; xác nhận i18n đổi ngôn ngữ VI/EN hoạt động đúng cho cả 2. Chưa
test được với hoá đơn thật (cần 1 hoá đơn đã `confirm()` để có `viewToken` — template ZNS phía BE
cũng đang chờ Zalo duyệt).

---

## 2026-09-22 — Viết lại Chính sách bảo mật + thêm trang Điều khoản sử dụng

**Vì sao:** Trang Chính sách bảo mật cũ (`/privacy`) claim tích hợp VNeID, đồng bộ dữ liệu khai báo lưu trú với Cổng thông tin Bộ Công an (tbltkbtt.bocongan.gov.vn) và các đối tác eKYC C06/RAR/VNPT/Viettel/FPT — rà soát toàn bộ codebase xác nhận **không có** đoạn code nào thực sự làm việc này (KYC thật là AI đọc giấy tờ + nhân sự Pimi duyệt thủ công, không phải eKYC nhà nước). Đây là claim sai sự thật, rủi ro pháp lý nếu công bố. Viết lại toàn bộ nội dung bám đúng cơ chế thật của hệ thống (đặc biệt phần thanh toán giữ hộ tiền qua tài khoản Pimi), đồng thời chưa từng có trang Điều khoản sử dụng nên soạn mới.

**Thay đổi:**
- `pages/Privacy.tsx` — viết lại toàn bộ nội dung (14 mục: phạm vi áp dụng, dữ liệu thu thập, mục đích, chia sẻ dữ liệu, thanh toán/giữ hộ tiền, bảo mật, thời gian lưu trữ, quyền người dùng, cookie, người dưới 18, chuyển dữ liệu, thay đổi chính sách, liên hệ) — bỏ hết các claim VNeID/Bộ Công an không có thật, giữ nguyên bố cục/style Tailwind sẵn có của trang.
- `pages/Terms.tsx` (mới) — Điều khoản sử dụng đầy đủ (18 mục): định nghĩa vai trò, xác minh danh tính, vai trò trung gian của Pimi, đăng tin, đặt phòng & thanh toán, hợp đồng dài hạn, hoa hồng, khung huỷ/hoàn tiền (48h/24h), đánh giá & tố cáo, hành vi bị cấm, giới hạn trách nhiệm, luật áp dụng.
- `App.tsx` — thêm route `/terms`. `components/common/Footer.tsx` — thêm link Điều khoản sử dụng cạnh Chính sách bảo mật (cả khối liên kết nhanh lẫn thanh dưới cùng). `pages/Register.tsx` — checkbox đồng ý khi đăng ký giờ dẫn tới cả 2 trang thay vì chỉ Chính sách bảo mật.
- i18n: thêm khoá `terms.*`, `seo.termsTitle/termsDescription`, `footer.termsLink`, `register.termsLink/agreeToPolicyMiddle` cho cả `vi`/`en`.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` + `npm run lint` sạch (không phát sinh cảnh báo mới). Live-test qua Browser pane: `/privacy` và `/terms` hiển thị đúng nội dung mới; link Điều khoản sử dụng ở footer (2 vị trí) và ở trang đăng ký đều trỏ đúng `/terms`; checkbox đăng ký hiển thị đúng "Tôi đã đọc và đồng ý với Điều khoản sử dụng và Chính sách Bảo mật của Pimi." với cả 2 link. **Lưu ý còn lại:** mã số thuế/ĐKKD và hotline chính thức vẫn để placeholder `[Bổ sung ...]` — cần điền số thật trước khi công bố; nội dung nên được luật sư rà lại, đặc biệt khung hoàn tiền ở mục 10 Điều khoản.

---

## 2026-09-22 — Sửa 4 lỗi đặt phòng phát hiện qua code review Giai đoạn 2

**Vì sao:** Code review 8 hướng song song trên toàn bộ tính năng "chọn ngày đặt phòng" vừa làm (backend đã sửa cùng ngày, xem `bff-for-pimi/DEVELOPMENT_LOG.md`). Phát hiện thêm 4 lỗi ở web này, tất cả đã verify CONFIRMED và sửa.

**Thay đổi:**
- `RoomDetail.tsx` — `RoomDetail` bị React Router tái sử dụng NGUYÊN component instance khi điều hướng client-side qua 1 phòng khác (vd bấm "Phòng trọ tương tự"), route không có `key` theo id phòng. Trước đây ngày đã chọn (đã validate hợp lệ với phòng CŨ) hiện lại y nguyên cho phòng MỚI mà chưa hề kiểm tra lại — nay reset `checkInDate/checkOutDate/checkInTime/checkOutTime/quote` mỗi khi đổi phòng. Live-test xác nhận: chọn 5/11→11/11 cho phòng 101, điều hướng qua phòng khác rồi quay lại 101 (vẫn client-side nav, không reload trang — xác nhận qua network requests) → ngày chọn cũ đã biến mất, hiện lại "Chưa chọn".
- `RoomDetail.tsx` — quote-fetching effect không chặn response CŨ (do đổi ngày liên tiếp, mạng trả không đúng thứ tự) ghi đè lên quote MỚI đang hiển thị — thêm cờ đếm request, chỉ áp dụng kết quả nếu vẫn còn là request mới nhất lúc resolve.
- `RoomDetail.tsx` — thêm kiểm tra `checkOut > checkIn` trước khi gửi `handleBookAndPay` (trước đây chỉ kiểm tra đã chọn đủ 2 mốc, không kiểm tra thứ tự) + `min` cho ô giờ trả khi trùng ngày với giờ nhận, chặn sớm ở UI thay vì để backend từ chối rồi hiện lỗi chung chung.
- `components/booking/DateRangeCalendar.tsx` — ngày bận tô xám tính bằng `getFullYear/getMonth/getDate` theo múi giờ TRÌNH DUYỆT trên mốc UTC thật từ backend, trong khi ngày đặt phòng luôn theo giờ Việt Nam — khách xem từ múi giờ khác (nhà có hỗ trợ khách nước ngoài) bị lệch 1 ngày ở ranh giới gần nửa đêm VN (verify bằng script mô phỏng: viewer California tính sai lùi 1 ngày so với viewer Việt Nam cho cùng 1 mốc UTC). Quy đổi cố định UTC+7 trước khi lấy Y/M/D thay vì dùng múi giờ trình duyệt.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` + `npm run lint` sạch. Live-test qua Browser pane: chọn ngày cho phòng 101 (5/11→11/11, đúng giá 6 đêm × 250.000đ = 1.500.000đ) → điều hướng qua "204 (gác xép)" rồi quay lại 101 (xác nhận client-side nav qua network requests, không reload) → ngày đã reset về "Chưa chọn". Viết script Node mô phỏng 2 múi giờ trình duyệt khác nhau cho cùng 1 mốc UTC (viewer Việt Nam vs viewer California) → xác nhận logic cũ lệch 1 ngày cho viewer California, logic mới cho kết quả đúng ở cả 2 múi giờ.

---

## 2026-09-22 — Chọn ngày nhận/trả phòng khi đặt ngắn hạn + báo giá theo bậc giảm giá

**Vì sao:** Đặt phòng ngắn hạn trước đây không hề có ngày nhận/trả — bấm "Đặt & Thanh toán" trả ngay giá niêm yết. Để giảm giá theo đêm (chủ nhà cấu hình ở Web-Pimi-for-owner) có tác dụng thật, cần thêm bước chọn ngày trước khi đặt. Backend tương ứng ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày.

**Thay đổi:**
- `components/booking/DateRangeCalendar.tsx` (mới) — lịch chọn khoảng ngày tự viết bằng React thuần, không thêm thư viện calendar mới (app dùng React 19 rất mới, nhiều thư viện lịch phổ biến chưa chắc hỗ trợ). Lưới 2 tháng, tự xám ngày quá khứ/đã bận, click chọn ngày nhận rồi ngày trả. Hỗ trợ `allowSameDay` cho phòng tính giá theo giờ (nhận/trả cùng ngày là bình thường với loại phòng này).
- `RoomDetail.tsx` — khối chọn ngày + báo giá real-time (gọi API báo giá mỗi khi đổi ngày, không tự tính ở FE) trong sidebar, trước nút đặt phòng. Phòng theo giờ có thêm 2 ô chọn giờ riêng.
- `bookingApi.ts` — `createBooking` nhận thêm ngày nhận/trả; thêm hàm báo giá + liệt kê ngày bận.
- `BookingPayment.tsx` — hiện thêm ngày nhận/trả trên trang thanh toán (ẩn nếu là đơn cũ trước tính năng này).

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Live-test qua Browser pane với dữ liệu thật: đặt phòng PER_DAY 2 đêm (không giảm giá, đúng 600.000đ) và 8 đêm (giảm 10%, đúng 2.160.000đ) — cả 2 đều tạo đơn thành công, kiểm tra đúng dữ liệu DB. Test chống trùng lịch qua UI (ngày bận bị tô xám, không bấm được) và qua Contract dài hạn của phòng khác. Test phòng PER_HOUR (5 giờ, đúng 3 block × 80.000đ = 240.000đ, không áp giảm giá theo đêm).

**2 lỗi phát hiện và sửa ngay trong lúc test sống** (không phải lỗi thiết kế ban đầu — phát hiện được chính vì test tay thay vì chỉ đọc code): (1) lịch chặn chọn ngày trả TRÙNG ngày nhận, khiến phòng theo giờ (trường hợp bình thường là nhận/trả cùng ngày, khác giờ) không đặt được — thêm `allowSameDay`. (2) giờ mặc định 14:00→12:00 (theo quy ước check-in/check-out qua đêm) tạo khoảng thời gian ÂM khi áp cho phòng theo giờ đặt cùng ngày — đổi mặc định thành 14:00→16:00, luôn hợp lệ dù cùng ngày hay khác ngày.

---

## 2026-09-22 — Thêm section Nhà Ngắn Hạn / Nhà Dài Hạn ở trang chủ

**Vì sao:** Chủ nhà muốn trang chủ có thêm 2 section riêng cho nhà ngắn hạn và dài hạn, kèm nút "Xem thêm" dẫn tới trang tìm phòng đã lọc sẵn đúng loại hình. Trong lúc kiểm tra live phát hiện section "Phòng Trọ Nổi Bật" sẵn có không tự ẩn khi không có phòng nào — hiện tiêu đề trơ trọi không có nội dung bên dưới (dev DB hiện không có phòng SHORT_TERM nào), chủ nhà yêu cầu áp dụng luôn quy tắc "ẩn cả tiêu đề khi không có dữ liệu" cho mọi section liên quan.

**Thay đổi:** `Home.tsx` — thêm component `RentalTermSection` dùng chung cho 2 section mới (fetch theo `rentalTermType`, header + lưới phòng + nút "Xem thêm" trỏ `/rooms?rentalTermType=...`), tự ẩn HẲN section (kể cả tiêu đề) khi tải xong mà không có phòng nào — áp dụng cùng quy tắc cho section "Phòng Trọ Nổi Bật" sẵn có (trước đây luôn hiện tiêu đề dù rỗng).

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Live-test qua Browser pane với dữ liệu thật: section "Nhà Ở Dài Hạn" hiện đúng 3 phòng, nút "Xem thêm" điều hướng đúng `/rooms?rentalTermType=LONG_TERM` với filter tab tương ứng được chọn sẵn; section "Nhà Ở Ngắn Hạn" và "Phòng Trọ Nổi Bật" đều tự ẩn hoàn toàn (không có phòng SHORT_TERM nào trong dev DB) — xác nhận đúng bằng cách đọc lại nội dung trang, không còn tiêu đề trơ trọi.

---

## 2026-09-22 — Bỏ điểm đánh giá giả trên thẻ phòng, thêm thông tin nhận khách nước ngoài

**Vì sao:** Mọi thẻ phòng đều hiện badge "80đ" như 1 điểm đánh giá — kiểm tra `roomApi.ts` phát hiện `ratingScore` luôn mặc định = 80 ở phía FE khi backend không trả (thực tế BE có trả nhưng đây là điểm nội bộ dùng để sắp xếp thứ tự hiển thị, không phải đánh giá thật của người dùng), gây hiểu nhầm cho người thuê. Đồng thời cần bổ sung thông tin phòng có nhận khách nước ngoài hay không — dữ liệu này đã có sẵn ở backend (`RentHouse.acceptForeignTenants`, chủ nhà tự cấu hình) nhưng chưa được hiển thị ở app người thuê.

**Thay đổi:**
- `RoomCard.tsx` — bỏ hẳn badge điểm "80đ" (icon Star + `room.ratingScore`).
- `types/index.ts` + `roomApi.ts` — bỏ field `ratingScore` khỏi kiểu `Room`, thêm `acceptForeignTenants` map từ `item.rentHouse.acceptForeignTenants`.
- `RoomCard.tsx` + `RoomDetail.tsx` — thêm 1 dòng (icon địa cầu) hiện "Nhận khách nước ngoài"/"Không nhận khách nước ngoài" ngay dưới địa chỉ, màu xanh lá/xám tuỳ giá trị. Giữ nguyên phần "Đánh giá" (RoomReviews.tsx, sao thật do người thuê viết) theo yêu cầu — không thuộc phạm vi bỏ điểm giả này.

**Đã kiểm tra:** `npx tsc -p tsconfig.app.json --noEmit` sạch. Live-test qua Browser pane với dữ liệu thật (3 phòng cùng 1 nhà có `acceptForeignTenants: true`): xác nhận không còn badge điểm trên cả 3 thẻ, dòng "Accepts foreign tenants" hiện đúng trên thẻ lẫn trang chi tiết, chuyển ngôn ngữ sang tiếng Việt hiện đúng "Nhận khách nước ngoài".

---

## 2026-09-22 — Sửa validate mật khẩu mới thiếu đủ 4 điều kiện khi quên mật khẩu

**Vì sao:** Chủ nhà báo lỗi khi đổi mật khẩu mới ở luồng quên mật khẩu. Đối chiếu backend (`@IsStrongPassword()` mặc định) phát hiện FE trước đây chỉ kiểm tra độ dài, không kiểm tra chữ hoa/thường/số/ký tự đặc biệt — người dùng nhập mật khẩu qua được FE nhưng vẫn bị backend từ chối.

**Thay đổi:** `ForgotPassword.tsx` — `handleResetPassword` thêm đủ 4 điều kiện kiểm tra (trước đó không có điều kiện nào ngoài độ dài), mỗi điều kiện có toast riêng.

**Đã kiểm tra:** Live-test qua Browser pane chung với đợt sửa tương tự ở `bff-for-pimi`/`Web-Pimi-for-owner` cùng ngày — xem chi tiết kịch bản test ở đó.

---

## 2026-09-19 — Bấm vào thông báo điều hướng thẳng tới trang chi tiết liên quan

**Vì sao:** Người thuê yêu cầu (kèm ảnh chụp trang Thông báo): "khi bấm vào thông báo liên quan tới phần nào thì sẽ dẫn link luôn tới trang đó để xem" — ví dụ minh hoạ là thông báo lịch hẹn xem phòng nên bấm vào phải tới chi tiết lịch hẹn đó. Rà lại code: `Notifications.tsx` (trang danh sách đầy đủ) và `Navbar.tsx` (dropdown chuông thông báo) trước đây bấm vào bất kỳ thông báo nào cũng chỉ đánh dấu đã đọc — dropdown còn tệ hơn, luôn điều hướng cứng về `/notifications` bất kể nội dung.

**Thay đổi:** `src/services/notificationApi.ts` — thêm `getNotificationLink(item)` dùng chung cho cả 2 nơi, suy ra đường dẫn từ `type` + `metadata` của thông báo (khớp đúng shape backend luôn gửi kèm — xem các lệnh gọi `notificationService.createNotification` ở `bff-for-pimi`): `APPOINTMENT` → `/appointments?highlight=<appointmentId>`, `NEWS` → `/news/<articleId>`, `BOOKING` → `/bookings`; các type chưa có trang chi tiết riêng ở web này (`INVOICE`, `ROOM_REPORT_*`...) trả về `null`, giữ nguyên hành vi cũ (chỉ đánh dấu đã đọc). `Notifications.tsx`/`Navbar.tsx` gọi `navigate()` tới link này sau khi đánh dấu đã đọc.

`src/pages/TenantAppointments.tsx` — đọc `?highlight=<id>` qua `useSearchParams`, gọi API mới `appointmentApi.getAppointmentDetail(id)` để biết đúng trạng thái thật của lịch hẹn đó (chỉ biết id từ URL, không biết đang ở tab nào), tự chọn đúng tab lọc trước khi cuộn (`scrollIntoView`) tới và làm nổi bật thẻ tương ứng (viền + ring 3 giây).

**Đã kiểm tra:** `npx tsc --noEmit -p tsconfig.app.json` sạch hoàn toàn (repo này `build` script đã chạy `tsc -b` thật, không bị lỗi "no-op" như ghi nhận ở `Web-Pimi-for-owner` cùng ngày). Live-test qua Browser pane: seed 1 lịch hẹn trạng thái `OWNER_OFFERED_TIMES` + 1 thông báo `APPOINTMENT` trỏ đúng id → bấm vào thông báo ở trang `/notifications` → xác nhận điều hướng đúng `/appointments?highlight=<id>`, tự chọn tab "Needs confirmation" (khớp đúng trạng thái thật), hiện đúng thẻ lịch hẹn phòng 202; thông báo cũng được đánh dấu `isRead: true` (xác nhận qua DB). Đã xoá toàn bộ dữ liệu test.

---

## 2026-09-15 — Đồng bộ mã lỗi hợp đồng (000216/000217)

**Vì sao:** `errors.json` không đổi thì thiếu 2 mã lỗi mới sinh ra ở đợt sửa hợp đồng bên `bff-for-pimi` (chi tiết đầy đủ ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) — không có gì hiển thị trong repo này dùng tới, nhưng đồng bộ cho nhất quán giữa các client.

**Thay đổi:** `src/i18n/locales/{vi,en}/errors.json` — thêm `000216` (ngày kết thúc hợp đồng phải sau ngày bắt đầu, tách khỏi mã cũ bị trùng `000044`) và `000217` (chồng chéo ngày tháng hợp đồng).

---

## 2026-09-14 — Đồng bộ tách mã lỗi trùng `000049`

**Vì sao:** bff-for-pimi có 2 lỗi khác nhau (user-not-found vs. `loginAs` escalation) dùng chung mã `000049` (chi tiết ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) — `errors.json` ở đây đang gán `000049` cho message sai (loginAs), khiến lỗi đăng nhập sai username/email hiện nhầm nội dung.

**Thay đổi:** `src/i18n/locales/{vi,en}/errors.json`: sửa `000049` về đúng nghĩa "Không tìm thấy người dùng"/"User not found"; thêm mới `000215` cho message "không được phép đăng nhập với vai trò yêu cầu" (khớp mã mới bên backend).

**Đã kiểm tra:** parse JSON hợp lệ, giá trị `000049`/`000215` đúng như mong đợi.

---

## 2026-09-14 — Xem hướng dẫn xem nhà + khảo sát khi xác nhận đã tham dự

**Vì sao:** Phần người thuê của tính năng "người phụ trách xem nhà" (chi tiết đầy đủ ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày): sau khi chủ nhà/cộng tác viên gửi hướng dẫn xem nhà, người thuê cần xem được nội dung đó; khi xác nhận "đã tham dự", cần điền thêm khảo sát (bộ câu hỏi do admin quản lý).

**Thay đổi:**
- `TenantAppointments.tsx`: hiện khối "Hướng dẫn xem nhà" khi `app.guideContent` có giá trị — render HTML đã qua `DOMPurify.sanitize()` trước `dangerouslySetInnerHTML`, đúng cách `NewsDetail.tsx` đang làm (nội dung rich-text do người khác soạn, không sanitize là mở đường Stored XSS).
- `components/appointment/AttendanceSurveyModal.tsx` (mới): render động theo `type` (RATING = sao, SINGLE/MULTIPLE_CHOICE = danh sách, TEXT = ô nhập), thay cho việc gọi thẳng `confirmAttendance(id, true)` như trước — giờ mở modal khảo sát trước, gộp câu trả lời vào cùng 1 lệnh gọi.
- `services/appointmentSurveyApi.ts` (mới) + `appointmentApi.ts`: `confirmAttendance()` nhận thêm tham số `surveyAnswers`.

**Phát hiện & sửa qua đợt rà soát riêng trước khi commit (`code-review` đa góc nhìn):**
- Câu TEXT bắt buộc chỉ gõ toàn dấu cách vẫn được coi là "đã trả lời" (so `!== ''` không trim, trong khi backend đã trim) — người dùng tưởng đã điền đủ, bị BE từ chối với lỗi chung chung không rõ trường nào sai. Đã sửa khớp đúng ngữ nghĩa `isAnswerMeaningful` phía backend.
- `useQuery` tải bộ câu hỏi không kiểm tra `isError` — tải lỗi thì `questions` rơi về `[]`, khiến điều kiện "đủ câu bắt buộc" luôn đúng, cho submit khảo sát rỗng mà không báo gì. Đã thêm kiểm tra + thông báo lỗi + khoá nút Gửi khi tải lỗi.

**Đã kiểm tra:** `npx tsc --noEmit` sạch. Rà soát riêng xác nhận `DOMPurify` đã áp dụng đúng trước khi render, không có nhánh nào render `guideContent` thô.

---

## 2026-09-11 — Card phòng bấm thẳng vào chi tiết + gộp nút Báo cáo ngang hàng Chia sẻ/Lưu

**Vì sao:** Card phòng (trang chủ, danh sách tìm kiếm, đã xem gần đây, yêu thích) có 2 nút footer "Xem chi tiết"/"Hẹn xem phòng" — cả 2 đều chỉ dẫn tới cùng 1 nơi (trang chi tiết), thừa thao tác. Yêu cầu: bỏ 2 nút, bấm bất kỳ đâu trên thẻ đều vào thẳng chi tiết, nhưng vẫn phải là `<a href>` thật (không phải điều hướng bằng JS) để giữ giá trị SEO. Ngoài ra, nút "Tố cáo phòng" ở trang chi tiết đang nằm tách biệt phía dưới cùng trang — dời lên ngang hàng với "Chia sẻ"/"Lưu phòng" ở đầu trang.

**Thay đổi:**
- `RoomCard.tsx`: bỏ khối 2 nút footer. Cả thẻ giờ là 1 `<Link>` thật phủ toàn bộ diện tích (kỹ thuật "stretched link" — `<Link>` bọc tiêu đề, dùng `after:absolute after:inset-0` để vùng bấm phủ hết thẻ) thay vì gắn `onClick` điều hướng bằng tay — giữ nguyên `<a href>` thật cho crawler. Nút tim yêu thích đặt `z-10` để nổi lên trên lớp phủ này, tách bạch khỏi hành vi điều hướng (đã test: bấm tim không bị nhảy trang).
- `Home.tsx`/`RoomList.tsx`: xoá `onRequestTour`/`selectedRoomForTour`/`<RequestTourModal>` — dây dẫn này chỉ được gọi từ đúng 2 nút vừa bỏ, đã là code chết từ trước (RoomCard chưa từng thực sự gọi `onRequestTour`, cả 2 nút footer cũ đều chỉ là `<Link>` tới trang chi tiết). Xoá luôn file `components/common/RequestTourModal.tsx` (không còn nơi nào import). Trang chi tiết phòng có luồng đặt lịch/đặt phòng riêng, không đụng tới.
- `RoomDetail.tsx`: dời `<ReportRoomButton>` vào chung hàng nút Share/Save ở đầu trang, cùng kiểu dáng (thu gọn còn icon trên mobile).
- `ReportRoomButton.tsx`: biến thể `button` bọc thêm nhãn trong `<span className="hidden sm:inline">` để khớp hành vi ẩn chữ trên màn nhỏ của 2 nút cùng hàng (biến thể `link` dùng ở `BookingHistory.tsx` không đổi).
- Dọn 2 khoá i18n mồ côi `roomCard.viewDetails`/`roomCard.bookViewing` (vi + en).

**Bug tự phát hiện, sửa kèm (chặn thẳng việc kiểm thử thay đổi trên):** `roomApi.getRoomsPaginated()` âm thầm làm rớt 2 field `rentalTermType`/`isRecommended` khi forward xuống `fetchPublicFeed` (không có trong type tham số nên bị bỏ qua khi spread) — khiến nút chuyển "Thuê Ngắn Hạn ⇄ Thuê Dài Hạn" và filter "Đề Cử Admin" ở trang `/rooms` **chưa từng có tác dụng thật**, luôn tìm kiếm ngắn hạn bất kể người dùng chọn gì (phát hiện khi seed dữ liệu test dài hạn để chụp ảnh card nhưng danh sách luôn trống). Bổ sung lại 2 field vào type + lệnh forward.

**Đã kiểm tra:** `npx tsc --noEmit` + `npm run build` sạch. Live-test qua Browser: seed tạm 4 phòng dài hạn (xoá sau khi xong) → xác nhận bấm bất kỳ đâu trên card (không riêng tiêu đề) đều vào đúng trang chi tiết phòng đó; bấm tim yêu thích không bị điều hướng nhầm (đúng ra mở luồng đăng nhập vì chưa login — hành vi cũ, không đổi); trang chi tiết hiện đúng 3 nút Share/Save/Report cùng hàng, cả ở desktop lẫn mobile (375px, chỉ còn icon). Dọn sạch dữ liệu/script seed test sau khi xong.

---

## 2026-09-08 — Tố cáo phòng: ảnh bắt buộc ≥1 + đồng bộ fix ảnh không tới admin

**Vì sao:** Backend đổi `imageIds` từ optional sang bắt buộc tối thiểu 1 ảnh, đồng thời sửa bug gốc khiến ảnh tố cáo không bao giờ tới được admin dù trang báo gửi thành công (xem log `bff-for-pimi` cùng ngày) — `POST /s3/upload/list` (endpoint web này cũng dùng, giống mobile) trước đó không tạo dòng `Image`/không trả `id`, khiến `roomReportApi.uploadEvidenceImages()`'s `.map(img => img.id)` luôn ra mảng rỗng.

**Thay đổi:**
- `ReportRoomModal.tsx`: thêm kiểm tra `files.length === 0` trước khi submit, hiện toast `reportRoomModal.toastNeedImage`.
- `roomReportApi.ts`: kiểu `create()`'s `imageIds` đổi từ optional sang bắt buộc, khớp đúng ràng buộc backend.
- i18n (vi/en): `evidenceLabel` đổi "(không bắt buộc)" → "(bắt buộc)", `evidenceHint` ghi rõ "cần ít nhất 1 ảnh", thêm `toastNeedImage`.

**Đã kiểm tra:** `npx tsc -b --noEmit` sạch. Bug ảnh-không-tới-admin đã xác nhận hết qua test trực tiếp phía backend (curl end-to-end + live UI trên mobile, cùng 1 endpoint dùng chung `/s3/upload/list`) — không cần lặp lại test riêng cho web vì lỗi và bản sửa đều nằm hoàn toàn ở backend, web chỉ đổi UI validation.

---

## 2026-09-07 — Đồng bộ mã lỗi Room Report (theo fix bên bff-for-pimi)

**Vì sao:** Rà soát tính năng Tố cáo phòng trước khi đưa lên mobile phát hiện 3 mã lỗi Room Report trùng với 3 mã lỗi cũ khác nghĩa hoàn toàn (xem chi tiết ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) — backend đã đổi sang mã mới (`000202`/`000203`/`000204`), cần đồng bộ `errors.json` ở repo này vì `getApiErrorMessage` tra message hiển thị theo code cục bộ.

**Thay đổi:** Thêm 3 dòng `000202`/`000203`/`000204` vào `src/i18n/locales/{vi,en}/errors.json`, giữ nguyên các dòng cũ.

**Đã kiểm tra:** JSON hợp lệ (parse thử qua `node -e`).

---

## 2026-09-05 — Nút "Tố cáo phòng" trên trang chi tiết phòng + lịch sử đặt phòng

**Vì sao:** Phần khách thuê của tính năng tố cáo phòng (chi tiết đầy đủ ở `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày) — khách cần tố cáo được ngay lúc xem phòng, hoặc từ trang lịch sử đặt phòng khi đang thuê/đã thuê xong. Bắt buộc đăng nhập mới tố cáo được.

**Thay đổi:**
- Service mới `src/services/roomReportApi.ts`: `uploadEvidenceImages()` gọi `POST /v1/s3/upload/list` (fileType `ROOM_REPORT_EVIDENCE`) — **cố tình KHÔNG dùng** `POST /v1/images/list` như pattern upload ảnh bên Web-Pimi-for-owner, vì route đó giới hạn role `[HOUSE_OWNER, HOUSE_MANAGER, PIMI_ADMIN]`, khách thuê (`RENT_USER`) gọi sẽ bị 403 — `/s3/upload/list` chỉ yêu cầu đăng nhập, không giới hạn role.
- `ReportRoomModal.tsx` (mới): dropdown lý do + chi tiết + upload tối đa 5 ảnh, submit qua `roomReportApi.create`.
- `ReportRoomButton.tsx` (mới): gate đăng nhập theo đúng pattern có sẵn (`toast.warning` + `navigate('/login?redirect=...')` nếu chưa đăng nhập), 2 biến thể hiển thị (nút/link).
- Gắn vào `RoomDetail.tsx` (trên `RoomReviews`, dùng được ngay khi đang xem phòng — không cần đã từng thuê, khác `RoomReviews` bên dưới) và `BookingHistory.tsx` (theo từng dòng đặt phòng, phủ đúng "đang thuê hoặc đã thuê xong").

**Đã kiểm tra:** `npx tsc -b` + `npx vite build` sạch. Live-test qua Browser pane (tài khoản test tạo riêng, xoá sau khi xong): đăng nhập → mở trang chi tiết 1 phòng thật → bấm "Report this room" → chọn lý do + nhập chi tiết → submit thành công (`POST /room-reports` → 201), xác nhận admin (ADMIN-Pimi) nhận đúng report + notification ngay sau đó.

---

## 2026-09-02 — Vá lỗi "đăng nhập giả" sau đăng ký — isAuthenticated không dựa trên phiên thật

**Vì sao:** Phát hiện qua live-test đăng ký tài khoản mới thật (xem `bff-for-pimi/DEVELOPMENT_LOG.md` cùng ngày để biết đầy đủ nguyên nhân + fix backend). Backend trước đây (`register()`/`verifyEmail()`) không hề cấp token/cookie nào, nhưng `AuthContext.tsx` vẫn tự đặt `user` (→ `isAuthenticated: true`) chỉ dựa vào dữ liệu form người dùng gõ — không có phiên đăng nhập thật nào phía sau, mọi API cần xác thực (kể cả badge thông báo hiển thị ngay trên header) âm thầm 401.

**Thay đổi:**
- `register()`: bỏ hẳn `setUser(profile)` lạc quan — đăng ký thành công KHÔNG còn nghĩa là "đã đăng nhập" (đúng bản chất: tài khoản còn `NEW_REGISTER`, chưa xác thực).
- Tách logic dùng chung (set csrfToken + gọi `/users/me` lấy hồ sơ thật + `setUser`) thành `applyAuthenticatedProfile()`, dùng lại cho cả `login()` và method mới `completeEmailVerification()` (thay `markEmailVerified()` cũ — chỉ đổi 1 field cục bộ, không có phiên thật).
- `VerifyEmail.tsx`: gọi `completeEmailVerification(response, email)` với response thật từ `POST /auth/verify-email` (giờ đã có `accessToken`/`refreshToken`/`csrfToken` — xem thay đổi backend) thay vì `markEmailVerified()`.

**Đã kiểm tra:** `npx tsc -b` sạch. Live-test qua Browser pane: đăng ký tài khoản mới → xác thực đúng OTP → `GET /users/me` trả `200` với hồ sơ thật ngay lập tức (trước đây `401`); mở tab mới xác nhận session cookie thật sự tồn tại, không phải chỉ state cục bộ; badge thông báo trên header hết báo lỗi 401.

---

## 2026-09-02 — P1: escape JSON-LD chống XSS, giảm re-render thừa ở FavoritesContext

**Vì sao:** Tiếp nối đợt vá P0 (sanitize HTML tin tức) — 2 hạng mục P1 còn lại của trang này.

**1. `JsonLd.tsx`:** `JSON.stringify(data)` render thẳng vào `<script type="application/ld+json">` qua `dangerouslySetInnerHTML` không escape gì — nếu 1 chuỗi trong `data` (vd tiêu đề bài tin tức, cùng nguồn dữ liệu admin-nhập với lỗi XSS đã vá ở P0) chứa `</script>`, trình duyệt đóng thẻ script ngay tại đó bất kể đang ở trong JS string hay không, cho phép chèn thẻ `<script>` mới thực thi. Thêm `.replace(/</g, '\\u003c')` sau `JSON.stringify` — vẫn là JSON hợp lệ, chỉ không còn ký tự `<` thô nào để trình duyệt hiểu nhầm là thẻ mới.

**2. `FavoritesContext.tsx`:** `value` truyền vào `Provider` là object literal tạo mới MỖI LẦN render (không `useMemo`) — mọi component gọi `useFavorites()` re-render dù giá trị không đổi. `isFavorited`/`toggleFavorite` phụ thuộc `[favoriteIds]` nên cũng bị tạo lại mỗi khi có 1 toggle bất kỳ chạy qua (dù ở phòng nào), khuếch đại vấn đề. Sửa: giữ `favoriteIdsRef` đồng bộ với state, đọc qua ref bên trong 2 hàm này để chúng KHÔNG cần liệt kê `favoriteIds` trong dependency (giữ nguyên reference qua mọi lần render); bọc `value` bằng `useMemo`. `RoomCard.tsx` (render lặp lại nhiều lần trong danh sách) bọc thêm `React.memo`. **Giới hạn đã biết, không giải quyết trong đợt này:** khi `favoriteIds` THẬT SỰ đổi (ai đó toggle 1 phòng), Context API vẫn broadcast cho MỌI consumer đang mounted bất kể có liên quan hay không — cần tách context theo từng `roomId` (kiến trúc khác hẳn) mới giải quyết triệt để, ngoài phạm vi sửa nhanh này.

**Đã kiểm tra:** `npx tsc -b` + `npm run build` sạch cho cả 2 file.

---

## 2026-09-02 — P0: sanitize HTML tin tức trước khi render (chặn Stored XSS)

**Vì sao:** `NewsDetail.tsx` render `article.content`/`article.excerpt` (nội dung admin nhập ở CMS, dạng rich-text/HTML) thẳng qua `dangerouslySetInnerHTML`, không qua bước sanitize nào. Admin nhập nhầm hoặc tài khoản admin bị chiếm có thể chèn `<script>`/`onerror=...`/... chạy thẳng trên trình duyệt của MỌI người đọc bài viết đó (Stored XSS) — độc lập với việc backend có làm sạch HTML lúc lưu hay không, phía client vẫn nên tự vệ.

**Thay đổi:**
- Thêm dependency `dompurify` + `@types/dompurify`.
- `src/pages/NewsDetail.tsx`: thêm `sanitizedContent` (`useMemo`, phụ thuộc `article?.content`/`article?.excerpt`) gọi `DOMPurify.sanitize(...)`, dùng giá trị này thay cho `article.content || article.excerpt` ở `dangerouslySetInnerHTML`.
- Đã grep lại toàn bộ `src/` — chỗ `dangerouslySetInnerHTML` còn lại duy nhất là `JsonLd.tsx` (`JSON.stringify(data)` cho `<script type="application/ld+json">`, không phải HTML từ CMS — thuộc 1 hạng mục P1 khác trong kế hoạch: escape `</script>` trong chuỗi JSON, chưa xử lý ở đợt này).

**Đã kiểm tra:** `npx tsc -b` sạch, `npm run build` sạch (cảnh báo sitemap fetch-fail chỉ do backend cục bộ không chạy trong môi trường build, không liên quan).

---

## 2026-09-01 — Tìm kiếm: bỏ tự động tìm kiếm, lưu trạng thái vào URL (share/SEO)

**Vì sao:** Trước đây MỌI thay đổi ở `RoomFilterBar` (gõ từ khoá, đổi quận/huyện, bấm tiện ích, bật GPS...) gọi thẳng `onChange` khiến `RoomList` refetch API ngay lập tức — tự động tìm kiếm liên tục, tốn request. Đồng thời `filters` chỉ đọc từ URL 1 LẦN lúc mount rồi không bao giờ ghi ngược lại — URL luôn đứng yên dù người dùng đổi bộ lọc, không thể copy link chia sẻ đúng kết quả đang xem, cũng không có ngữ cảnh cho SEO.

**Thay đổi:**
- `src/components/filter/RoomFilterBar.tsx`: chuyển từ "gọi API ngay khi đổi filter" sang "form + nút Tìm kiếm". Component tự giữ state `draft` (mọi thao tác — gõ, chọn, bấm tiện ích, bật GPS, đổi loại thuê — chỉ cập nhật `draft`, không gọi API). Bọc toàn bộ trong `<form onSubmit>` — bấm nút "Tìm kiếm" (đặt cạnh ô từ khoá + trong `advancedFilters`) hoặc nhấn Enter trong ô từ khoá mới thật sự submit. Bỏ hẳn cơ chế debounce-tự-động-tìm-kiếm cũ (`SEARCH_DEBOUNCE_MS`) — không cần nữa vì gõ không còn tự bắn request. Props đổi từ `filters`/`onChange` sang `appliedFilters`/`onSubmit` (đúng ngữ nghĩa: 1 bên là trạng thái ĐANG ÁP DỤNG THẬT, 1 bên là hành động submit). Riêng modal bộ lọc mobile (render qua `createPortal` ra `document.body`) không nằm trong cây DOM thật của `<form>` nên nút "Tìm kiếm" ở đó gọi `handleSubmit()` bằng tay thay vì dựa vào `type="submit"`. Nhân tiện thêm `type="button"` cho các nút lọc trước đây thiếu (price pill, tiện ích, nút Đặt lại) — nếu không, khi nằm trong `<form>` mới, các nút này sẽ MẶC ĐỊNH `type="submit"` và vô tình submit ngay khi bấm.
- `src/pages/RoomList.tsx`: thêm `filtersFromSearchParams`/`sortFromSearchParams`/`pageFromSearchParams` (đọc toàn bộ trạng thái tìm kiếm — filter, sort, trang — từ URL, không chỉ vài field như trước) và `buildSearchParams` (chiều ngược lại, bỏ qua field đang ở giá trị mặc định để URL gọn). Thêm effect ghi `filters`/`sortBy`/`pageNumber` vào URL qua `setSearchParams(..., { replace: true })` mỗi khi đổi — `replace: true` để tránh spam lịch sử trình duyệt mỗi lần đổi trang/sắp xếp. Effect reset về trang 1 khi đổi filter/sort được thêm cờ bỏ qua lần chạy đầu (`isFirstRender` ref) để không xoá mất `?page=N` của 1 link chia sẻ vừa mở.
- Giữ nguyên hành vi canonical URL trong `<Seo>` (luôn trỏ `/rooms` không kèm query) — đã đúng từ trước, tránh Google index trùng lặp các tổ hợp filter khác nhau, không phải sửa gì thêm ở phần này.
- `src/i18n/locales/{vi,en}/common.json`: đổi khoá `applyFiltersButton` (không còn dùng) thành `searchButton`.

**Đã kiểm tra:** `npx tsc -b` sạch, `npm run build` sạch. Test trực tiếp qua browser (dev server, không có backend cục bộ nên phần kết quả luôn ở trạng thái lỗi tải — không ảnh hưởng test hành vi filter/URL):
- Gõ vào ô từ khoá + bấm 1 price pill → xác nhận URL KHÔNG đổi trong lúc thao tác.
- Bấm nút "Tìm kiếm" → URL đổi thành `?search=...&priceRange=...` đúng cả 2 giá trị cùng lúc.
- Mở lại chính URL đó ở tab mới (giả lập mở link chia sẻ) → ô từ khoá và price pill tự động hiện đúng trạng thái đã lưu.
- Bấm "Đặt lại bộ lọc" → URL về lại `/rooms` trần, áp dụng ngay (không cần bấm Tìm kiếm) — đúng thiết kế (Reset là hành động tức thời, khác với đang soạn 1 lượt tìm kiếm mới).
- Luồng modal mobile: mở "Bộ lọc" → chọn 1 pill (không đổi URL) → bấm "Tìm kiếm" ở footer modal → URL cập nhật đúng + modal tự đóng.

---

## 2026-08-31 — UI/UX Giai đoạn 3: sticky CTA đặt lịch xem phòng + thu gọn bộ lọc trên mobile

**Vì sao:** Tiếp tục audit UI/UX (sau Giai đoạn 1 `62f6ade` và Giai đoạn 2 cùng ngày) phát hiện 2 vấn đề riêng cho mobile: (1) `RoomDetail.tsx` dùng `grid grid-cols-1 lg:grid-cols-3` — dưới `lg`, sidebar chứa giá + nút "Đặt lịch xem phòng" nằm SAU toàn bộ gallery/thông số/tiện ích/mô tả/bản đồ khi xếp chồng 1 cột, người dùng phải cuộn rất xa mới thấy nút hành động chính; (2) `RoomFilterBar.tsx` luôn hiển thị TOÀN BỘ khối lọc (toggle ngắn/dài hạn, tìm kiếm, 4 mục lọc, GPS/bán kính, dải giá, 10 chip tiện ích, nút reset) ở mọi kích thước màn hình — trên mobile khối này đẩy danh sách phòng xuống rất xa trước khi người dùng thấy kết quả nào.

**Thay đổi:**
- `src/pages/RoomDetail.tsx`: tách khối nút hành động chính trong sidebar (biến `canBookShortTerm`/`activeAppointment`/mặc định "Đặt lịch xem phòng" — nguyên vẹn 4 nhánh JSX cũ, không đổi handler/logic) thành 1 biến `primaryActionButton` dùng chung. Thêm thanh CTA `fixed bottom-0 left-0 right-0 z-40` (`lg:hidden`, ẩn hẳn từ `lg` trở lên vì sidebar gốc đã đủ tốt) chứa giá phòng rút gọn (`formatPrice(room.price)`) + `{primaryActionButton}` — luôn hiển thị bất kể vị trí cuộn trên mobile (chấp nhận trùng 2 CTA khi đã cuộn tới sidebar gốc, quyết định đơn giản/ít rủi ro theo đúng yêu cầu, không làm logic ẩn/hiện theo scroll). Thêm `pb-28` (chỉ áp dụng dưới `lg`, `lg:pb-8` giữ nguyên như cũ) vào container chính để nội dung cuối trang (đánh giá, phòng tương tự) không bị thanh sticky che khuất; padding dưới thanh sticky dùng `pb-[calc(0.75rem+env(safe-area-inset-bottom))]` cho các máy có notch/home-indicator.
- `src/components/filter/RoomFilterBar.tsx`: tách khối lọc nâng cao (4 mục lọc dạng grid, GPS/bán kính, dải giá, chip tiện ích, nút reset — nguyên vẹn JSX gốc, không đổi logic) thành biến `advancedFilters` dùng chung ở 2 nơi — inline `hidden lg:block` (>= lg, hiện đầy đủ y hệt cũ) và bên trong modal full-screen mobile (< lg). Dưới `lg` chỉ hiện mặc định: toggle ngắn/dài hạn + ô tìm kiếm + nút "Bộ lọc" (badge số đếm filter đang áp dụng: quận/huyện, loại phòng, gác xép, đề cử, dải giá, số tiện ích đã chọn, GPS — cộng dồn). Modal có header (tiêu đề + nút đóng `X`), thân cuộn (`overflow-y-auto`) chứa `advancedFilters`, và footer 2 nút "Đặt lại bộ lọc" (gọi `onReset`, không tự đóng modal — cho phép xem ngay kết quả reset) và "Áp dụng" (đóng modal — filter đã áp dụng ngay lập tức qua `onChange` như cũ, không cần staged state). **Bug phát hiện lúc kiểm thử trực quan và đã sửa trong cùng đợt:** modal ban đầu dùng `fixed inset-0` là con trực tiếp của panel ngoài cùng có class `glass-panel` (CSS `backdrop-filter: blur(12px)`) — theo spec CSS, `backdrop-filter` trên ancestor tạo containing block mới cho `position: fixed`, khiến modal bị giam trong khung panel thay vì phủ toàn màn hình. Sửa bằng `createPortal(..., document.body)` (từ `react-dom`) để modal render thẳng vào `<body>`, thoát khỏi containing block đó.
- `src/i18n/locales/{vi,en}/common.json`: thêm 2 khoá `roomFilterBar.moreFiltersButton` ("Bộ lọc"/"Filters") và `roomFilterBar.applyFiltersButton` ("Áp dụng"/"Apply").

**Breakpoint đã chọn:** `lg` (1024px) cho cả 2 việc — nhất quán với breakpoint gốc `RoomDetail.tsx` (`lg:grid-cols-3`) và `RoomFilterBar.tsx` (`lg:grid-cols-4` ở khối lọc chính), tránh có 2 điểm gãy khác nhau trong cùng 1 trang.

**Đã kiểm tra:** `npm run build` (`tsc -b && vite build && npm run sitemap`) sạch — bước sitemap tự fallback vì backend cục bộ không chạy trong môi trường này (không chặn build). `npm run lint` (oxlint) không phát sinh warning mới ở 2 file sửa. Chạy `npm run dev`, dùng browser tool `resize_window` (preset mobile, 375×812) xác nhận trực quan trên `/rooms`: toggle + tìm kiếm + nút "Bộ lọc" hiện đúng, khối lọc nâng cao ẩn hoàn toàn; bấm "Bộ lọc" mở modal phủ đúng toàn màn hình (sau khi sửa bug containing-block ở trên), chọn 1 dải giá trong modal cập nhật state đúng, bấm "Áp dụng" đóng modal và nút "Bộ lọc" hiện badge "1" đúng số filter đang áp dụng. Resize về desktop (1440×900) xác nhận khối lọc nâng cao vẫn hiện đầy đủ inline y hệt trước khi sửa, không có nút "Bộ lọc"/modal. Riêng thanh CTA sticky ở `RoomDetail.tsx` KHÔNG quan sát trực quan được với dữ liệu phòng thật trong phiên này vì backend cục bộ (`localhost:3333`) không chạy sẵn nên trang luôn rơi vào nhánh "Room not found" (return sớm trước đoạn JSX có thanh sticky) — đã xác nhận qua đọc lại code: `primaryActionButton` là nguyên văn JSX 4 nhánh đã hoạt động sẵn trong sidebar (chỉ đổi chỗ), và `tsc -b`/`vite build` không phát hiện lỗi type/cú pháp ở nhánh JSX này.

---

## 2026-08-31 — UI/UX Giai đoạn 2: Error Boundary toàn cục + tăng vùng chạm tối thiểu 44px

**Vì sao:** Tiếp tục audit UI/UX (sau Giai đoạn 1 cùng ngày, commit `62f6ade`) phát hiện 2 vấn đề: (1) `App.tsx` không có `ErrorBoundary`/`componentDidCatch` nào — 1 lỗi runtime bất kỳ (throw trong render, lifecycle...) làm React unmount toàn cây, người dùng thấy màn trắng không có lối thoát ngoài tự bấm reload trình duyệt; (2) 2 vùng chạm dưới ngưỡng khuyến nghị 44px, khó bấm trên di động — nút yêu thích (Heart) trên `RoomCard` chỉ 36px (`w-9 h-9`), nút số trang trên `Pagination` chỉ 32px (`min-w-[32px] h-8`), nút prev/next chỉ ~32px tổng (`p-2` bọc icon 16px).

**Thay đổi:**
- `src/components/common/ErrorBoundary.tsx` (mới): class component (bắt buộc — `getDerivedStateFromError`/`componentDidCatch` chưa có hook tương đương), hiện khối lỗi thân thiện tiếng Việt (icon `AlertTriangle`, tiêu đề "Đã có lỗi xảy ra") thay màn trắng, cùng style `glass-card`/`gradient-bg`/font `Outfit` (`font-heading`) đã dùng khắp app (mirror `EmptyState.tsx`). 2 nút: "Thử lại" gọi `window.location.reload()`, "Về trang chủ" gọi `window.location.href = '/'` — dùng điều hướng cứng thay vì `useNavigate`/`Link` vì đây là class component đứng trong cây đang crash, cần trang tải lại sạch thay vì chỉ đổi route trên React tree đã lỗi.
- `src/App.tsx`: bọc `ErrorBoundary` quanh `<Suspense>`/`<Routes>` bên trong `<main>` (ngoài `Suspense`, để lỗi ở bất kỳ route lazy-load nào cũng được bắt), không đổi gì khác trong cây provider (`QueryClientProvider`/`AuthProvider`/...).
- `src/components/common/RoomCard.tsx` (dòng ~130): nút yêu thích `w-9 h-9` (36px) → `w-11 h-11` (44px). Vị trí `absolute` dịch từ `bottom-3 right-3` sang `bottom-2 right-2` để tâm nút vẫn cách đều mép ảnh như trước, không đè lệch lên badge giá ở góc trái đối diện.
- `src/components/common/Pagination.tsx`: nút số trang `min-w-[32px] h-8` → `min-w-11 h-11`; nút prev/next (`p-2` bọc icon) → `w-11 h-11 flex items-center justify-center`. Giảm `gap` giữa các nút trong khối từ `gap-1.5` xuống `gap-1` để bù phần rộng thêm, tránh khối pagination tràn ngang trên màn hình hẹp khi nhiều nút (ellipsis 2 đầu).

**Đã kiểm tra:** `npm run build` (`tsc -b && vite build && npm run sitemap`) sạch — bước sitemap tự fallback về sitemap chỉ gồm trang tĩnh vì backend cục bộ không chạy trong môi trường này (không chặn build, đúng hành vi thiết kế sẵn của script). Chạy nhanh `npm run dev`, xác nhận `/rooms` vẫn render đúng bố cục (không có backend cục bộ nên danh sách trống, không quan sát trực quan được Pagination/nút yêu thích với dữ liệu thật trong phiên này) — kiểm tra chính dựa trên đọc lại JSX/class sau khi sửa.

---

## 2026-08-31 — UI/UX Giai đoạn 1: phân biệt lỗi mạng/API với "không tìm thấy kết quả" ở danh sách phòng

**Vì sao:** Kết quả audit UI/UX đọc code phát hiện `roomApi.ts` (`fetchPublicFeed`) bắt MỌI lỗi gọi API — mất mạng, lỗi server 500, timeout... — và trả về y hệt kết quả "không có phòng nào khớp" (`{ rooms: [], totalItems: 0, totalPages: 0 }`). `RoomList.tsx` không có cách nào phân biệt 2 trường hợp này, nên khi mất mạng/backend sập, người dùng thấy đúng khối "Không tìm thấy phòng phù hợp, thử đổi bộ lọc" — sai bản chất, khiến người dùng loay hoay đổi bộ lọc thay vì thử lại kết nối.

**Thay đổi:**
- `src/services/roomApi.ts`: **không** đổi `fetchPublicFeed` sang throw thẳng — hàm này còn được gọi gián tiếp qua `roomApi.getRooms()`/`getRoomsPaginated()` ở `Home.tsx` (phòng nổi bật) và `RoomDetail.tsx` (phòng tương tự), cả 2 nơi đều `.then()` không kèm `.catch()` riêng, throw thẳng ở tầng này sẽ tạo unhandled rejection ở 2 trang đó (ngoài phạm vi Giai đoạn 1). Thay vào đó, thêm field `hadError?: boolean` vào `PublicFeedResult` — `true` khi request thất bại, giữ nguyên hành vi trả mảng rỗng cho caller cũ (không đổi gì ở `Home.tsx`/`RoomDetail.tsx`, vì `getRooms()` chỉ trả `result.rooms`, không lộ field mới).
- `src/pages/RoomList.tsx`: chuyển việc gọi `getRoomsPaginated` từ `useEffect` + `useState` tay sang `useQuery` (React Query đã setup ở `App.tsx` từ trước nhưng chưa dùng ở trang này — đúng như mục "chưa làm" ghi ở log Giai đoạn 2 hiệu suất). Trong `queryFn`, tự `throw` khi `result.hadError` để react-query bắt đúng qua `isError`/`refetch` (giới hạn hành vi throw chỉ trong phạm vi trang này). Khi `isError`, hiện 1 khối `EmptyState` riêng — cùng cấu trúc/kích thước với khối "không tìm thấy" cũ nhưng đổi icon (`WifiOff`), tone màu (`rose` thay vì `amber`), nội dung ("Không tải được danh sách phòng...") và nút hành động gọi `refetch()` thay vì reset bộ lọc.
- `src/i18n/locales/{vi,en}/common.json`: thêm 3 khoá `roomList.errorTitle`/`errorDesc`/`retryButton`.

**Đã kiểm tra:** `npm run build` (`tsc -b && vite build && npm run sitemap`) sạch. Live-test bằng `npm run dev`: backend cục bộ (`localhost:3333`) vốn không chạy sẵn trong môi trường này nên `/rooms` tự nhiên rơi vào nhánh lỗi thật (không cần giả lập) — xác nhận hiện đúng khối "Couldn't load rooms" (icon wifi-off, tone đỏ) thay vì khối "không tìm thấy phòng", và bấm "Try again" gọi lại `refetch()` đúng, không kẹt loading, không crash.

---

## 2026-08-30 — Tối ưu hiệu suất Giai đoạn 2: dùng ảnh thumbnail cho card lưới phòng

**Vì sao:** Backend vừa thêm tính năng tự sinh bản resize ~480px lúc upload ảnh (`sharp`, xem dev log bff-for-pimi cùng ngày) — nối ảnh thẻ phòng trong lưới/carousel vào bản thumbnail đó thay vì luôn tải ảnh gốc full-res.

**Thay đổi:**
- `src/types/index.ts`: thêm `imageThumbnails: string[]` song song với `images` trên type `Room`.
- `src/services/roomApi.ts` (`mapBackendRoomToRoom`): map thêm `imageThumbnails` ưu tiên `image.thumbnailLink`, rơi về `image.link` khi ảnh chưa có thumbnail (upload trước khi có tính năng này).
- `src/components/common/RoomCard.tsx`: ảnh thẻ dùng `room.imageThumbnails[0]` thay vì `room.images[0]`.
- `src/data/mockData.ts`: 6 phòng demo (không dùng ở đâu trong code — có thể là data sót lại từ lúc scaffold, chưa xoá vì ngoài phạm vi đợt này) cần thêm field `imageThumbnails` để khớp type `Room`, gán tạm bằng đúng `images` (ảnh Unsplash tĩnh, không có khái niệm thumbnail thật).

**Đã kiểm tra:** `npx tsc -b && vite build` sạch (bao gồm cả bước gọi API thật lúc build sitemap, xác nhận local backend đang chạy phản hồi đúng).

---

## 2026-08-30 — Tối ưu hiệu suất Giai đoạn 1: code-split theo route, debounce tìm kiếm, lazy ảnh

**Vì sao:** Rà soát hiệu suất phát hiện app public (traffic cao nhất, ảnh hưởng SEO/LCP trực tiếp) build thành 1 bundle 935KB/268KB-gzip duy nhất — khách vãng lai ghé "/" phải tải cả code booking/profile/admin-tool trước khi thấy phòng nào. Ô tìm kiếm cũng gọi API mỗi lần gõ phím (không debounce), và banner/gallery ảnh không lazy-load.

**Thay đổi:**
- `src/App.tsx`: toàn bộ ~20 trang chuyển từ import tĩnh sang `React.lazy` + `<Suspense>`, mỗi route giờ là 1 chunk riêng chỉ tải khi điều hướng tới.
- `src/components/common/PageLoadingFallback.tsx` (mới): spinner fallback cho `Suspense`, mirror style đã dùng ở `BookingHistory.tsx`/`VerifyEmail.tsx`.
- `src/components/filter/RoomFilterBar.tsx`: ô tìm kiếm tách state cục bộ (`keywordInput`) khỏi `filters.keyword` — gõ vẫn mượt ngay lập tức, chỉ đẩy lên `onChange` (kích hoạt gọi API ở `RoomList.tsx`) sau khi ngừng gõ 350ms. Dùng `filtersRef`/`onChangeRef` để tránh bug đè mất các filter khác (quận/huyện, giá...) nếu người dùng đổi chúng trong lúc timer debounce còn đang chờ.
- `src/components/home/BannerSlider.tsx`: chỉ slide đầu tải `eager`, các slide còn lại `loading="lazy"` + `fetchPriority` ưu tiên đúng slide đang active — trước đây mọi slide (kể cả đang ẩn opacity-0) đều tải full ảnh cùng lúc, tranh băng thông với ảnh LCP thật.
- `src/pages/RoomDetail.tsx`: ảnh gallery chính giữ `eager`+`fetchPriority="high"` (là LCP của trang), các ảnh thumbnail chuyển `loading="lazy"`.

**Đã kiểm tra:** `npx tsc --noEmit` sạch. `npm run build`: bundle chính giảm từ 935KB → **386KB** (gzip 268KB → **120KB**) — `vietmapService` (thư viện bản đồ) tự động tách thành chunk riêng nhờ code-splitting theo route (trước đây bị cuốn vào bundle chính vì không có điểm chia nào).

**Chưa làm (Giai đoạn 2/3):** ảnh vẫn chưa qua CDN resize/srcset (ảnh gốc); Home/RoomList vẫn dùng `useEffect` tay thay vì `useQuery` (React Query đã setup nhưng chưa dùng ở 2 trang này); RoomDetail/Home vẫn fetch 100 phòng chỉ để lọc lấy vài phòng gợi ý/nổi bật; Firebase Messaging vẫn load cho khách ẩn danh.

---

## 2026-08-28 — Đồng bộ mã lỗi mới cho việc chặn đăng nhập ngoài phạm vi + sửa dịch sai 000049

**Vì sao:** Đi kèm thay đổi backend chặn `PIMI_ADMIN`/`HOUSE_PARTNER` chỉ được đăng nhập ở trang quản trị (xem dev log `bff-for-pimi` cùng ngày) — web này cần bản dịch cho 2 mã lỗi mới (000196/000197) để hiện đúng tiếng Việt nếu 1 tài khoản admin/cộng tác viên thử đăng nhập nhầm ở đây.

Lúc sửa phát hiện thêm mã `000049` (`src/i18n/locales/{vi,en}/errors.json`) bị dịch sai thành "Không tìm thấy người dùng"/"User not found" (trùng nghĩa `000050`), trong khi ý nghĩa thật của BE là "tài khoản không được phép đăng nhập với role yêu cầu ở app này" — sửa lại cho đúng.

**Đã kiểm tra:** JSON hợp lệ (parse bằng Python). `Login.tsx` của web này đã gọi đúng `getApiErrorMessage(err)` từ trước (không cần sửa code, chỉ cần bản dịch).

---

## 2026-08-25 — Sửa vỡ layout Navbar ở khoảng 768-1024px

**Vì sao:** Người dùng báo màn đăng nhập vỡ layout ở khoảng 770-1000px (nút "Đăng ký" hình vuông tím bị đẩy tràn ra ngoài màn hình). Root cause: menu điều hướng desktop (`nav`, 4 mục "Tìm phòng trọ/Tin tức/Về Pimi/Hỏi đáp") bật ở breakpoint `md` (768px, `hidden md:flex`), đồng thời nút mở menu mobile ẩn CÙNG breakpoint đó (`md:hidden`) — nhưng tổng bề rộng logo + menu 4 mục + khối đăng nhập/đăng ký thực tế cần tới `lg` (1024px) mới đủ chỗ trên 1 hàng. Khoảng 768-1024px vì vậy bị kẹt giữa 2 layout: menu desktop đã hiện nhưng chưa đủ chỗ, nút mobile-menu đã ẩn nên không có gì thay thế.

**Thay đổi (`src/components/common/Navbar.tsx`):** Đổi breakpoint của nav menu, nút mobile-menu, và mobile drawer từ `md` sang `lg` — khớp nhau cả 3, không còn khoảng hở giữa 2 layout.

**Đã kiểm tra:** `npx tsc --noEmit` sạch. Live trên trình duyệt: resize 850px (đúng khoảng bị báo lỗi) — header gọn gàng (logo + bell + avatar + hamburger), không còn gì tràn; resize 1100px (≥1024px) — menu desktop đầy đủ hiện đúng, vẫn vừa khít không tràn.

---

## 2026-08-25 — Sửa CSRF token luôn thiếu do đọc cookie cross-domain

**Vì sao:** Phát hiện khi điều tra "Missing or invalid CSRF token" bên ADMIN-Pimi — cùng pattern `getCookie(CSRF_COOKIE_NAME)` đọc `document.cookie`, nhưng web này deploy khác domain hoàn toàn với API (cross-site), nên JS không bao giờ đọc được cookie CSRF do BE set (dù không httpOnly) — `X-CSRF-Token` không bao giờ được gắn, mọi request ghi dữ liệu (POST/PUT/DELETE) bị chặn 1 khi có phiên đăng nhập. Web này chưa có cơ chế tự refresh token (không có handler `handleRefreshToken`), nên chỉ cần vá điểm login.

**Thay đổi (`src/services/axiosClient.ts`, `src/context/AuthContext.tsx`):** Bỏ `getCookie(CSRF_COOKIE_NAME)`, lưu CSRF token vào biến nhớ (`csrfTokenMemory`) — lấy từ response body lúc đăng nhập (backend giờ trả `csrfToken` trong JSON body), tự gọi `GET /v1/auth/csrf-token` (endpoint mới bên `bff-for-pimi`) khi thiếu (lần đầu load hoặc sau reload trang).

**Đã kiểm tra:** `npx tsc --noEmit` sạch. Xem dev log bên ADMIN-Pimi/bff-for-pimi để biết đầy đủ quá trình điều tra + verify backend.

---

## 2026-08-25 — Sửa mã lỗi 000065 dịch sai thành "SĐT không hợp lệ"

**Vì sao:** Phát hiện khi điều tra báo cáo "đăng nhập bằng email nhưng báo lỗi SĐT" bên phongtroapp — `errors.json` map `000065` → "Số điện thoại Việt Nam không hợp lệ", nhưng bên `bff-for-pimi` mã này giờ là `ERR_MSG_INTERNAL_SERVER_ERROR` (fallback chung cho lỗi server không xác định, đã đổi ý nghĩa từ lúc nào đó, client chưa cập nhật). Xác nhận cả 4 app (kể cả web này) đều dính y hệt.

**Thay đổi:** `src/i18n/locales/{vi,en}/errors.json` — `000065` đổi thành thông báo lỗi server chung, khớp đồng bộ với 3 app còn lại.

**Đã kiểm tra:** JSON hợp lệ (`python3 -m json.tool`). Xem dev log bên phongtroapp để biết đầy đủ quá trình điều tra.

---

## 2026-08-25 — Sửa vỡ layout khi thông báo có nội dung dài

**Vì sao:** Người dùng báo thông báo dài làm "UI không đáp ứng được" trên cả 3 trang web. Điều tra sống (seed thông báo thật ~800 ký tự kèm 1 chuỗi liên tục không khoảng trắng bên `bff-for-pimi`, kiểm tra trên Web-Pimi-for-owner trước — cấu trúc component giống hệt bên này) cho thấy: nội dung không có `overflow-wrap: break-word` (Tailwind `break-words`) nên chuỗi dài không khoảng trắng làm `<p>` tràn ngang, kéo theo tràn ngang toàn trang. `Navbar.tsx` và `Notifications.tsx` dùng đúng cấu trúc class y hệt (`line-clamp-2`/`truncate` không kèm `break-words`) nên áp cùng cách sửa mà không cần seed dữ liệu riêng.

**Thay đổi:**
- `src/pages/Notifications.tsx`: thêm `break-words` vào đoạn nội dung; thêm `min-w-0` vào wrapper + tiêu đề `truncate`.
- `src/components/common/Navbar.tsx`: thêm `break-words` vào đoạn nội dung trong dropdown chuông thông báo; thêm `min-w-0` vào tiêu đề `truncate`.

**Đã kiểm tra:** Đã verify cơ chế tràn ngang + cách sửa trực tiếp trên Web-Pimi-for-owner (xem dev log bên đó) bằng đo `scrollWidth`/`clientWidth` trước/sau qua trình duyệt thật. Bên này áp cùng thay đổi do cấu trúc JSX/class giống hệt (đã đối chiếu qua grep) — `npx tsc --noEmit` sạch, chưa test lại sống qua UI của web này (không có gì khác biệt về logic để cần test riêng).

---

## 2026-08-25 — Đặt lịch xem phòng: bỏ hiển thị giờ kết thúc, thêm ghi chú thời lượng

**Vì sao:** Nối UI cho thay đổi bên bff-for-pimi — khung giờ chủ nhà đề xuất giờ chỉ còn giờ bắt đầu (`endTime` sẽ là `null`), người thuê cần được báo trước buổi xem phòng dự kiến mất khoảng 15-30 phút thay vì thấy khung giờ chính xác.

**Thay đổi:**
- `src/pages/TenantAppointments.tsx`: bỏ hiển thị `endTime` ở khung giờ đã chốt lẫn danh sách khung giờ chủ nhà đề xuất; thêm dòng ghi chú thời lượng ngay trên danh sách khung giờ để chọn.
- `src/services/appointmentApi.ts`: `TimeSlot.endTime` chuyển optional/nullable.
- `src/i18n/locales/{vi,en}/common.json`: thêm `tenantAppointments.durationHint`, đối chiếu vi/en đủ.

**Đã kiểm tra:** `npx tsc --noEmit` sạch. Logic khung giờ đã verify ở tầng backend (xem dev log bff-for-pimi) — chưa test sống qua trình duyệt (cần tài khoản người thuê thao tác trên 1 lịch hẹn thật).

---

## 2026-08-24 — Gắn header `X-Client-App` — sửa lỗi đăng nhập đè cookie với 2 web kia

**Vì sao:** bff-for-pimi tách tên cookie theo từng web (`pimi_at_user` thay vì `pimi_at` chung) để 3 web (người thuê/chủ nhà/admin) không còn ghi đè cookie đăng nhập của nhau khi mở cùng lúc trên 1 trình duyệt — xem DEVELOPMENT_LOG.md bên `bff-for-pimi` để hiểu đầy đủ nguyên nhân. Web này cần tự gắn header định danh để backend biết đọc/ghi đúng cookie `..._user`.

**Thay đổi:**
- `src/services/axiosClient.ts`: thêm hằng số `CLIENT_APP = 'user'`, gắn header `X-Client-App` mặc định cho mọi request; đổi cookie CSRF đọc từ `pimi_csrf` sang `pimi_csrf_user`.
- `src/context/SocketContext.tsx`: thêm `auth: { clientApp: 'user' }` khi kết nối socket (không dùng header tuỳ chỉnh được vì đây là upgrade request thuần WebSocket).

**Ảnh hưởng:** phiên đăng nhập cũ (cookie `pimi_at` không hậu tố) sẽ không còn hợp lệ sau khi deploy — cần đăng nhập lại 1 lần.

**Đã kiểm tra:** `npx tsc --noEmit` sạch. Cơ chế tách cookie đã verify ở tầng backend (xem dev log bff-for-pimi) bằng JWT mint trực tiếp, không qua UI — chưa test lại round-trip đăng nhập thật qua UI của web này (cần người dùng tự đăng nhập, không tự động hoá được bước nhập mật khẩu).

---

## 2026-08-23 — Đánh giá phòng sau khi ở (điểm sao + bình luận)

**Vì sao:** Người thuê muốn đánh giá phòng đã ở, người thuê khác xem được trước khi quyết định thuê.

**Thay đổi:**
- `src/services/reviewApi.ts` (mới): `getRoomReviews`, `getEligibility`, `upsertMyReview`, `deleteMyReview`.
- `src/components/room/RoomReviews.tsx` (mới): khối hiển thị trên trang chi tiết phòng — điểm trung bình + số lượng, danh sách đánh giá (điểm/bình luận bị admin ẩn hiện đúng dấu hiệu "đã ẩn" thay vì trống trơn khó hiểu), nút "Viết đánh giá"/"Sửa đánh giá" chỉ hiện khi đủ điều kiện (gọi `/eligibility` 1 lần), form chọn sao + textarea, "Xem thêm" phân trang.
- `src/pages/RoomDetail.tsx`: gắn `<RoomReviews roomId={room.id} />` vào cuối trang.

**Đã kiểm tra:** `npm run build` sạch, đối chiếu i18n vi/en. Test sống qua trình duyệt thật: viết đánh giá 4 sao → hiện đúng ngay trong danh sách + điểm trung bình cập nhật; admin ẩn bình luận ở phía backend → tải lại trang hiện đúng "Bình luận đã bị ẩn bởi quản trị viên" thay vì nội dung thật.

---

## 2026-08-21 — Đồng bộ khối "trống dữ liệu" dùng chung (EmptyState)

**Vì sao:** 3 trang (Phòng yêu thích, Đã xem gần đây, Danh sách phòng khi lọc ra 0 kết quả) mỗi trang tự viết lại y hệt cấu trúc "icon tròn + tiêu đề + mô tả + nút hành động" — 2 trang mới (yêu thích/đã xem) giống nhau nhưng trang danh sách phòng (có từ trước) lại lệch hẳn: khung vuông bo góc thay vì tròn, tông màu/đệm khác, nút không có shadow/hover-scale như 2 trang kia.

**Thay đổi:**
- `src/components/common/EmptyState.tsx` (mới): component dùng chung — icon trong vòng tròn màu (`tone`: rose/indigo/amber/emerald), tiêu đề, mô tả, nút hành động (điều hướng qua `actionTo` hoặc chạy hàm qua `onAction`).
- `src/pages/FavoriteRooms.tsx`, `src/pages/RecentlyViewed.tsx`: thay khối tự viết tay bằng `<EmptyState />`.
- `src/pages/RoomList.tsx`: khối "Không tìm thấy phòng phù hợp" (khi lọc ra 0 kết quả) đổi sang dùng chung `<EmptyState />` (tone amber, nút "Reset filters" gọi `onAction`) — đồng bộ giao diện với 2 trang trên thay vì kiểu cũ.

**Đã kiểm tra:** `npm run build` sạch. Test sống qua trình duyệt thật: trang Yêu thích/Đã xem gần đây hiện đúng như trước khi tách; lọc phòng ra 0 kết quả hiện đúng khối mới (vòng tròn hổ phách + icon Info), bấm "Reset filters" trả lại đúng danh sách đầy đủ.

---

## 2026-08-21 — Đã xem gần đây — hoàn toàn phía trình duyệt, không gọi API

**Vì sao:** Người thuê muốn xem lại các phòng mình từng mở xem, khác "yêu thích" ở chỗ không cần chủ động lưu và không cần đăng nhập — chỉ đơn thuần là vết xem theo thiết bị. Yêu cầu rõ ràng từ đầu: không thêm bất kỳ API/bảng dữ liệu nào ở backend.

**Thay đổi:**
- `src/utils/recentlyViewed.ts` (mới): đọc/ghi thẳng `localStorage` (key theo **thiết bị**, không theo tài khoản — dùng chung cho khách lẫn mọi tài khoản đăng nhập, giống cách các sàn TMĐT vẫn làm). Giữ tối đa 24 phòng gần nhất kiểu LRU (xem lại 1 phòng đã có thì đẩy lên đầu thay vì trùng lặp); mỗi bản ghi chỉ giữ 1 ảnh đầu + bỏ `description`/`services` để không phình dữ liệu vô ích. Bọc try/catch quanh mọi thao tác `localStorage` (Safari riêng tư/hết quota không được phép làm gãy luồng xem phòng chính).
- `src/pages/RoomDetail.tsx`: gọi `recentlyViewedApi.add(room)` ngay sau khi fetch chi tiết phòng thành công (không ghi lúc đang loading/lỗi).
- `src/pages/Home.tsx`: thêm khối "Phòng đã xem gần đây" (đọc 1 lần lúc mount, không qua API), đặt trước "Phòng nổi bật" vì là nội dung cá nhân hoá; tự ẩn hoàn toàn nếu chưa từng xem phòng nào.
- `src/pages/RecentlyViewed.tsx` (mới): trang `/recently-viewed` — lưới đầy đủ + nút "Xoá lịch sử"; không yêu cầu đăng nhập.
- `src/components/common/Navbar.tsx`: thêm link "Đã xem gần đây" vào menu tài khoản (desktop dropdown + mobile drawer).

**Đã kiểm tra:** `npm run build` sạch, đối chiếu i18n vi/en. Test sống qua trình duyệt thật: mở 1 phòng → xác nhận đúng bản ghi (1 ảnh, không mô tả) xuất hiện trong `localStorage`; trang chủ hiện đúng khối "Phòng đã xem gần đây"; vào `/recently-viewed` thấy đúng phòng; bấm "Xoá lịch sử" → danh sách về rỗng, hiện đúng trạng thái trống.

---

## 2026-08-20 — Phòng yêu thích cho người thuê

**Vì sao:** Người thuê muốn bấm tim lưu lại các phòng đang quan tâm để xem lại sau, thay vì phải tìm kiếm lại từ đầu mỗi lần.

**Thay đổi:**
- `src/services/favoriteApi.ts` (mới): `getFavoriteIds`, `getMyFavorites`, `addFavorite`, `removeFavorite`.
- `src/context/FavoritesContext.tsx` (mới): fetch id yêu thích 1 lần ngay sau khi biết đã đăng nhập, giữ trong `Set` cục bộ; `toggleFavorite` cập nhật lạc quan trên UI trước, gọi API nền, tự revert nếu lỗi.
- `src/components/common/RoomCard.tsx`: thêm nút tim overlay góc dưới-phải ảnh (thẻ trước đây chưa có nút yêu thích nào) — bấm khi chưa đăng nhập thì báo + điều hướng `/login`, giống hệt pattern gate đăng nhập đã có ở `RoomDetail.tsx`.
- `src/pages/RoomDetail.tsx`: nút tim sẵn có ở trang chi tiết (trước đây chỉ là `useState` cục bộ giả, không gọi API nào) nay nối vào `FavoritesContext` thật.
- `src/pages/FavoriteRooms.tsx` (mới): trang "Phòng yêu thích" tại `/favorites` — lưới `RoomCard`, trạng thái rỗng có nút "Khám phá phòng trọ".
- `src/components/common/Navbar.tsx`: thêm link "Phòng yêu thích" vào menu tài khoản (cả bản desktop dropdown lẫn mobile drawer).

**Đã kiểm tra:** `npm run build` sạch, đối chiếu i18n vi/en. Test sống qua trình duyệt thật với tài khoản RENT_USER thật: bấm tim trên thẻ danh sách → API `POST` 201 → vào trang Phòng yêu thích thấy đúng phòng vừa lưu; bấm tim ở trang chi tiết phòng → đổi trạng thái đúng; bỏ tim tại trang Phòng yêu thích → API `DELETE` 200 → trang tự cập nhật về trạng thái rỗng.

---

## 2026-08-20 — Lịch sử thuê phòng dùng dữ liệu thật (thay 100% mock)

**Vì sao:** Trang "Lịch sử thuê phòng" trước đó toàn bộ là dữ liệu giả tĩnh (`INITIAL_RENTAL_HISTORY`), chưa từng gọi API thật dù backend đã có sẵn cả hợp đồng dài hạn lẫn đặt phòng ngắn hạn cho người thuê.

**Thay đổi:**
- `src/services/contractApi.ts` (mới): `getMyContracts(params)` → `GET /v1/contracts/mine`.
- `src/pages/BookingHistory.tsx`: viết lại hoàn toàn — gộp hợp đồng dài hạn (`contractApi.getMyContracts`) + đặt phòng ngắn hạn đã thanh toán (`bookingApi.getTenantBookings`, hàm đã có sẵn nhưng chưa từng được gọi), sắp theo ngày mới nhất. Bỏ khái niệm "xác nhận trực tiếp với chủ nhà" (mock cũ tự bịa, hệ thống thật không có luồng này). Nút liên hệ đổi thành "Nhắn Zalo" (mở `ContactCollaboratorModal`), modal chi tiết hợp đồng không còn hiển thị tên/SĐT chủ nhà (khớp chính sách chung — xem đợt dưới).
- `src/components/common/ContactCollaboratorModal.tsx`: thêm trạng thái rỗng khi toà nhà chưa có cộng tác viên nào.

**Đã kiểm tra:** `npm run build` sạch, đối chiếu i18n vi/en. Test sống qua trình duyệt thật: đăng nhập tài khoản có booking thật → hiện đúng thẻ "Đã thanh toán"/"Đã hoàn tất", bấm "Nhắn Zalo" mở đúng modal liên hệ cộng tác viên của toà nhà đó, bấm "Xem Đơn Đặt Phòng" điều hướng đúng sang trang trạng thái thanh toán.

---

## 2026-08-20 — Ẩn hoàn toàn thông tin liên hệ chủ nhà, chuyển sang liên hệ Zalo qua cộng tác viên

**Vì sao:** Người thuê không được liên hệ trực tiếp chủ nhà — mọi liên hệ đi qua cộng tác viên phụ trách toà nhà, kênh chính thức là Zalo (backend đã chặn từ trước, nhưng frontend còn sót code chết/mock hiển thị tên-SĐT chủ nhà nếu API từng đổi lại).

**Thay đổi:**
- `src/pages/RoomDetail.tsx`, `src/pages/TenantAppointments.tsx`: xoá hẳn khối "Chủ nhà"/nút gọi điện (`tel:`) — dữ liệu vốn luôn rỗng vì backend không trả `houseOwner` cho endpoint công khai/người thuê, nhưng vẫn dọn sạch để tránh sống lại nếu API đổi.
- `src/services/roomApi.ts`, `src/services/appointmentApi.ts`, `src/types/index.ts`, `src/data/mockData.ts`: bỏ hẳn field `landlordName`/`landlordPhone`/`landlordAvatar`/`houseOwner` khỏi type + mapping + mock data.
- `src/services/collaboratorApi.ts`: `HouseCollaborator` thêm `zaloLink` — kênh liên lạc chính thức admin cài đặt cho từng cộng tác viên.
- `src/components/common/ContactCollaboratorModal.tsx`: nút "Gọi điện" (`tel:`) đổi thành "Nhắn Zalo" (mở `zaloLink`), tự ẩn nếu admin chưa cài đặt link.
- Sửa vài chuỗi text còn nhắc "chủ nhà" như điểm liên hệ (`roomDetail.contactOwner`, `roomDetail.trustNote1`, `bookingPayment.paidText`) sang trung lập/cộng tác viên.

**Đã kiểm tra:** `npm run build` sạch, đối chiếu i18n vi/en.

---

## 2026-08-20 — Chuyển token sang cookie httpOnly, gắn CSRF

**Vì sao:** Backend (bff-for-pimi) vừa chuyển sang set token qua cookie `httpOnly` thay vì trả JSON để FE tự lưu `localStorage`. FE phải ngưng đọc/ghi token thủ công và để trình duyệt tự gửi cookie kèm request.

**Thay đổi:**
- `src/services/axiosClient.ts`: thêm `withCredentials: true`; bỏ hẳn việc tự gắn header `Authorization` (trình duyệt tự gửi cookie); gắn header `X-CSRF-Token` (đọc từ cookie `pimi_csrf`, không httpOnly) cho mọi request đổi dữ liệu — bắt buộc từ khi cookie xác thực bật `SameSite=None`.
- `src/context/AuthContext.tsx`: bỏ hẳn việc đọc/ghi `accessToken`/`refreshToken` vào `localStorage` (token giờ chỉ nằm trong cookie httpOnly); `token` bỏ khỏi context type (không còn nơi nào đọc được giá trị thật, chỉ 1 nơi dùng trước đây là socket — xem dưới); `logout()` giờ gọi thêm `POST /v1/auth/logout` (best-effort) để backend xoá cookie — trước đây chỉ xoá `localStorage` phía FE, với cookie httpOnly thì làm vậy KHÔNG đăng xuất thật.
- `src/context/SocketContext.tsx`: kết nối socket.io không còn tự gắn `auth.token` (đọc từ context, giờ luôn rỗng vì token httpOnly) — chuyển sang `withCredentials: true`, để cookie tự gửi kèm trong request handshake; kích hoạt kết nối theo `isAuthenticated` thay vì theo token.
- `src/utils/cookies.ts` (mới): helper đọc cookie `pimi_csrf`.
- Backend liên quan (bff-for-pimi, cùng đợt): `NotificationsGateway` giờ cũng đọc token từ cookie `pimi_at` trong handshake socket.io nếu không có `auth.token`/header.

**Đã kiểm tra:** `npx tsc -b` + `npm run build` sạch.

---

## 2026-08-20 — Audit bảo mật: bỏ log có thể lộ mật khẩu khi lỗi mạng

**Vì sao:** Rà soát bảo mật phát hiện `console.warn` ở luồng đăng nhập/đăng ký in nguyên object lỗi — khi request thất bại do lỗi mạng (không có response từ server), interceptor axios trả thẳng lỗi axios gốc, mà `err.config.data` chính là body request gốc chứa **mật khẩu dạng plaintext** vừa nhập.

**Thay đổi:** `src/context/AuthContext.tsx` — 2 chỗ `console.warn` (đăng nhập, đăng ký) chỉ log `{code, message}` thay vì nguyên `err`.

**Đã kiểm tra:** `tsc -b` sạch.

---

## 2026-08-20 — Sửa lỗi đăng nhập nhận sai vai trò cho tài khoản 2 vai trò

**Vì sao:** 1 tài khoản thông thường có thể vừa đăng nhập với vai trò khách thuê (ở web này) vừa với vai trò chủ nhà (ở web chủ nhà) — trước đó trang này không khai báo rõ đang xin vai trò nào khi đăng nhập, backend có thể trả nhầm JWT theo role thật trong DB (vd tài khoản có role thật `HOUSE_OWNER` đăng nhập ở đây sẽ nhận JWT role chủ nhà, khiến các API dành cho khách thuê như đặt lịch xem phòng/đặt phòng bị chặn 403 sai).

**Thay đổi:** `src/context/AuthContext.tsx` — `login()` gửi kèm `loginAs: 'RENT_USER'`; đồng thời sửa lỗi có sẵn: response đăng nhập của backend không có object `user` (chỉ `{accessToken, refreshToken, role}`), code trước đó âm thầm dùng object rỗng khiến hồ sơ hiển thị sau đăng nhập luôn thiếu id/email thật — nay gọi thêm `GET /v1/users/me` để lấy đúng hồ sơ. Nhân tiện sửa message mã lỗi `000065` (`errors.json` vi/en) cho đúng nội dung "Số điện thoại Việt Nam không hợp lệ" (trước đó bị đặt nhầm thành thông báo lỗi chung).

**Đã kiểm tra:** `tsc -b` sạch, đối chiếu i18n vi/en parity. Live browser test: đăng nhập bằng tài khoản có role thật `HOUSE_OWNER` ở web này → xác nhận JWT/role phiên đúng `RENT_USER`, hồ sơ hiển thị đúng tên/email thật thay vì rỗng.

---

## 2026-08-18 — Nút "Xem thêm" ở khối Tin tức trang chủ phản ánh đúng số bài còn lại

**Vì sao:** Nút trước đó hardcode "Xem thêm 10+ bài viết" bất kể thực tế còn bao nhiêu bài — sai khi tổng số bài ít hơn 10 (không nên hiện nút) hoặc nhiều hơn (con số "10+" không chính xác).

**Thay đổi:** `src/components/home/NewsArticlesSlider.tsx` — lấy `totalItems` từ response API, tính `remainingCount = totalItems - số bài đã hiện (tối đa 10)`; hiện "Xem thêm {remainingCount} bài viết" (cả nút desktop lẫn nút mobile), tự ẩn cả 2 nút khi `remainingCount <= 0`. Bấm vào vẫn dẫn tới `/news` như cũ.

**Đã kiểm tra:** `tsc -b` sạch. Live browser test với dữ liệu thật: 14 bài tổng → hiện đúng "Xem thêm 4 bài viết", bấm vào điều hướng đúng `/news`.

---

## 2026-08-18 — SEO (meta động, dữ liệu có cấu trúc, sitemap) + Banner slide trang chủ

**Vì sao:** App là SPA CSR thuần (Vite, không SSR/prerender) nên trước đó mọi trang dùng chung 1 tiêu đề/mô tả tĩnh trong `index.html`, không có sitemap/robots.txt, không có dữ liệu có cấu trúc — bất lợi cho SEO. Đồng thời cần khối banner quảng cáo/khuyến mãi do admin quản lý ở đầu trang chủ.

**SEO — thay đổi:**
- `src/components/common/Seo.tsx` (mới): quản lý `<title>/<meta>/<link>` theo từng trang bằng cơ chế hoisting-to-`<head>` có sẵn của React 19 (không cần react-helmet). Hỗ trợ `noindex` cho trang riêng tư.
- `src/components/common/JsonLd.tsx` (mới): render khối `<script type="application/ld+json">`.
- `src/config/seo.ts` (mới): `SITE_URL` (đọc từ env `VITE_SITE_URL`, **cần set domain thật khi deploy production**), helper `absoluteUrl()`.
- Áp dụng `<Seo>` + JSON-LD cho toàn bộ trang public (Home: Organization+WebSite+SearchAction; RoomList: canonical không kèm query + ItemList; RoomDetail: Product+BreadcrumbList; NewsDetail: Article; FAQ: FAQPage; About/Contact/Privacy: meta cơ bản) và gắn `noindex` cho toàn bộ trang riêng tư (Login, Register, Profile, Bookings, Payment, Appointments, Notifications...).
- `scripts/generate-sitemap.mjs` (mới) + `package.json`: sinh `dist/sitemap.xml` + `dist/robots.txt` sau `vite build` (đọc dữ liệu phòng/tin tức công khai thật từ API) — không chặn build nếu gọi API thất bại.
- **Lỗi thật phát hiện khi kiểm thử**: React 19 chỉ tự khử trùng `<title>` nó tự render, KHÔNG tự gỡ các thẻ `<meta name="description">/OG` tĩnh có sẵn trong `index.html` → 2 thẻ description cùng tồn tại, trình duyệt/bot luôn lấy thẻ đầu (bản chung chung sai). Sửa bằng cách đánh dấu `data-default="true"` cho thẻ tĩnh, để `Seo` tự dọn khi mount lần đầu.
- Tiện thể sửa 2 lỗi TypeScript có sẵn chặn build (không liên quan SEO): `RoomList.tsx`'s `handleResetFilters` thiếu field `rentalTermType`; `RoomDetail.tsx` so sánh sai giá trị `RoomStatus` ('AVAILABLE' → đúng phải là 'EMPTY').

**Banner slide — thay đổi:**
- `src/services/bannerApi.ts` (mới) + `src/components/home/BannerSlider.tsx` (mới): slide banner tự động chuyển (5s/lần) ở đầu trang chủ, mũi tên + chấm điều hướng, dừng khi rê chuột vào. Bấm vào: link nội bộ (`/rooms`) điều hướng SPA, link ngoài (`https://...`) mở tab mới.
- Theo yêu cầu sau đó: tiêu đề banner **chỉ hiện khi di chuột vào** (mặc định ẩn bằng `opacity`, không phải `display:none` — vẫn nằm trong DOM nên không mất giá trị SEO), **bỏ hẳn phần mô tả**.
- Tiện thể sửa 1 lỗi thật lộ ra khi kiểm thử: nếu số banner thay đổi khiến `activeIndex` cũ vượt quá phạm vi, không slide nào hiển thị — thêm phép tính chuẩn hoá lại `safeActiveIndex = activeIndex % banners.length`.

**Đã kiểm tra:** `tsc -b` sạch. Live browser test đầy đủ: title/description/canonical/OG/JSON-LD/robots đúng theo từng trang; sitemap.xml + robots.txt sinh đúng với dữ liệu thật; banner: cả link nội bộ/ngoài, auto-rotate, dot indicator, hover-hiện-tiêu-đề đều đúng.

**Việc còn để ngỏ:** chưa có ảnh chia sẻ mặc định (og:image) cho các trang chung chung (Home/RoomList/About...) — cần thiết kế ảnh banner 1200×630, ngoài phạm vi thay đổi code thuần.

---

## Trước 2026-08-18

*(Log bắt đầu từ đợt commit này trở đi — lịch sử phát triển trước đó xem `git log`.)*
