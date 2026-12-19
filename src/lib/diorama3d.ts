import type * as THREE from 'three';
import { createNvimScreen } from './nvimScreen.js';

// A floating voxel diorama: me on a sofa at a mechanical keyboard, a tree and a backpack
// on a small island. Everything is built from unit cubes (one InstancedMesh) and tinted
// from the active theme's CSS variables, so it re-colors when the visitor switches theme.
// Drag to rotate; it sways gently when idle and the keys type on their own.

export interface DioramaHandle {
	/** Re-read state and make sure a frame gets drawn. */
	refresh: () => void;
	destroy: () => void;
}

type Role =
	| 'ground'
	| 'ground2'
	| 'rock'
	| 'rock2'
	| 'sofa'
	| 'sofaDark'
	| 'skin'
	| 'skin2'
	| 'handL'
	| 'handR'
	| 'bezel'
	| 'hair'
	| 'shirt'
	| 'tee'
	| 'print'
	| 'pants'
	| 'shoe'
	| 'dark'
	| 'wood'
	| 'wood2'
	| 'laptop'
	| 'case'
	| 'keybase'
	| 'keymod'
	| 'keyaccent'
	| 'phone'
	| 'mug'
	| 'trunk'
	| 'leaf'
	| 'leaf2'
	| 'bag'
	| 'bagDark';

interface Voxel {
	x: number;
	y: number;
	z: number;
	role: Role;
}

