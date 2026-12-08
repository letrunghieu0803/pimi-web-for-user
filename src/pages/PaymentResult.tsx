import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { bookingApi } from '@/services/bookingApi';
import { Seo } from '@/components/common/Seo';

type View = 'checking' | 'success' | 'received' | 'pending' | 'failed' | 'incomplete' | 'error';

const ICONS: Record<View, React.ReactNode> = {
  checking: <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />,
  success: <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />,
  received: <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />,
  pending: <Clock className="w-12 h-12 text-amber-500 mx-auto" />,
  failed: <XCircle className="w-12 h-12 text-rose-500 mx-auto" />,
  incomplete: <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto" />,
  error: <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />,
};

const PAID_STATUSES = ['PAID', 'CHECKED_IN', 'PAYOUT_COMPLETED'];

// Trang 9Pay đưa khách về sau khi nhập thẻ. Công khai: khách đặt trên app thì trình duyệt này chưa đăng nhập.
// Kết quả thật do backend xác minh checksum — không tin tham số trên link.
export const PaymentResult: React.FC = () => {
  const { t } = useTranslation();
  const { bookingId } = useParams<{ bookingId: string }>();
  const [searchParams] = useSearchParams();
  // `+` của base64 bị đọc thành khoảng trắng nếu cổng không mã hoá khi gắn lên link.
  const result = searchParams.get('result')?.replace(/ /g, '+') || '';
  const checksum = searchParams.get('checksum') || '';

  const [view, setView] = useState<View>(result && checksum ? 'checking' : 'incomplete');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!result || !checksum) return;
    let cancelled = false;
    bookingApi
      .confirmCardReturn(result, checksum)
      .then((res: any) => {
        if (cancelled) return;
        const data = res?.data || res;
        if (data.payment === 'SUCCESS') {
          setView(PAID_STATUSES.includes(data.bookingStatus) ? 'success' : 'received');
        } else if (data.payment === 'PENDING') {
          setView('pending');
        } else {
          setReason(data.failureReason || '');
          setView('failed');
        }
      })
      .catch(() => {
        if (!cancelled) setView('error');
      });
    return () => {
      cancelled = true;
    };
  }, [result, checksum]);

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <Seo title={t('paymentResult.title')} path={`/payment-result/${bookingId}`} noindex />
      <div className="glass-panel p-8 rounded-3xl shadow-xl border border-slate-200/90 text-center space-y-4">
        {ICONS[view]}
        {view === 'checking' ? (
          <p className="text-sm text-slate-500">{t('paymentResult.checking')}</p>
        ) : (
          <>
            <h1 className="text-lg font-black text-slate-900 font-heading">{t(`paymentResult.${view}Title`)}</h1>
            <p className="text-sm text-slate-500">{t(`paymentResult.${view}Text`)}</p>
            {reason && <p className="text-xs font-semibold text-rose-600">{reason}</p>}
            <Link
              to={`/payment/${bookingId}`}
              className="inline-block px-6 py-3 rounded-2xl gradient-bg text-white font-bold text-sm"
            >
              {t('paymentResult.viewBooking')}
            </Link>
            <p className="text-[11px] text-slate-400">{t('paymentResult.appHint')}</p>
          </>
        )}
      </div>
    </div>
  );
};
