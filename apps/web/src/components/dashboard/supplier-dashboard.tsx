import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/hooks/use-auth';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import type { Supplier } from '@/lib/marketplace';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { ListingForm } from '@/components/dashboard/listing-form';
import { ProductManager } from '@/components/dashboard/product-manager';
import { LeadManager } from '@/components/dashboard/lead-manager';
export function SupplierDashboard(){const {t,href}=useI18n();const {user}=useAuth();const [params]=useSearchParams();const [tab,setTab]=useState('listing');const listings=usePocketbaseRecords<Supplier>('suppliers',{filter:pb.filter('owner = {:owner}',{owner:user?.id||''}),enabled:Boolean(user)});const s=listings.records[0];return <main className="rail dashboard-layout"><DashboardNav/><section className="dashboard-main"><span className="section-kicker">{t('supplier')}</span><h1>{t('supplierTitle')}</h1><p className="page-subtitle">{t('supplierSub')}</p><div className="dashboard-tabs">{(['listing','products','leads'] as const).map(k=><button key={k} className={tab===k?'active':''} disabled={!s&&k!=='listing'} onClick={()=>setTab(k)}>{t(k)}</button>)}<Link className="text-link" to={href('/plans')}>{t('memberships')}</Link></div>{listings.isLoading?<p className="loading-block">{t('loading')}</p>:listings.error?<div className="empty-state"><p>{t('error')}</p><button className="btn btn-outline" onClick={()=>void listings.reload()}>{t('retry')}</button></div>:tab==='listing'?<ListingForm key={s?.id||'new'} supplier={s} onSaved={listings.reload} selectedPlan={params.get('plan')||undefined}/>:tab==='products'&&s?<ProductManager supplier={s}/>:s?<LeadManager supplier={s}/>:null}</section></main>}