const VS = 0.1; // world size of one voxel
const KEY_ROLES = new Set<Role>(['keybase', 'keymod', 'keyaccent']);

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const easeOutBack = (t: number) => {
	const c1 = 1.70158;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function buildVoxels(): Voxel[] {
	const rnd = mulberry32(2024);
	const map = new Map<number, Voxel>();
	const id = (x: number, y: number, z: number) => ((y + 16) * 64 + z + 8) * 64 + x + 8;
	const has = (x: number, y: number, z: number) => map.has(id(x, y, z));
	const set = (x: number, y: number, z: number, role: Role) => {
		map.set(id(x, y, z), { x, y, z, role });
	};
	// Ranges are [from, to): from inclusive, to exclusive.
	const fill = (
		x0: number,
		x1: number,
		y0: number,
		y1: number,
		z0: number,
		z1: number,
		role: Role
	) => {
		for (let y = y0; y < y1; y++)
			for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) set(x, y, z, role);
	};

	// ----- island -----
	const W = 32;
	const D = 36;
	for (let k = 0; k < 6; k++) {
		const inset = k * 2;
		for (let z = inset; z < D - inset; z++) {
			for (let x = inset; x < W - inset; x++) {
				if (k >= 4 && rnd() < 0.35) continue; // ragged underside
				const r = rnd();
				const role: Role = k === 0 ? (r < 0.22 ? 'ground2' : 'ground') : r < 0.3 ? 'rock2' : 'rock';
				set(x, -k, z, role);
			}
		}
	}

	// ----- sofa -----
	fill(8, 24, 1, 4, 5, 15, 'sofa');
	fill(8, 24, 4, 8, 5, 7, 'sofa');
	fill(8, 12, 4, 6, 7, 15, 'sofaDark');
	fill(20, 24, 4, 6, 7, 15, 'sofaDark');

	// ----- me -----
	// legs
	fill(12, 20, 4, 6, 7, 12, 'pants');
	fill(12, 15, 4, 6, 12, 16, 'pants');
	fill(17, 20, 4, 6, 12, 16, 'pants');
	fill(12, 15, 1, 4, 15, 17, 'pants');
	fill(17, 20, 1, 4, 15, 17, 'pants');
	fill(12, 15, 1, 2, 15, 20, 'shoe');
	fill(17, 20, 1, 2, 15, 20, 'shoe');
	// torso: open dark shirt over a tee with a print
	fill(12, 20, 6, 12, 7, 10, 'shirt');
	fill(12, 14, 6, 12, 10, 11, 'shirt');
	fill(18, 20, 6, 12, 10, 11, 'shirt');
	fill(14, 18, 6, 11, 10, 11, 'tee');
	fill(15, 17, 7, 9, 10, 11, 'print');
	fill(15, 17, 11, 12, 10, 11, 'skin');
	// arms reaching over the keyboard; the hands are animated while typing
	fill(10, 12, 8, 12, 7, 10, 'shirt');
	fill(20, 22, 8, 12, 7, 10, 'shirt');
	fill(10, 12, 8, 10, 10, 20, 'shirt');
	fill(20, 22, 8, 10, 10, 20, 'shirt');
	fill(10, 12, 9, 11, 20, 23, 'handL');
	fill(20, 22, 9, 11, 20, 23, 'handR');
	// neck
	fill(14, 18, 11, 12, 7, 10, 'skin');

	// head (9 tall, 8 wide, 8 deep) with rounded edges and a tapered jaw
	for (let y = 12; y < 21; y++) {
		for (let z = 6; z < 14; z++) {
			for (let x = 12; x < 20; x++) {
				const ex = Math.min(x - 12, 19 - x);
				const ey = Math.min(y - 12, 20 - y);
				const ez = Math.min(z - 6, 13 - z);
				if ((ex === 0 && ey === 0) || (ex === 0 && ez === 0) || (ey === 0 && ez === 0)) continue;
				if (y <= 13 && ex === 0) continue;
				if (y === 12 && ex <= 1) continue;
				let role: Role = 'skin';
				if (y >= 19) role = 'hair';
				else if (z <= 7 && y >= 14) role = 'hair';
				else if (ex === 0 && y >= 16) role = 'hair';
				else if (z === 13 && y === 18 && x !== 15 && x !== 16) role = 'hair';
				set(x, y, z, role);
			}
		}
	}
	// tousled hair on top, swept forward
	for (let z = 6; z < 14; z++) {
		for (let x = 12; x < 20; x++) {
			const ex = Math.min(x - 12, 19 - x);
			const ez = Math.min(z - 6, 13 - z);
			if (ex === 0 && ez === 0) continue;
			set(x, 21, z, 'hair');
			if (ex > 0 && z >= 8 && rnd() < 0.5) set(x, 22, z, 'hair');
		}
	}
	for (const x of [13, 15, 17, 18]) set(x, 21, 14, 'hair');
	set(14, 22, 14, 'hair');
	set(16, 22, 14, 'hair');
	// ears
	for (const x of [11, 20]) fill(x, x + 1, 14, 17, 8, 11, 'skin');
	// face
	set(14, 16, 13, 'dark');
	set(17, 16, 13, 'dark');
	for (const x of [13, 14, 17, 18]) set(x, 17, 13, 'hair');
	set(15, 14, 14, 'skin2');
	set(16, 14, 14, 'skin2');
	set(15, 15, 13, 'skin2');
	set(16, 15, 13, 'skin2');
	for (const x of [14, 15, 16, 17]) set(x, 13, 13, 'hair');
	set(15, 12, 13, 'skin2');
	set(16, 12, 13, 'skin2');
	fill(15, 17, 11, 12, 11, 13, 'hair');

	// ----- table, laptop, mechanical keyboard, phone, mug -----
	fill(6, 27, 5, 6, 18, 27, 'wood');
	fill(6, 27, 5, 6, 27, 32, 'wood');
	fill(6, 8, 1, 5, 30, 32, 'wood2');
	fill(25, 27, 1, 5, 30, 32, 'wood2');
	for (const [x, z] of [
		[6, 18],
		[25, 18],
		[6, 25],
		[25, 25]
	])
		fill(x, x + 2, 1, 5, z, z + 2, 'wood2');
	fill(8, 24, 6, 7, 19, 26, 'laptop');
	fill(9, 23, 7, 8, 20, 26, 'case');
	for (let z = 21; z < 26; z++) {
		for (let x = 10; x < 22; x++) {
			if (z === 25 && x >= 13 && x <= 18) {
				set(x, 8, z, 'keybase');
				continue;
			}
			let role: Role = 'keybase';
			if (x === 10 || x === 21 || z === 25) role = 'keymod';
			else if (rnd() < 0.14) role = 'keyaccent';
			set(x, 8, z, role);
		}
	}
	fill(6, 8, 6, 7, 21, 25, 'phone');
	// monitor on the desk right in front of the keyboard, screen faces the typist (-z)
	fill(12, 20, 6, 7, 28, 32, 'case');
	fill(15, 17, 7, 11, 29, 31, 'case');
	fill(5, 27, 11, 23, 30, 32, 'bezel');
	fill(25, 27, 6, 8, 19, 21, 'mug');
	fill(25, 27, 8, 9, 19, 21, 'dark');

	// ----- tree -----
	fill(0, 3, 1, 17, 32, 35, 'trunk');
	fill(0, 5, 1, 2, 31, 36, 'trunk');
	fill(3, 6, 12, 14, 33, 34, 'trunk');
	const cx = 1.5;
	const cy = 21;
	const cz = 34.5;
	for (let y = 14; y < 29; y++) {
		for (let z = 29; z < 41; z++) {
			for (let x = -4; x < 8; x++) {
				const d = Math.hypot(x - cx, (y - cy) * 1.1, z - cz);
				if (d < 5.2 && rnd() > 0.2) set(x, y, z, rnd() < 0.4 ? 'leaf2' : 'leaf');
			}
		}
	}

	// ----- backpack and a small plant -----
	fill(1, 6, 1, 9, 7, 12, 'bag');
	fill(1, 6, 1, 4, 12, 13, 'bagDark');
	fill(28, 31, 1, 3, 2, 5, 'wood2');
	fill(29, 30, 3, 6, 3, 4, 'leaf');
	set(28, 5, 3, 'leaf2');
	set(30, 6, 3, 'leaf2');
	set(29, 6, 4, 'leaf');

	// pebbles on the ground
	for (let z = 1; z < D - 1; z++) {
		for (let x = 1; x < W - 1; x++) {
			if (!has(x, 1, z) && rnd() < 0.035) set(x, 1, z, 'ground2');
		}
	}

	// Drop voxels that are fully enclosed; they are never visible.
	const all = [...map.values()];
	return all.filter(
		(v) =>
			!(
				has(v.x + 1, v.y, v.z) &&
				has(v.x - 1, v.y, v.z) &&
				has(v.x, v.y + 1, v.z) &&
				has(v.x, v.y - 1, v.z) &&
				has(v.x, v.y, v.z + 1) &&
				has(v.x, v.y, v.z - 1)
			)
	);
}

