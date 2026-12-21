/** 'yyyy-MM-dd' -> 'dd/MM/yyyy' (không qua Date nên không lệch múi giờ). */
export const formatDateKey = (key: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : key;
};
