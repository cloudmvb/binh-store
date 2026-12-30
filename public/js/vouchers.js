((root, createCatalog) => {
  const catalog = createCatalog();
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  if (root) root.BS_VOUCHERS = catalog;
})(typeof window !== 'undefined' ? window : null, () => Object.freeze({
  BINHSTORE10: Object.freeze({ type: 'percent', value: 10, label: 'Giảm 10% toàn đơn', labelEn: '10% off your order' }),
  CRAFT20: Object.freeze({ type: 'percent', value: 20, label: 'Giảm 20% toàn đơn', labelEn: '20% off your order' }),
  FREESHIP: Object.freeze({ type: 'fixed', value: 30000, label: 'Giảm 30.000đ', labelEn: '30,000 VND off' }),
  QUATANG50K: Object.freeze({ type: 'fixed', value: 50000, label: 'Giảm 50.000đ', labelEn: '50,000 VND off' }),
  SUMMER2026: Object.freeze({ type: 'percent', value: 15, label: 'Giảm 15% toàn đơn', labelEn: '15% off your order' }),
  BUILD15: Object.freeze({ type: 'percent', value: 15, label: 'Giảm 15% toàn đơn', labelEn: '15% off your order' }),
  THANKYOU12: Object.freeze({ type: 'percent', value: 12, label: 'Giảm 12% toàn đơn', labelEn: '12% off your order' }),
  HAPPY20: Object.freeze({ type: 'percent', value: 20, label: 'Giảm 20% toàn đơn', labelEn: '20% off your order' }),
  GIFT30K: Object.freeze({ type: 'fixed', value: 30000, label: 'Giảm 30.000đ', labelEn: '30,000 VND off' }),
  SAVE75K: Object.freeze({ type: 'fixed', value: 75000, label: 'Giảm 75.000đ', labelEn: '75,000 VND off' }),
  SUPER10: Object.freeze({ type: 'percent', value: 10, label: 'Giảm 10% toàn đơn', labelEn: '10% off your order' }),
  MODEL25: Object.freeze({ type: 'percent', value: 25, label: 'Giảm 25% toàn đơn', labelEn: '25% off your order' }),
  LOYAL15: Object.freeze({ type: 'percent', value: 15, label: 'Giảm 15% toàn đơn', labelEn: '15% off your order' }),
  ASSEMBLY10: Object.freeze({ type: 'percent', value: 10, label: 'Giảm 10% toàn đơn', labelEn: '10% off your order' }),
  THANKS50K: Object.freeze({ type: 'fixed', value: 50000, label: 'Giảm 50.000đ', labelEn: '50,000 VND off' })
}));
