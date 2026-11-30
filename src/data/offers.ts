export type DiscountCode = {
  code: string;
  kind: 'percent';
  value: number;
  active: boolean;
  expiresAt: string;
};

export const offers = [
  { minimumPacks: 3, discountPercent: 10, label: 'Buy 3 packs, get 10% off' },
  { minimumPacks: 4, discountPercent: 15, label: 'Buy 4 packs, get 15% off' },
];

export const discountCodes: DiscountCode[] = [
  { code: 'TEATIME5', kind: 'percent', value: 5, active: true, expiresAt: '2027-12-31' },
];
