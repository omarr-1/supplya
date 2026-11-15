import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { Supplier } from '@/lib/marketplace';
import { SupplierCard } from '@/components/supplier-card';
export function Featured({suppliers}:{suppliers:Supplier[]}){const {t,href}=useI18n();return <section className="featured-section"><div className="rail"><div className="section-heading"><div><div className="section-kicker">{t('featuredBadge')} {t('suppliersAdmin')}</div><h2>{t('featured')}</h2><p>{t('featuredSub')}</p></div><Link className="text-link" to={href('/suppliers')}>{t('allSuppliers')}<ArrowUpRight size={18}/></Link></div><div className="supplier-grid">{suppliers.slice(0,3).map(s=><SupplierCard key={s.id} supplier={s}/>)}</div></div></section>}
