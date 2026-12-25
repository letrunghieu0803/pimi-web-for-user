const normalize = (value: string) => value.normalize('NFC').toLowerCase();

/**
 * Ghép địa chỉ với phường/quận, bỏ phần đã có sẵn: địa chỉ của toà nhà thường là địa chỉ đầy đủ
 * ("... Phường Tràng Tiền,Quận Hoàn Kiếm,Thành Phố Hà Nội") nên nối thêm sẽ bị lặp.
 */
export const formatFullAddress = (address: string, ...parts: string[]): string =>
  parts.reduce((full, part) => {
    if (!part) return full;
    if (!full) return part;
    const escaped = normalize(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Không khớp giữa chừng một từ/số: "Phường 1" không được coi là đã có trong "Phường 10".
    const alreadyThere = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u').test(normalize(full));
    return alreadyThere ? full : `${full}, ${part}`;
  }, address);
