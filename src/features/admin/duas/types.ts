export interface Dua {
  ramadanDay: number;
  textAr: string;
  textEn: string;
  source: string;
}

export type DuaPayload = Pick<Dua, 'textAr' | 'textEn' | 'source'>;
