import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { AuthForm } from '@/components/auth/auth-form';
import { factoryImage } from '@/lib/marketplace';
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'تسجيل الدخول — SUPPLYA':'Sign in — SUPPLYA',description:params.lang==='ar'?'سجّل الدخول إلى حسابك في SUPPLYA لتتبع طلبات عروض الأسعار وحفظ الموردين وإدارة شركتك.':'Sign in to SUPPLYA to track your quotation requests, save Egyptian suppliers, and manage your company profile and buyer conversations.',image:factoryImage,noindex:true});}
export default function Login(){return <AuthForm/>;}
