export interface HoroscopeSection {
  id: string;
  title: string;
  content: string;
}

export interface HoroscopeData {
  title: string;
  sections: HoroscopeSection[];
}

export const HOROSCOPE_DATA: HoroscopeData | null = null;
