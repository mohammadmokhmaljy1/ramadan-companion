export interface Country {
  code: string;
  nameAr: string;
  nameEn: string;
}

export const countries: Country[] = [
  { code: 'SY', nameAr: 'سوريا', nameEn: 'Syria' },
  { code: 'EG', nameAr: 'مصر', nameEn: 'Egypt' },
  { code: 'AE', nameAr: 'الإمارات', nameEn: 'United Arab Emirates' },
  { code: 'TR', nameAr: 'تركيا', nameEn: 'Türkiye' },
  { code: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia' },
  { code: 'LB', nameAr: 'لبنان', nameEn: 'Lebanon' },
];
