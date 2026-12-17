import type { IconName } from './icons.js';

export type Level = 'proficient' | 'familiar' | 'exploring';
export type Skill = { name: string; icon: IconName; level: Level };
export type SkillGroup = { group: string; items: Skill[] };

// Level mengikuti CV (Proficient / Familiar).
// Item yang belum ada di CV (Go, Spring Boot, MariaDB, Supabase, Firebase) diberi 'exploring'.
// TODO: sesuaikan level dengan kemampuanmu sebelum dipublikasikan.
export const stack: SkillGroup[] = [
	{
		group: 'Languages',
		items: [
			{ name: 'TypeScript', icon: 'typescript', level: 'proficient' },
			{ name: 'JavaScript', icon: 'javascript', level: 'proficient' },
			{ name: 'PHP', icon: 'php', level: 'proficient' },
			{ name: 'Python', icon: 'python', level: 'familiar' },
			{ name: 'Rust', icon: 'rust', level: 'familiar' },
			{ name: 'Go', icon: 'go', level: 'exploring' }
		]
	},
	{
		group: 'Frontend',
		items: [
			{ name: 'Next.js', icon: 'nextjs', level: 'proficient' },
			{ name: 'React', icon: 'react', level: 'proficient' },
			{ name: 'SvelteKit', icon: 'svelte', level: 'proficient' },
			{ name: 'Vue.js', icon: 'vue', level: 'proficient' },
			{ name: 'Nuxt', icon: 'nuxt', level: 'proficient' },
			{ name: 'Tailwind CSS', icon: 'tailwind', level: 'proficient' },
			{ name: 'shadcn/ui', icon: 'shadcn', level: 'familiar' },
			{ name: 'Framer Motion', icon: 'framer', level: 'familiar' }
		]
	},
	{
		group: 'Backend',
		items: [
			{ name: 'Node.js', icon: 'node', level: 'proficient' },
			{ name: 'Express.js', icon: 'express', level: 'proficient' },
			{ name: 'Laravel', icon: 'laravel', level: 'proficient' },
			{ name: 'FastAPI', icon: 'fastapi', level: 'familiar' },
			{ name: 'Payload CMS', icon: 'payload', level: 'familiar' },
			{ name: 'Spring Boot', icon: 'springboot', level: 'exploring' }
		]
	},
	{
		group: 'Databases',
		items: [
			{ name: 'PostgreSQL', icon: 'postgresql', level: 'proficient' },
			{ name: 'MySQL', icon: 'mysql', level: 'proficient' },
			{ name: 'MongoDB', icon: 'mongodb', level: 'familiar' },
			{ name: 'Oracle', icon: 'oracle', level: 'familiar' },
			{ name: 'MariaDB', icon: 'mariadb', level: 'exploring' },
			{ name: 'Supabase', icon: 'supabase', level: 'exploring' },
			{ name: 'Firebase', icon: 'firebase', level: 'exploring' }
		]
	},
	{
		group: 'Tooling',
		items: [
			{ name: 'Prisma', icon: 'prisma', level: 'proficient' },
			{ name: 'Drizzle', icon: 'drizzle', level: 'proficient' },
			{ name: 'Git', icon: 'git', level: 'proficient' },
			{ name: 'GitHub', icon: 'github', level: 'proficient' },
			{ name: 'Docker', icon: 'docker', level: 'familiar' },
			{ name: 'Cloudflare', icon: 'cloudflare', level: 'familiar' },
			{ name: 'Figma', icon: 'figma', level: 'familiar' }
		]
	}
];

export const allSkills: Skill[] = stack.flatMap((g) => g.items);
