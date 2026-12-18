import { defineCollection, z } from 'astro:content';

// Notes (MDX) - Class 11 & Class 12, unit-wise
const notes = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    class: z.number().min(11).max(12),
    unit: z.string(),
    topic: z.string(),
    order: z.number().optional(),
    description: z.string().optional(),
    notInSyllabus: z.boolean().optional(),
    draft: z.boolean().optional().default(false),
  }),
});

// PYQ bank - strictly typed JSON
const pyqs = defineCollection({
  type: 'data',
  schema: z.array(
    z.object({
      id: z.string(),
      class: z.number().min(11).max(12),
      year: z.number().int().min(1900).max(2100),
      paperType: z.string(),
      unit: z.string(),
      topic: z.string(),
      marks: z.number().int().positive(),
      questionType: z.enum([
        'output',
        'error',
        'write-code',
        'sql',
        'short',
        'long',
      ]),
      difficulty: z.enum(['easy', 'medium', 'hard']),
      question: z.string(),
      code: z.string().optional(),
      options: z.array(z.string()).optional().default([]),
      answer: z.string(),
      explanation: z.string(),
      commonMistake: z.string().optional(),
    }),
  ),
});

// Full board papers - year-wise
const papers = defineCollection({
  type: 'data',
  schema: z.object({
    year: z.number().int(),
    class: z.number().min(11).max(12),
    paperType: z.string(),
    totalMarks: z.number().int().positive(),
    durationMinutes: z.number().int().positive(),
    sections: z.array(
      z.object({
        name: z.string(),
        questions: z.array(z.string()), // references to pyq ids
      }),
    ),
  }),
});

export const collections = {
  'class11': notes,
  'class12': notes,
  pyqs,
  papers,
};
