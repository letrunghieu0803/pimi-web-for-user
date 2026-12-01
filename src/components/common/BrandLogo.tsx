import React from 'react';

// Logo thương hiệu Pimi (linh vật chim cánh cụt, cùng ảnh với favicon) — dùng ở MỌI chỗ hiện logo
// (header, footer, trang đăng nhập...) để hình ảnh thương hiệu thống nhất. Truyền kích thước + bo góc qua
// className. alt mặc định rỗng vì logo thường đứng cạnh chữ "Pimi"; đứng một mình thì truyền alt="Pimi".
export const BrandLogo: React.FC<{ className?: string; alt?: string }> = ({
  className = 'w-11 h-11 rounded-2xl',
  alt = '',
}) => (
  <img
    src="/favicon.png"
    alt={alt}
    width={64}
    height={64}
    draggable={false}
    className={`shrink-0 bg-sky-200 object-cover shadow-md shadow-sky-900/15 ${className}`}
  />
);
