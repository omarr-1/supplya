import type { Route } from './+types/suppliers';
import { seo, siteOriginFrom, absoluteUrl } from '@/lib/seo';
import { getSuppliers } from '@/lib/marketplace.server';
import { factoryImage } from '@/lib/marketplace';
import { SupplierDirectory } from '@/components/directory/supplier-directory';
import { localeLinks } from '@/lib/locale-links';
export function links(){return localeLinks('/suppliers');}
export const loader=async()=>({suppliers:await getSuppliers()});
export function meta({matches,location,params,loaderData}:Route.MetaArgs){return seo({matches,location},{title:params.lang==='ar'?'دليل الموردين في مصر — SUPPLYA':'Egyptian Supplier Directory — SUPPLYA',description:params.lang==='ar'?'ابحث عن المصنعين وتجار الجملة في مصر. صفّ حسب القطاع والموقع والحد الأدنى للطلب والإمكانات والتوثيق وقارن الخيارات واطلب عرض سعر.':'Find factories and wholesalers in Egypt. Filter by industry, location, minimum order, capabilities, and verification, compare options, and request quotations.',image:factoryImage,jsonLd:{'@context':'https://schema.org','@type':'CollectionPage',name:params.lang==='ar'?'دليل الموردين SUPPLYA':'SUPPLYA supplier directory',mainEntity:{'@type':'ItemList',itemListElement:loaderData?.suppliers.map((s,i)=>({'@type':'ListItem',position:i+1,name:params.lang==='ar'?s.name_ar:s.name,url:absoluteUrl(siteOriginFrom(matches),(params.lang==='ar'?'/ar':'')+'/suppliers/'+s.slug)}))||[]}}});}
export default function Suppliers({loaderData}:Route.ComponentProps){return <SupplierDirectory suppliers={loaderData.suppliers}/>;}
