import { redirect } from 'react-router';
import type { Route } from './+types/admin';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { SessionGate } from '@/components/dashboard/session-gate';
import { factoryImage } from '@/lib/marketplace';
export function clientLoader({params}:Route.ClientLoaderArgs){const prefix=params.lang==='ar'?'/ar':'';const user=requireAuth(prefix+'/login');if(user.role!=='admin')throw redirect(prefix+'/dashboard');return {user};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <main className="loading-block">SUPPLYA…</main>;}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'إدارة السوق — SUPPLYA':'Marketplace administration — SUPPLYA',description:params.lang==='ar'?'أدِر المستخدمين والموردين والتوثيق وطلبات الأسعار.':'Manage users, supplier applications, verification, leads, and membership requests.',image:factoryImage,noindex:true});}
export default function Admin(){return <SessionGate role="admin"><AdminDashboard/></SessionGate>;}
