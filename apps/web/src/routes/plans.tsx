import type { Route } from './+types/plans';
import { seo } from '@/lib/seo';
import { MembershipPlans } from '@/components/plans/membership-plans';
import { factoryImage } from '@/lib/marketplace';
import { localeLinks } from '@/lib/locale-links';
export function links(){return localeLinks('/plans');}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'خطط الموردين — SUPPLYA':'Supplier memberships — SUPPLYA',description:params.lang==='ar'?'قارن الخطط المجانية وPro وPremium للظهور على منصة SUPPLYA. لا يتم تحصيل مدفوعات في السوق التجريبي.':'Compare Free, Pro, and Premium supplier memberships on SUPPLYA. Request enhanced visibility for your Egyptian business. No payment is collected in this demo.',image:factoryImage});}
export default function Plans(){return <MembershipPlans/>;}
