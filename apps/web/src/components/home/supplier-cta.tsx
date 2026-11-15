import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { useI18n } from '@/lib/i18n';
export function SupplierCta(){const {t,href}=useI18n();return <section className="rail supplier-cta"><div><span className="section-kicker">{t('forSuppliers')}</span><h2>{t('supplierCta')}</h2><p>{t('supplierCtaSub')}</p></div><Link className="btn btn-amber" to={href('/register')+'?role=supplier'}>{t('join')}<ArrowUpRight size={18}/></Link><div className="cta-decoration" aria-hidden="true"><span/><span/><span/></div></section>}
