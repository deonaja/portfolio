/**
 * Home page content. Every claim here must trace to memori/PROFIL_KANDIDAT.md
 * (see the honesty table in 04_portfolio/BUILD_PLAN.md, section 3).
 */

export type Track = 'software' | 'vision' | 'security';

/** What the thumbnail is drawn from: a real image, or a figure set as dots. */
export type Visual = { readonly kind: 'image'; readonly src: string; readonly alt: string } | { readonly kind: 'figure'; readonly text: string; readonly alt: string };

export interface WorkItem {
  readonly slug: string;
  readonly title: string;
  readonly tracks: readonly Track[];
  readonly summary: string;
  readonly role: string;
  readonly visual: Visual;
  readonly href: string;
  readonly external?: { readonly label: string; readonly href: string };
}

export const TRACK_LABEL: Readonly<Record<Track, string>> = {
  software: 'Software',
  vision: 'Vision',
  security: 'Security',
};

export const WORK: readonly WorkItem[] = [
  {
    slug: 'difabel-jabar-connect',
    title: 'Difabel Jabar Connect',
    tracks: ['software', 'security'],
    summary: 'A live web app that connects people with services offered by disabled alumni in West Java.',
    role: 'Team project. My part: backend, OWASP hardening (PR #41, #39), deployment.',
    visual: { kind: 'image', src: '/work/djc.jpg', alt: 'Difabel Jabar Connect home page' },
    href: '/work/difabel-jabar-connect',
    external: { label: 'Live app', href: 'https://djc-frontend.vercel.app' },
  },
  {
    slug: 'breast-ultrasound',
    title: 'Breast ultrasound classification',
    tracks: ['vision'],
    summary: 'Five pretrained CNNs compared on 1,030 ultrasound images. ResNet50 reached 90.29% accuracy.',
    role: 'IEEE ICoICT 2026, 2nd of 6 authors.',
    visual: { kind: 'figure', text: '90.29%', alt: '90.29 percent accuracy' },
    href: '/research/breast-ultrasound',
    external: { label: 'Paper', href: 'https://doi.org/10.1109/ICoICT71118.2026.11664770' },
  },
  {
    slug: 'skin-lesion',
    title: 'Skin lesion research',
    tracks: ['vision'],
    summary: 'My thesis on image and metadata fusion, and an independent study where the fusion idea did not hold up.',
    role: 'Solo work. Experiments complete; the thesis manuscript is with my supervisor.',
    visual: { kind: 'figure', text: '80.61%', alt: '80.61% macro F1, LoRA-tuned PanDerm-L, five folds' },
    href: '/research/skin-lesion',
  },
  {
    slug: 'hydravision',
    title: 'HydraVision',
    tracks: ['software'],
    summary: 'A skin hydration classifier that works with a laptop camera or a USB dermatoscope.',
    role: 'Team project. My part: the whole frontend in Vue 3 and TypeScript.',
    visual: { kind: 'image', src: '/work/hydravision.jpg', alt: 'HydraVision classification screen' },
    href: '/work/hydravision',
    external: { label: 'Repo', href: 'https://github.com/deonaja/HydraVision' },
  },
  {
    slug: 'ctf',
    title: 'Country-to-Country CTF 2026',
    tracks: ['security'],
    summary: '2nd place at the international final in Bali, with multinational team PTR-CAT.',
    role: 'Qualified individually online, then competed as a team.',
    visual: { kind: 'figure', text: '2nd', alt: 'Second place' },
    href: '/security/ctf',
  },
];

export interface Recognition {
  readonly what: string;
  readonly where: string;
  readonly when: string;
}

export const RECOGNITION: readonly Recognition[] = [
  { what: '2nd place, international', where: 'Country-to-Country CTF · INCS-CoE, Universitas Indonesia', when: 'Aug 2026' },
  { what: 'Published, 2nd author', where: 'IEEE ICoICT 2026 · Scopus-indexed', when: 'Jul 2026' },
  { what: 'Top 15, national', where: 'Cyber Wave V2 2026', when: 'May 2026' },
  { what: 'Finalist', where: 'ADIKARA 2025 CTF', when: 'Jan 2026' },
];

export interface Role {
  readonly when: string;
  readonly title: string;
  readonly org: string;
  readonly note: string;
}

export const EXPERIENCE: readonly Role[] = [
  { when: 'Jul–Sep 2026', title: 'Software Engineer Intern', org: 'PT Ruang Halal Indonesia', note: 'Full-stack work on internal and client-facing web apps.' },
  { when: 'Sep 2025–now', title: 'Lab Assistant', org: 'Informatics Lab, Telkom University', note: 'Four classes: algorithms, data structures, OOP, networks.' },
  { when: 'Sep–Nov 2025', title: 'Front-End Developer Intern & Research Contributor', org: 'HUMIC Engineering Research Center', note: 'Built dashboards for Lumira AI, a breast cancer screening app, and contributed to the IEEE paper.' },
  { when: 'Feb 2025–Feb 2026', title: 'Lecturer Assistant', org: 'Telkom University', note: 'Discrete mathematics, logic, probability.' },
];
