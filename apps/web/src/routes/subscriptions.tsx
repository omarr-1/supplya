import type { Route } from './+types/subscriptions';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { SubscriptionAccount } from '@/components/plans/subscription-account';
import { SessionGate } from '@/components/dashboard/session-gate';
import { factoryImage } from '@/lib/marketplace';
export function clientLoader({params}:Route.ClientLoaderArgs){requireAuth(params.lang==='ar'?'/ar/login':'/login');return null;}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <main className="loading-block">SUPPLYA…</main>;}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'العضوية والفوترة — SUPPLYA':'Membership & billing — SUPPLYA',description:params.lang==='ar'?'تابع عضويتك وخطتك وطلبات الترقية على SUPPLYA.':'View your membership, plan status, and supplier upgrade requests on SUPPLYA.',image:factoryImage,noindex:true});}
export default function Subscriptions(){return <SessionGate><SubscriptionAccount/></SessionGate>;}
