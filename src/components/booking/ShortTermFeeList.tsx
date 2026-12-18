import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShortTermFee } from '@/types';
import { formatMoney } from '@/utils/money';

/** Phụ phí thuê ngắn hạn từng khoản — không nằm trong tiền đặt phòng. */
export const ShortTermFeeList: React.FC<{ fees: ShortTermFee[] }> = ({ fees }) => {
  const { t } = useTranslation();
  return (
    <ul className="space-y-1">
      {fees.map((fee, index) => (
        <li key={index} className="flex justify-between gap-3 text-xs text-slate-600">
          <span>{fee.name}</span>
          <span className="font-semibold text-slate-800 whitespace-nowrap">
            {formatMoney(Number(fee.price))} {t('roomDetail.currency')}
            {t(`roomDetail.shortFeeUnit.${fee.unit}`)}
          </span>
        </li>
      ))}
    </ul>
  );
};
