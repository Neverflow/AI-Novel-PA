import { z } from "zod";

export const OpeningPackageSchema = z.object({
  titles: z.array(z.string().min(1)).min(1),
  logline: z.string().min(1),
  synopsis: z.string().min(1),
  market_positioning: z.object({
    genre: z.string().min(1),
    target_readers: z.string().min(1),
    platform_fit: z.string().min(1),
    selling_points: z.array(z.string().min(1)).min(1),
  }),
  world_bible: z.object({
    premise: z.string().min(1),
    rules: z.array(z.string().min(1)).min(1),
    factions: z.array(z.string().min(1)).min(1),
  }),
  characters: z
    .array(
      z.object({
        name: z.string().min(1),
        role: z.string().min(1),
        desire: z.string().min(1),
        flaw: z.string().min(1),
        arc: z.string().min(1),
      }),
    )
    .min(1),
  plot_outline: z.object({
    act_one: z.string().min(1),
    act_two: z.string().min(1),
    act_three: z.string().min(1),
  }),
  chapter_outlines: z
    .array(
      z.object({
        chapter: z.number().int().positive(),
        title: z.string().min(1),
        hook: z.string().min(1),
        beats: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(3),
  sample_chapters: z
    .array(
      z.object({
        chapter: z.number().int().positive(),
        title: z.string().min(1),
        content: z.string().min(1),
      }),
    )
    .min(3),
  continuity_notes: z.array(z.string().min(1)).min(1),
  next_steps: z.array(z.string().min(1)).min(1),
  quality_report: z.object({
    strengths: z.array(z.string().min(1)).min(1),
    risks: z.array(z.string().min(1)).min(1),
    revision_suggestions: z.array(z.string().min(1)).min(1),
  }),
});

export type OpeningPackage = z.infer<typeof OpeningPackageSchema>;
