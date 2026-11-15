import type { Route } from './+types/register';
import { seo } from '@/lib/seo';
import { AuthForm } from '@/components/auth/auth-form';
import { factoryImage } from '@/lib/marketplace';
import { localeLinks } from '@/lib/locale-links';
export function links(){return localeLinks('/register');}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'إنشاء حساب — SUPPLYA':'Join Egypt’s supplier network — SUPPLYA',description:params.lang==='ar'?'انضم إلى SUPPLYA كمشتري أو مورد. اكتشف المصانع وتجار الجملة في مصر وأرسل طلبات عروض الأسعار وأنشئ ملف شركتك.':'Join SUPPLYA as a buyer or supplier. Discover Egyptian manufacturers, send quotation requests, and create your company listing for admin approval.',image:factoryImage});}
export default function Register(){return <AuthForm register/>;}
