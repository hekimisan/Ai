import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

export const storageKeys = {
  STUDENTS: 'students',
  EZBER_PROGRAMS: 'ezber_programs',
  EZBER_RECORDS: 'ezber_records',
  QURAN_READINGS: 'quran_readings',
  HOMEWORK: 'homework',
  RISALE_READINGS: 'risale_readings',
  ATTENDANCE: 'attendance',
};

// Generic storage helpers
export const saveToStorage = (key: string, data: any) => {
  storage.set(key, JSON.stringify(data));
};

export const getFromStorage = (key: string) => {
  const data = storage.getString(key);
  return data ? JSON.parse(data) : null;
};

export const deleteFromStorage = (key: string) => {
  storage.delete(key);
};
