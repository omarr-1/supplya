import { type RouteConfig, route } from '@react-router/dev/routes';

export default [
	route(':lang?', 'routes/home.tsx'),
	route(':lang?/suppliers', 'routes/suppliers.tsx'),
	route(':lang?/suppliers/:slug', 'routes/supplier.tsx'),
	route(':lang?/login', 'routes/login.tsx'),
	route(':lang?/register', 'routes/register.tsx'),
	route(':lang?/dashboard', 'routes/dashboard.tsx'),
	route(':lang?/supplier-dashboard', 'routes/supplier-dashboard.tsx'),
	route(':lang?/admin', 'routes/admin.tsx'),
	route(':lang?/plans', 'routes/plans.tsx'),
	route(':lang?/subscriptions', 'routes/subscriptions.tsx'),
	route('api/ecommerce/subscriptions', 'routes/api.ecommerce.subscriptions.ts'),
	route('api/ecommerce/subscriptions/manage', 'routes/api.ecommerce.subscriptions.manage.ts'),
	route('llms.txt', 'routes/llms.txt.ts'),
	route('sitemap.xml', 'routes/sitemap.xml.ts'),
	route('robots.txt', 'routes/robots.txt.ts'),
	route('api/health', 'routes/api.health.ts'),
	route('api/*', 'routes/api.$.ts'),
] satisfies RouteConfig;
