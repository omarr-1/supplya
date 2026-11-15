import { redirect } from 'react-router';
import type { Route } from './+types/supplier-dashboard';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { SupplierDashboard } from '@/components/dashboard/supplier-dashboard';
import { SessionGate } from '@/components/dashboard/session-gate';
import { factoryImage } from '@/lib/marketplace';
export function clientLoader({params}:Route.ClientLoaderArgs){const prefix=params.lang==='ar'?'/ar':'';const user=requireAuth(prefix+'/login');if(user.role!=='supplier')throw redirect(prefix+'/dashboard');return {user};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <main className="loading-block">SUPPLYA…</main>;}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'لوحة المورد — SUPPLYA':'Supplier dashboard — SUPPLYA',description:params.lang==='ar'?'أدِر ملف شركتك ومنتجاتك وطلبات المشترين على SUPPLYA.':'Manage your supplier listing, products, buyer leads, and quotations on SUPPLYA.',image:factoryImage,noindex:true});}
export default function Dashboard(){return <SessionGate role="supplier"><SupplierDashboard/></SessionGate>;}
