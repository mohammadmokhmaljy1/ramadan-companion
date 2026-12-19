export interface MockDua {
  ramadanDay: number;
  textAr: string;
  textEn: string;
  source: string;
}

// Mock fixtures: 18 completed days and 12 days awaiting content.
const populatedDays = new Set(Array.from({ length: 18 }, (_, index) => index + 1));

export const mockDuas: MockDua[] = Array.from({ length: 30 }, (_, index) => {
  const ramadanDay = index + 1;
  const isPopulated = populatedDays.has(ramadanDay);

  return {
    ramadanDay,
    textAr: isPopulated
      ? ramadanDay === 1
        ? 'اللَّهُمَّ بَلِّغْنَا رَمَضَانَ وَأَعِنَّا فِيهِ عَلَى الصِّيَامِ وَالْقِيَامِ'
        : `دعاء تجريبي لليوم ${ramadanDay}`
      : '',
    textEn: isPopulated ? `Sample dua for day ${ramadanDay}` : '',
    source: isPopulated ? 'Mock data' : '',
  };
});
