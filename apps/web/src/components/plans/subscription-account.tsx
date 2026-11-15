import { Link } from 'react-router';
import { CreditCard, ArrowUpRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { useAuth } from '@/hooks/use-auth';
import pb from '@/lib/pocketbase-client';
import type { Supplier } from '@/lib/marketplace';

export function SubscriptionAccount() {
	const { t, href } = useI18n();
	const { user } = useAuth();
	const listings = usePocketbaseRecords<Supplier>('suppliers', {
		filter: pb.filter('owner = {:owner}', { owner: user?.id || '' }),
		enabled: user?.role === 'supplier',
	});
	const supplier = listings.records[0];
	const active = supplier?.active_plan || 'Free';
	const request = supplier?.requested_plan;

	return <main className="rail dashboard-layout">
		<DashboardNav />
		<section className="dashboard-main">
			<span className="section-kicker">{t('account')}</span>
			<h1>{t('billing')}</h1>
			<div className="dashboard-panel subscription-panel">
				<CreditCard size={36} />
				{listings.isLoading ? <p>{t('loading')}</p> : listings.error ?
					<p className="form-error">{t('error')}</p> : <>
						<h2>{active === 'Free' ? t('free') : active}</h2>
						<span className="status-badge approved">{t('active')}</span>
						{request && request !== active && <p>{t('requestPlan')}: <strong>{request}</strong> · {t('pending')}</p>}
					</>}
				<Link className="btn btn-navy" to={href('/plans')}>{t('plans')}<ArrowUpRight size={17} /></Link>
				<p className="demo-note">{t('noPayment')}</p>
			</div>
		</section>
	</main>;
}
