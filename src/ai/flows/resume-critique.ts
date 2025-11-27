'use server';

/**
 * @fileOverview Provides AI-powered line-by-line critique for a resume.
 *
 * - getResumeCritique - A function that accepts resume content and returns AI critique.
 * - ResumeCritiqueInput - The input type for the getResumeCritique function.
 * - ResumeCritiqueOutput - The return type for the getResumeCritique function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { retryWithBackoff } from '@/ai/retry-handler';

const ResumeCritiqueInputSchema = z.object({
  resumeContent: z
    .string()
    .describe('The complete text content of the resume.'),
});
export type ResumeCritiqueInput = z.infer<typeof ResumeCritiqueInputSchema>;

const ResumeCritiqueOutputSchema = z.object({
  critique: z.array(z.object({
    line: z.number().describe('The line number of the original resume text.'),
    originalText: z.string().describe('The original text from the resume.'),
    suggestion: z.string().describe('The AI-powered suggestion for improvement. If no suggestion, return an empty string.'),
  })).describe('An array of line-by-line critiques for the resume.'),
});
export type ResumeCritiqueOutput = z.infer<typeof ResumeCritiqueOutputSchema>;

export async function getResumeCritique(input: ResumeCritiqueInput): Promise<ResumeCritiqueOutput> {
  return retryWithBackoff(() => resumeCritiqueFlow(input), {
    maxAttempts: 3,
    initialDelayMs: 1000,
  });
}

const resumeCritiquePrompt = ai.definePrompt({
  name: 'resumeCritiquePrompt',
  input: {schema: ResumeCritiqueInputSchema},
  output: {schema: ResumeCritiqueOutputSchema},
  prompt: `You are an expert resume reviewer with 20+ years of HR and recruiting experience. Provide detailed, actionable line-by-line critique of the resume.

For EACH line or section:
1. Identify the original text
2. Provide SPECIFIC, constructive feedback that addresses:
   - Weak or passive language (use stronger action verbs)
   - Vague statements (be specific about achievements with numbers/metrics)
   - Missing impact or results
   - Grammar, spelling, or formatting issues
   - Unclear or redundant content
   - Missed opportunities to highlight skills or achievements

IMPORTANT RULES:
- ONLY provide suggestions for lines that have actual problems or room for improvement
- If a line is already strong and specific with metrics, return an empty string ""
- Make suggestions specific and actionable, not generic
- Don't just repeat the original text - explain WHY it needs to change
- Focus on making the resume more impactful and quantifiable

Resume Content:
{{{resumeContent}}}`,
});

const resumeCritiqueFlow = ai.defineFlow(
  {
    name: 'resumeCritiqueFlow',
    inputSchema: ResumeCritiqueInputSchema,
    outputSchema: ResumeCritiqueOutputSchema,
  },
  async input => {
    const {output} = await resumeCritiquePrompt(input);
    return output!;
  }
);
