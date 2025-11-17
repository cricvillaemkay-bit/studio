'use server';

import { z } from 'zod';
import {
  classifyTextAndProvideConfidence,
  type ClassifyTextAndProvideConfidenceOutput,
} from '@/ai/flows/classify-text-and-provide-confidence';
import {
  evaluateSourceReputation,
  type EvaluateSourceReputationOutput,
} from '@/ai/flows/evaluate-source-reputation';
import {
  integrateWithFactCheckingApi,
  type IntegrateWithFactCheckingApiOutput,
} from '@/ai/flows/integrate-with-fact-checking-apis';

const analysisSchema = z.object({
  text: z.string().refine((text) => text.trim().split(/\s+/).length >= 4, {
    message: 'Please enter at least 4 words to analyze.',
  }),
  sourceUrl: z.string().url('Please enter a valid URL.').optional().or(z.literal('')),
});

export interface AnalysisResult {
  classification: ClassifyTextAndProvideConfidenceOutput;
  sourceReputation: EvaluateSourceReputationOutput | null;
  factChecking: IntegrateWithFactCheckingApiOutput | null;
}

export async function analyzeContent(
  prevState: any,
  formData: FormData
): Promise<{ result: AnalysisResult | null; error: string | null }> {
  const validatedFields = analysisSchema.safeParse({
    text: formData.get('text'),
    sourceUrl: formData.get('sourceUrl'),
  });

  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      result: null,
      error: fieldErrors.text?.[0] || fieldErrors.sourceUrl?.[0] || 'Invalid input.',
    };
  }

  const { text, sourceUrl } = validatedFields.data;

  try {
    const promises = [
      classifyTextAndProvideConfidence({ text, source: sourceUrl }),
      sourceUrl ? evaluateSourceReputation({ sourceUrl }) : Promise.resolve(null),
      integrateWithFactCheckingApi({ text }),
    ];

    const [classification, sourceReputation, factChecking] = await Promise.all(promises);

    if (!classification) {
      throw new Error('Failed to get analysis results.');
    }

    return {
      result: {
        classification: classification as ClassifyTextAndProvideConfidenceOutput,
        sourceReputation: sourceReputation as EvaluateSourceReputationOutput | null,
        factChecking: factChecking as IntegrateWithFactCheckingApiOutput | null,
      },
      error: null,
    };
  } catch (error) {
    console.error('Error during analysis:', error);
    return { result: null, error: 'An unexpected error occurred during analysis. Please try again.' };
  }
}
