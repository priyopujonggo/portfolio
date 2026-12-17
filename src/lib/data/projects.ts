export type Project = {
	slug: string;
	title: string;
	client: string;
	summary: string;
	tags: string[];
	href?: string;
};

// Proyek diambil dari bagian "Selected Projects" di CV.
export const projects: Project[] = [
	{
		slug: 'simply-erp',
		title: 'Simply ERP',
		client: 'CV. Simply Creation',
		summary:
			'Production and WIP management ERP for a furniture manufacturer: sales orders, WIP tracking across production departments, inventory, budgeting/HPP, scheduling, and role-based access with a database-trigger audit trail.',
		tags: ['sveltekit', 'typescript', 'postgresql', 'drizzle'],
		href: 'https://erp.simplycreation.id'
	},
	{
		slug: 'ejakon',
		title: 'eJakon',
		client: 'BPJS Ketenagakerjaan',
		summary:
			'Government digital platform for construction-services (Jasa Konstruksi) membership and online claims, built to national public-sector security and reliability standards.',
		tags: ['express', 'oracle'],
		href: 'https://ejakon.bpjsketenagakerjaan.go.id'
	},
	{
		slug: 'bale-community',
		title: 'BTN Bale Community',
		client: 'Bank BTN',
		summary:
			'Enterprise smart-residence platform covering community management, a merchant dashboard, social features, and mobile apps for Android and iOS.',
		tags: ['enterprise', 'mobile'],
		href: 'https://balecommunity.btn.co.id'
	},
	{
		slug: 'saim-finance',
		title: 'SAIM Finance Backoffice',
		client: 'SAIM Surabaya',
		summary:
			'Internal financial management and reporting system for a school, covering administration, financial data, and integrated dashboards.',
		tags: ['nextjs', 'typescript', 'prisma', 'postgresql'],
		href: 'https://finance.saim.sch.id'
	}
];