export async function mountDiorama(
	host: HTMLElement,
	isActive: () => boolean
): Promise<DioramaHandle> {
	const T = await import('three');
	const noop: DioramaHandle = { refresh: () => undefined, destroy: () => undefined };

	let renderer: THREE.WebGLRenderer;
	try {
		renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
	} catch {
		return noop; // WebGL unavailable: the panel simply stays empty.
	}
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = T.PCFShadowMap;
	renderer.domElement.style.cssText =
		'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
	host.appendChild(renderer.domElement);
	const prevTouch = host.style.touchAction;
	const prevCursor = host.style.cursor;
	host.style.touchAction = 'pan-y';
	host.style.cursor = 'grab';

	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const scene = new T.Scene();
	const camera = new T.PerspectiveCamera(24, 1, 0.1, 80);

	// ---------- voxels ----------
	const voxels = buildVoxels();
	const count = voxels.length;
	const material = new T.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
	const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), material, count);
	mesh.castShadow = true;
	mesh.receiveShadow = true;

	// Model bounds in voxel units, used to center and fit it.
	let minX = Infinity,
		maxX = -Infinity,
		minY = Infinity,
		maxY = -Infinity,
		minZ = Infinity,
		maxZ = -Infinity;
	for (const v of voxels) {
		minX = Math.min(minX, v.x);
		maxX = Math.max(maxX, v.x + 1);
		minY = Math.min(minY, v.y);
		maxY = Math.max(maxY, v.y + 1);
		minZ = Math.min(minZ, v.z);
		maxZ = Math.max(maxZ, v.z + 1);
	}
	const center = new T.Vector3(
		((minX + maxX) / 2) * VS,
		((minY + maxY) / 2) * VS,
		((minZ + maxZ) / 2) * VS
	);
	const radius = 0.5 * Math.hypot((maxX - minX) * VS, (maxY - minY) * VS, (maxZ - minZ) * VS);

	const content = new T.Group();
	content.position.copy(center).multiplyScalar(-1);
	content.add(mesh);
	const pivot = new T.Group();
	pivot.add(content);
	scene.add(pivot);

	// Monitor screen: a canvas texture showing a Neovim window that "types" code.
	const screen = createNvimScreen();
	const screenTex = new T.CanvasTexture(screen.canvas);
	screenTex.colorSpace = T.SRGBColorSpace;
	screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
	const screenMesh = new T.Mesh(
		new T.PlaneGeometry(20 * VS, 10 * VS),
		new T.MeshBasicMaterial({ map: screenTex, toneMapped: false })
	);
	screenMesh.position.set(16 * VS, 17 * VS, 29.97 * VS);
	screenMesh.rotation.y = Math.PI;
	screenMesh.visible = false;
	content.add(screenMesh);

	// Per-voxel random values for color jitter and intro timing.
	const rnd = mulberry32(99);
	const jitter = new Float32Array(count);
	const delay = new Float32Array(count);
	const keyIdx: number[] = [];
	const keysLeft: number[] = [];
	const keysRight: number[] = [];
	const handIdx: number[] = [];
	voxels.forEach((v, i) => {
		const isKey = KEY_ROLES.has(v.role);
		jitter[i] = isKey ? 0 : rnd() * 2 - 1;
		delay[i] = clamp((v.y - minY) / (maxY - minY), 0, 1) * 0.55 + rnd() * 0.15;
		if (isKey) {
			keyIdx.push(i);
			(v.x < 16 ? keysLeft : keysRight).push(i);
		}
		if (v.role === 'handL' || v.role === 'handR') handIdx.push(i);
	});
	const press = new Float32Array(count);
	const pressHand = [0, 0]; // left, right: how far each hand is lifted while typing

	const dummyPos = new T.Vector3();
	const dummyScale = new T.Vector3();
	const quat = new T.Quaternion();
	const matrix = new T.Matrix4();
	function place(i: number, u: number) {
		const v = voxels[i];
		const isKey = KEY_ROLES.has(v.role);
		const s = Math.max(0.0001, easeOutBack(clamp(u, 0, 1)));
		const sx = (isKey ? 0.84 : 1) * s;
		const sy = (isKey ? 0.7 : 1) * s * (1 - press[i] * 0.5);
		dummyScale.set(sx * VS, sy * VS, sx * VS);
		const drop = (1 - clamp(u, 0, 1)) ** 2 * 0.5;
		const lift = v.role === 'handL' ? pressHand[0] : v.role === 'handR' ? pressHand[1] : 0;
		dummyPos.set(
			(v.x + 0.5) * VS,
			(v.y + 0.5) * VS + drop + lift * 0.55 * VS - (isKey ? 0.15 * VS + press[i] * 0.2 * VS : 0),
			(v.z + 0.5) * VS
		);
		matrix.compose(dummyPos, quat, dummyScale);
		mesh.setMatrixAt(i, matrix);
	}
	const INTRO = 2.2;
	function placeAll(prog: number) {
		const t = prog * INTRO;
		for (let i = 0; i < count; i++) place(i, (t - delay[i]) / 0.8);
		mesh.instanceMatrix.needsUpdate = true;
	}

	// Little floating cubes around the island, in the accent color.
	const SPECKS = 16;
	const speckMat = new T.MeshBasicMaterial();
	const specks = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), speckMat, SPECKS);
	const speckData = Array.from({ length: SPECKS }, () => ({
		a: rnd() * Math.PI * 2,
		r: 2.0 + rnd() * 0.9,
		y: -0.6 + rnd() * 2.4,
		s: 0.035 + rnd() * 0.05,
		w: 0.15 + rnd() * 0.25,
		p: rnd() * 6.28
	}));
	pivot.add(specks);
	function placeSpecks(t: number, prog: number) {
		speckData.forEach((d, i) => {
			const a = d.a + t * d.w * (reduced ? 0 : 1);
			dummyPos.set(
				Math.cos(a) * d.r,
				d.y + (reduced ? 0 : Math.sin(t * 0.9 + d.p) * 0.1),
				Math.sin(a) * d.r
			);
			const sc = d.s * clamp(prog * 1.4 - 0.4, 0, 1);
			dummyScale.set(sc, sc, sc);
			matrix.compose(dummyPos, quat, dummyScale);
			specks.setMatrixAt(i, matrix);
		});
		specks.instanceMatrix.needsUpdate = true;
	}

	// ---------- lights and shadow catcher ----------
	scene.add(new T.AmbientLight(0xffffff, 1.0));
	const sun = new T.DirectionalLight(0xffffff, 2.6);
	sun.position.set(4, 7, 5);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	const sc = sun.shadow.camera;
	sc.left = -3.8;
	sc.right = 3.8;
	sc.top = 3.8;
	sc.bottom = -3.8;
	sc.near = 1;
	sc.far = 18;
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.02;
	scene.add(sun);
	const rim = new T.DirectionalLight(0xffffff, 1.6);
	rim.position.set(-5, 2, -4);
	scene.add(rim);

	const shadowMat = new T.ShadowMaterial({ opacity: 0.28 });
	const catcher = new T.Mesh(new T.PlaneGeometry(10, 10), shadowMat);
	catcher.rotation.x = -Math.PI / 2;
	catcher.position.y = minY * VS - center.y - 0.7;
	catcher.receiveShadow = true;
	scene.add(catcher);

	// ---------- theme ----------
	const palette = {} as Record<Role, THREE.Color>;
	const roles = Object.keys({
		ground: 0,
		ground2: 0,
		rock: 0,
		rock2: 0,
		sofa: 0,
		sofaDark: 0,
		skin: 0,
		skin2: 0,
		handL: 0,
		handR: 0,
		bezel: 0,
		hair: 0,
		shirt: 0,
		tee: 0,
		print: 0,
		pants: 0,
		shoe: 0,
		dark: 0,
		wood: 0,
		wood2: 0,
		laptop: 0,
		case: 0,
		keybase: 0,
		keymod: 0,
		keyaccent: 0,
		phone: 0,
		mug: 0,
		trunk: 0,
		leaf: 0,
		leaf2: 0,
		bag: 0,
		bagDark: 0
	} satisfies Record<Role, 0>) as Role[];
	for (const r of roles) palette[r] = new T.Color();
	const tmp = new T.Color();

	function applyTheme() {
		const css = getComputedStyle(document.documentElement);
		const read = (name: string, fallback: string) =>
			new T.Color(css.getPropertyValue(name).trim() || fallback);
		const bg = read('--bg', '#111111');
		const fg = read('--fg', '#eeeeee');
		const accent = read('--accent', '#88aaff');
		const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
		const [dark, light] = lum(bg) < lum(fg) ? [bg, fg] : [fg, bg];
		const mix = (a: THREE.Color, b: THREE.Color, t: number) => tmp.copy(a).lerp(b, t).clone();

		const wood = mix(accent, dark, 0.5);
		const p = palette;
		p.skin.copy(mix(light, accent, 0.42));
		p.skin2.copy(mix(p.skin, dark, 0.18));
		p.handL.copy(p.skin);
		p.handR.copy(p.skin);
		p.bezel.copy(mix(dark, light, 0.1));
		p.hair.copy(mix(mix(dark, light, 0.1), accent, 0.1));
		p.shirt.copy(mix(mix(dark, light, 0.2), accent, 0.06));
		p.tee.copy(mix(dark, light, 0.34));
		p.print.copy(accent);
		p.pants.copy(mix(mix(dark, accent, 0.3), light, 0.1));
		p.shoe.copy(mix(dark, light, 0.1));
		p.dark.copy(dark);
		p.sofa.copy(mix(mix(light, accent, 0.2), dark, 0.28));
		p.sofaDark.copy(mix(p.sofa, dark, 0.2));
		p.wood.copy(wood);
		p.wood2.copy(mix(wood, dark, 0.28));
		p.laptop.copy(mix(dark, light, 0.14));
		p.case.copy(mix(dark, light, 0.26));
		p.keybase.copy(mix(light, accent, 0.06));
		p.keymod.copy(mix(dark, light, 0.46));
		p.keyaccent.copy(accent);
		p.phone.copy(mix(dark, light, 0.06));
		p.mug.copy(accent);
		p.trunk.copy(mix(mix(dark, light, 0.3), accent, 0.12));
		const green = new T.Color('#55a468');
		p.leaf.copy(mix(mix(green, accent, 0.22), dark, 0.12));
		p.leaf2.copy(mix(p.leaf, light, 0.12));
		p.bag.copy(mix(dark, light, 0.16));
		p.bagDark.copy(mix(dark, light, 0.08));
		p.ground.copy(mix(mix(light, dark, 0.52), accent, 0.1));
		p.ground2.copy(mix(p.ground, light, 0.2));
		p.rock.copy(mix(dark, light, 0.24));
		p.rock2.copy(mix(dark, light, 0.15));

		const str = mix(mix(new T.Color('#8fd19e'), accent, 0.15), light, 0.1);
		screen.setColors({
			bg: mix(dark, light, 0.04).getStyle(),
			panel: mix(dark, light, 0.13).getStyle(),
			fg: light.getStyle(),
			muted: mix(dark, light, 0.55).getStyle(),
			accent: accent.getStyle(),
			str: str.getStyle(),
			fn: mix(accent, light, 0.5).getStyle(),
			onAccent: dark.getStyle()
		});
		screenTex.needsUpdate = true;

		rim.color.copy(accent);
		speckMat.color.copy(accent);
		shadowMat.color.copy(dark);

		const c = new T.Color();
		for (let i = 0; i < count; i++) {
			c.copy(palette[voxels[i].role]);
			if (jitter[i] !== 0) c.offsetHSL(0, 0, jitter[i] * 0.03);
			mesh.setColorAt(i, c);
		}
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	}
	applyTheme();

	// ---------- layout ----------
	function layout() {
		const w = Math.max(1, host.clientWidth);
		const h = Math.max(1, host.clientHeight);
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		const fovV = T.MathUtils.degToRad(camera.fov);
		const fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
		const dist = (radius * 0.84) / Math.sin(Math.min(fovV, fovH) / 2);
		camera.position.set(0.55, 0.42, 1).normalize().multiplyScalar(dist);
		camera.lookAt(0, -0.05, 0);
		camera.updateProjectionMatrix();
	}

	// ---------- animation ----------
	let raf = 0;
	let last = performance.now();
	let elapsed = 0;
	let prog = reduced && isActive() ? 1 : 0;
	let lastProg = -1;
	let userYaw = 0;
	let vel = 0;
	let dragging = false;
	let interacted = false;
	let lastX = 0;
	let ny = 0;
	let nextPress = 0;
	let inView = true;
	let disposed = false;

	const running = () => !reduced && inView && !document.hidden && !disposed;

	function step(dt: number) {
		elapsed += dt;
		const target = isActive() ? 1 : 0;
		prog = reduced ? target : prog + clamp(target - prog, -dt / 0.6, dt / INTRO);
		if (prog !== lastProg) {
			placeAll(clamp(prog, 0, 1));
			lastProg = prog;
		}

		if (!dragging) {
			userYaw += vel;
			vel *= Math.pow(0.02, dt);
		}
		const sway = reduced ? 0 : Math.sin(elapsed * 0.5) * (interacted ? 0.08 : 0.26);
		pivot.rotation.y = userYaw + sway - 2.1 + (1 - clamp(prog, 0, 1)) * 0.9;
		pivot.rotation.x += (ny * 0.07 - pivot.rotation.x) * clamp(dt * 4, 0, 1);
		pivot.position.y = reduced ? 0 : Math.sin(elapsed * 1.1) * 0.035;
		placeSpecks(elapsed, clamp(prog, 0, 1));

		screenMesh.visible = prog >= 0.75;
		if (screenMesh.visible && screen.update(dt, !reduced)) screenTex.needsUpdate = true;

		if (!reduced && prog >= 1) {
			// Keys and hands only move while the code on the screen is being typed.
			if (screen.typing && elapsed > nextPress) {
				const side = Math.random() < 0.5 ? 0 : 1;
				const pool = side === 0 ? keysLeft : keysRight;
				press[pool[Math.floor(Math.random() * pool.length)]] = 1;
				pressHand[side] = 1;
				nextPress = elapsed + 0.06 + Math.random() * 0.13;
			}
			let dirty = false;
			for (const i of keyIdx) {
				if (press[i] > 0.01) {
					press[i] *= 1 - clamp(dt * 8, 0, 1);
					place(i, 1);
					dirty = true;
				} else if (press[i] !== 0) {
					press[i] = 0;
					place(i, 1);
					dirty = true;
				}
			}
			const handsMoving = pressHand[0] > 0 || pressHand[1] > 0;
			if (handsMoving) {
				for (let h = 0; h < 2; h++) {
					pressHand[h] = pressHand[h] > 0.02 ? pressHand[h] * (1 - clamp(dt * 7, 0, 1)) : 0;
				}
				for (const i of handIdx) place(i, 1);
				dirty = true;
			}
			if (dirty) mesh.instanceMatrix.needsUpdate = true;
		}
	}

	function frame(now: number) {
		raf = 0;
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		step(dt);
		renderer.render(scene, camera);
		if (running() || dragging || Math.abs(vel) > 0.0005) raf = requestAnimationFrame(frame);
	}
	function kick() {
		if (raf || disposed) return;
		last = performance.now();
		raf = requestAnimationFrame(frame);
	}

	// ---------- input ----------
	const onDown = (e: PointerEvent) => {
		dragging = true;
		interacted = true;
		vel = 0;
		lastX = e.clientX;
		host.setPointerCapture(e.pointerId);
		host.style.cursor = 'grabbing';
		kick();
	};
	const onMove = (e: PointerEvent) => {
		if (!dragging) return;
		const dx = e.clientX - lastX;
		lastX = e.clientX;
		userYaw += dx * 0.011;
		vel = dx * 0.011;
		kick();
	};
	const onUp = (e: PointerEvent) => {
		dragging = false;
		if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
		host.style.cursor = 'grab';
		kick();
	};
	host.addEventListener('pointerdown', onDown);
	host.addEventListener('pointermove', onMove);
	host.addEventListener('pointerup', onUp);
	host.addEventListener('pointercancel', onUp);

	const onWindowMove = (e: PointerEvent) => {
		ny = (e.clientY / window.innerHeight) * 2 - 1;
	};
	window.addEventListener('pointermove', onWindowMove, { passive: true });

	const resizeObs = new ResizeObserver(() => {
		layout();
		kick();
	});
	resizeObs.observe(host);
	const viewObs = new IntersectionObserver(([entry]) => {
		inView = entry.isIntersecting;
		if (inView) kick();
	});
	viewObs.observe(host);
	const themeObs = new MutationObserver(() => {
		applyTheme();
		kick();
	});
	themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	const onVisibility = () => {
		if (!document.hidden) kick();
	};
	document.addEventListener('visibilitychange', onVisibility);

	placeAll(clamp(prog, 0, 1));
	lastProg = prog;
	layout();
	kick();

	return {
		refresh: () => kick(),
		destroy: () => {
			disposed = true;
			if (raf) cancelAnimationFrame(raf);
			host.removeEventListener('pointerdown', onDown);
			host.removeEventListener('pointermove', onMove);
			host.removeEventListener('pointerup', onUp);
			host.removeEventListener('pointercancel', onUp);
			window.removeEventListener('pointermove', onWindowMove);
			document.removeEventListener('visibilitychange', onVisibility);
			resizeObs.disconnect();
			viewObs.disconnect();
			themeObs.disconnect();
			host.style.touchAction = prevTouch;
			host.style.cursor = prevCursor;
			mesh.geometry.dispose();
			material.dispose();
			mesh.dispose();
			screenMesh.geometry.dispose();
			(screenMesh.material as THREE.Material).dispose();
			screenTex.dispose();
			specks.geometry.dispose();
			speckMat.dispose();
			specks.dispose();
			catcher.geometry.dispose();
			shadowMat.dispose();
			sun.shadow.map?.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
