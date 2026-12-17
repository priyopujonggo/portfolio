import type { IconName } from './data/icons.js';

export const workspaces: readonly {
	n: number;
	route: '/' | '/about' | '/projects' | '/contact' | '/desktop';
	label: string;
	icon: IconName;
}[] = [
	{ n: 1, route: '/', label: 'Home', icon: 'home' },
	{ n: 2, route: '/about', label: 'About', icon: 'user' },
	{ n: 3, route: '/projects', label: 'Projects', icon: 'folder' },
	{ n: 4, route: '/contact', label: 'Contact', icon: 'mail' },
	{ n: 5, route: '/desktop', label: 'Desktop', icon: 'monitor' }
];
