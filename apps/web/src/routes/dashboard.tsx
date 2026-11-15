import type { Route } from './+types/dashboard';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { BuyerDashboard } from '@/components/dashboard/buyer-dashboard';
import { SessionGate } from '@/components/dashboard/session-gate';
import { factoryImage } from '@/lib/marketplace';
export function clientLoader({params}:Route.ClientLoaderArgs){return {user:requireAuth(params.lang==='ar'?'/ar/login':'/login')};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <main className="loading-block">SUPPLYA…</main>;}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'لوحة المشتري — SUPPLYA':'Buyer dashboard — SUPPLYA',description:params.lang==='ar'?'تابع طلباتك وعروض الأسعار والموردين المحفوظين.':'Track inquiries, quotations, and saved suppliers in your SUPPLYA buyer dashboard.',image:factoryImage,noindex:true});}
export default function Dashboard(){return <SessionGate><BuyerDashboard/></SessionGate>;}
