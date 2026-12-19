import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const track = z.enum(['software', 'vision', 'security']);

const visual = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('image'), src: z.string(), alt: z.string() }),
  z.object({ kind: z.literal('figure'), text: z.string(), alt: z.string() }),
]);

/** Case studies. Every claim must trace to memori/PROFIL_KANDIDAT.md. */
const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    section: z.enum(['work', 'research', 'security']),
    order: z.number().int(),
    tracks: z.array(track).min(1),
    summary: z.string(),
    role: z.string(),
    team: z.string(),
    period: z.string(),
    stack: z.array(z.string()),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    visual,
    boundary: z.string(),
    diagram: z.enum(['djc', 'ultrasound', 'skin', 'hydravision', 'ctf']),
  }),
});

export const collections = { work };
