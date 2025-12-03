import { create } from 'zustand';

type Language = 'en' | 'ja';

interface Translations {
  [key: string]: {
    en: string;
    ja: string;
  };
}

export const translations: Translations = {
  'app.title': { en: 'Time Card System', ja: '勤怠管理システム' },
  'login.title': { en: 'Login', ja: 'ログイン' },
  'login.button': { en: 'Sign In', ja: 'ログイン' },
  'login.username': { en: 'Username', ja: 'ユーザー名' },
  'login.password': { en: 'Password', ja: 'パスワード' },
  'status.working': { en: 'Working', ja: '勤務中' },
  'status.break': { en: 'On Break', ja: '休憩中' },
  'status.off': { en: 'Off Duty', ja: '退勤済' },
  'status.completed': { en: 'Work Completed', ja: 'お疲れ様でした' },
  'status.completedMessage': { en: 'You have completed your work for today.', ja: '本日の勤務は終了しました。' },
  'action.startWork': { en: 'Start Work', ja: '出勤' },
  'action.endWork': { en: 'End Work', ja: '退勤' },
  'action.startBreak': { en: 'Break', ja: '休憩' },
  'action.endBreak': { en: 'Resume', ja: '復帰' },
  'table.date': { en: 'Date', ja: '日付' },
  'table.location': { en: 'Location', ja: '勤務場所' },
  'table.start': { en: 'Start', ja: '出勤' },
  'table.breakStart': { en: 'Break Start', ja: '休憩開始' },
  'table.breakEnd': { en: 'Break End', ja: '休憩終了' },
  'table.end': { en: 'End', ja: '退勤' },
  'table.total': { en: 'Total', ja: '合計' },
  'table.notes': { en: 'Notes', ja: '備考' },
  'nav.kiosk': { en: 'Kiosk', ja: '打刻' },
  'nav.history': { en: 'History', ja: '履歴' },
  'nav.logout': { en: 'Logout', ja: 'ログアウト' },
  'clock.date': { en: 'Date', ja: '日付' },
  'clock.time': { en: 'Time', ja: '時刻' },
};

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

export const useLanguage = create<LanguageState>((set, get) => ({
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
  t: (key) => {
    const lang = get().language;
    return translations[key]?.[lang] || key;
  },
}));
