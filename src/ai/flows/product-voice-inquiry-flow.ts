'use server';

/**
 * @fileOverview AI flow for generating a voice inquiry response for a product.
 *
 * - productVoiceInquiry - A function that generates a voice message from a personal stylist.
 * - ProductVoiceInquiryInput - The input type containing product name and details.
 * - ProductVoiceInquiryOutput - The return type containing the audio data URI.
 */

import { z } from 'zod';
import { assertAIConfigured, getOpenAIClient } from '@/ai/genkit';

const ProductVoiceInquiryInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  productMaterials: z.string().describe('The materials used in the product.'),
  locale: z.enum(['en', 'ar']).optional().default('en'),
});

export type ProductVoiceInquiryInput = z.input<typeof ProductVoiceInquiryInputSchema>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- schema kept for documentation; use server files cannot export non-async values
const ProductVoiceInquiryOutputSchema = z.object({
  audioUri: z.string().describe('The audio data URI of the generated voice response.'),
});

export type ProductVoiceInquiryOutput = z.infer<typeof ProductVoiceInquiryOutputSchema>;

export async function productVoiceInquiry(input: ProductVoiceInquiryInput): Promise<ProductVoiceInquiryOutput> {
  const parsed = ProductVoiceInquiryInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Invalid input');
  }

  assertAIConfigured();

  const ttsModel = process.env.OPENAI_TTS_MODEL;
  if (!ttsModel) {
    throw new Error('AI voice is not configured: missing OPENAI_TTS_MODEL for this provider.');
  }

  const client = getOpenAIClient();
  const voice = process.env.OPENAI_TTS_VOICE || 'alloy';
  const { productName, productMaterials, locale } = parsed.data;
  const promptText =
    locale === 'ar'
      ? `شكرًا لاهتمامكِ بقطعة ${productName}. صُنعت هذه القطعة من ${productMaterials}. يسعدني أن أتحدث عن نسبها، وكيفية ارتدائها، وما الذي ينسجم معها من مجموعة Maison Papillon. أي تفصيل تودين استكشافه أولًا؟`
      : `Thank you for your interest in ${productName}. This piece is crafted from ${productMaterials}. I can speak to its proportions, how it sits, and what it pairs with from the Maison Papillon collection. Which detail would you like to examine first?`;

  const response = await client.audio.speech.create({
    model: ttsModel,
    voice: voice as Parameters<typeof client.audio.speech.create>[0]["voice"],
    input: promptText,
    response_format: 'mp3',
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    audioUri: `data:audio/mpeg;base64,${buffer.toString('base64')}`,
  };
}
