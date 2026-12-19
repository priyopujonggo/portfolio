import type { IconName } from './icons.js';

// Isi mengikuti CV. Nomor telepon sengaja tidak ditampilkan di web publik.
export const profile = {
	name: 'Priyo Pujonggo',
	role: 'Fullstack Developer',
	location: 'Indonesia',
	years: '5+ years',
	education: 'B.Eng. Informatics, Universitas Amikom Purwokerto (2013–2020)',
	status: 'Available for full-time or contract roles',
	tagline: 'Building enterprise-scale web systems for BUMN, government, and banking clients.',
	about: [
		'Fullstack developer with 5+ years of experience delivering enterprise-scale web systems for BUMN and government clients, including BPJS Ketenagakerjaan and Bank BTN.',
		'Works across the stack: modern frontends (Next.js, SvelteKit, Vue.js), backend APIs (Laravel, Express.js, Node.js), and relational databases (PostgreSQL, MySQL, Oracle). Also builds end-to-end business systems independently, such as a production-management ERP for a furniture manufacturer. Experienced in regulated, high-availability environments.'
	],
	experience: [
		{
			company: 'Vascomm Solusi Teknologi',
			period: 'Nov 2025 – Mar 2026',
			note: 'SAIM Finance App, a financial management system for a school (Next.js, Prisma, PostgreSQL).'
		},
		{
			company: 'Indocyber · BPJS Ketenagakerjaan placement',
			period: 'Jun 2024 – Jul 2025',
			note: 'eJakon, a government platform for construction-services membership and online claims (Express.js, EJS, Oracle).'
		},
		{
			company: 'Vascomm',
			period: 'Oct 2022 – Feb 2025',
			note: 'BTN Smart Residence and the BTN QRIS payment architecture for Bank BTN (Express.js).'
		},
		{
			company: 'Tasa',
			period: 'Jun 2022 – Jun 2023',
			note: 'Web applications with Laravel 9, Vue.js, PHP 8, and MySQL.'
		},
		{
			company: 'PT. Empatix',
			period: 'Mar 2021 – Jun 2022',
			note: 'Tixgym gym-management platform and a bike-expedition tracking app.'
		}
	],
	email: 'prio.pujonggo@gmail.com',
	links: [
		{
			label: 'GitHub',
			icon: 'github',
			handle: 'priyopujonggo',
			href: 'https://github.com/priyopujonggo'
		},
		{
			label: 'LinkedIn',
			icon: 'linkedin',
			handle: 'priyo-pujonggo',
			href: 'https://www.linkedin.com/in/priyo-pujonggo-439769203/'
		},
		{
			label: 'Discord',
			icon: 'discord',
			handle: 'Discord profile',
			href: 'https://discord.com/users/967756190790615040'
		},
		{ label: 'X', icon: 'x', handle: '@PrioPujonggo', href: 'https://x.com/PrioPujonggo' }
	] as { label: string; icon: IconName; handle: string; href: string }[]
};
