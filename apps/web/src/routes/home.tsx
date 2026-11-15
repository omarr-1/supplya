import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { getSuppliers } from '@/lib/marketplace.server';
import { factoryImage } from '@/lib/marketplace';
import { Hero } from '@/components/home/hero';
import { Industries } from '@/components/home/industries';
import { Featured } from '@/components/home/featured';
import { HowItWorks } from '@/components/home/how-it-works';
import { SupplierCta } from '@/components/home/supplier-cta';
import { localeLinks } from '@/lib/locale-links';
export function links(){return localeLinks('/');}
export function meta({matches,location,params}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'SUPPLYA — اكتشف الموردين في مصر':'SUPPLYA — Discover Egyptian suppliers',description:params.lang==='ar'?'اكتشف المصانع وتجار الجملة والخدمات الصناعية في مصر. قارن الموردين واطلب عروض الأسعار وتواصل مع شريك أعمالك القادم على SUPPLYA.':'Discover Egyptian factories, wholesalers, and industrial services. Compare suppliers, request quotations, and find your next business partner on SUPPLYA.',image:factoryImage,jsonLd:[{'@context':'https://schema.org','@type':'WebSite',name:'SUPPLYA'},{'@context':'https://schema.org','@type':'Organization',name:'SUPPLYA',description:params.lang==='ar'?'منصة اكتشاف الموردين وطلب عروض الأسعار في مصر':'Egyptian supplier discovery and quotation marketplace'}]});}
export async function loader({params}:Route.LoaderArgs){if(params.lang&&params.lang!=='ar'&&params.lang!=='en')throw new Response('Not found',{status:404});return {suppliers:await getSuppliers()};}
export default function Home({loaderData}:Route.ComponentProps){return <main><Hero/><Industries/><Featured suppliers={loaderData.suppliers.filter(s=>s.featured)}/><HowItWorks/><SupplierCta/></main>;}
