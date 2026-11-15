import { useLocation } from 'react-router';
import { en } from '@/data/i18n/en';
import { ar } from '@/data/i18n/ar';
export type TextKey = keyof typeof en;
export function localeFromPathname(path: string) { return path.split('/')[1] === 'ar' ? 'ar' : 'en'; }
export function useI18n() {
 const { pathname } = useLocation();
 const lang = localeFromPathname(pathname);
 return { lang, isAr: lang === 'ar', t: (key: TextKey) => lang === 'ar' ? ar[key] : en[key], href: (path = '/') => lang === 'ar' ? `/ar${path === '/' ? '' : path}` : path, text: (english: string, arabic: string) => lang === 'ar' ? arabic : english };
}
