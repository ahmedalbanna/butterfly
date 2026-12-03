'use server';

/**
 * @fileOverview AI flow for suggesting accessories based on user input.
 *
 * - generateAccessorySuggestions - A function that takes either an image of an outfit or a style description
 *   and suggests relevant accessories from the shop to complement the user's look.
 * - GenerateAccessorySuggestionsInput - The input type for the generateAccessorySuggestions function, allowing
 *   either a data URI image or a text description of the user's style.
 * - GenerateAccessorySuggestionsOutput - The return type for the generateAccessorySuggestions function,
 *   providing a list of suggested accessories.
 */

import { z } from 'zod';
import { assertAIConfigured, getAIModel, getOpenAIClient } from '@/ai/genkit';
import { PRODUCTS, getLocalizedProduct } from '@/lib/products';

const GenerateAccessorySuggestionsInputSchema = z
  .object({
    imageUri: z
      .string()
      .optional()
      .describe(
        "A photo of an outfit, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
    styleDescription: z.string().optional().describe("A text description of the user's style."),
    locale: z.enum(['en', 'ar']).optional().default('en'),
  })
  .refine((data) => !!data.imageUri !== !!data.styleDescription, {
    message: 'Either imageUri or styleDescription must be provided, but not both.',
  });

export type GenerateAccessorySuggestionsInput = z.input<typeof GenerateAccessorySuggestionsInputSchema>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- schema kept for documentation; use server files cannot export non-async values
const GenerateAccessorySuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of suggested accessories.'),
});

export type GenerateAccessorySuggestionsOutput = z.infer<typeof GenerateAccessorySuggestionsOutputSchema>;

const CATALOG_NAMES = PRODUCTS.map((p) => {
  const en = getLocalizedProduct(p, 'en');
  return `${en.name} [${p.sku}] (${p.category}, $${p.price.toLocaleString('en-US')})`;
}).join('; ');

function parseSuggestions(text: string): string[] {
  try {
    const parsed = JSON.parse(text) as { suggestions?: unknown };
    if (Array.isArray(parsed.suggestions)) {
      return parsed.suggestions.filter((s): s is string => typeof s === 'string');
    }
  } catch {
    // fall through to line extraction
  }

  const matches = text.match(/"([^"]+)"/g) ?? [];
  return matches.map((m) => m.slice(1, -1));
}

export async function generateAccessorySuggestions(
  input: GenerateAccessorySuggestionsInput
): Promise<GenerateAccessorySuggestionsOutput> {
  const parsed = GenerateAccessorySuggestionsInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Invalid input');
  }

  assertAIConfigured();
  const client = getOpenAIClient();

  const userContent: Array<
    | { type: 'text'; text: string }
    | { type: 'image_url'; image_url: { url: string } }
  > = [];

  if (parsed.data.imageUri) {
    userContent.push({
      type: 'text',
      text: 'Suggest 3-5 pieces from the catalog that complement this outfit. Return JSON only.',
    });
    userContent.push({ type: 'image_url', image_url: { url: parsed.data.imageUri } });
  } else {
    userContent.push({
      type: 'text',
      text: `Style description: ${parsed.data.styleDescription}\n\nSuggest 3-5 pieces from the catalog that complement this look. Return JSON only.`,
    });
  }

  const completion = await client.chat.completions.create({
    model: getAIModel(),
    temperature: 0.4,
    messages: [
      {
        role: 'system',
        content: `You are the private stylist at Maison Papillon. Suggest 3-5 pieces ONLY from this catalog: ${CATALOG_NAMES}.

Respond with exact product names from the catalog that complement the look. Name concrete materials and proportions in your reasoning, never generic filler.
Return ONLY valid JSON in this shape: {"suggestions":["Product Name","Product Name"]}. No prose.`,
      },
      { role: 'user', content: userContent },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim() || '{"suggestions":[]}';
  const suggestions = parseSuggestions(text);

  const valid = new Set(PRODUCTS.map((p) => getLocalizedProduct(p, 'en').name));
  const filtered = suggestions.filter((s) => valid.has(s));
  if (filtered.length > 0) return { suggestions: filtered.slice(0, 5) };

  const fallback = PRODUCTS.filter((p) => p.stock > 0)
    .slice(0, 3)
    .map((p) => getLocalizedProduct(p, 'en').name);
  return { suggestions: fallback };
}
