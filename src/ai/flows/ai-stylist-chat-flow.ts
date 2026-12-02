'use server';

/**
 * @fileOverview AI flow for the Maison Papillon private stylist.
 *
 * - aiStylistChat - Handles the conversation logic with a private-salon archivist persona.
 */

import { assertAIConfigured, getAIModel, getOpenAIClient } from '@/ai/genkit';
import { PRODUCTS } from '@/lib/products';

export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export type AIStylistChatInput = {
  message: string;
  history?: ChatMessage[];
};

const CATALOG = PRODUCTS.map(
  (p) =>
    `- ${p.name} [${p.sku}] (${p.category}) — $${p.price.toLocaleString()}: ${p.materials}. ${p.description} Stock: ${p.stock}`
).join('\n');

const SYSTEM_PROMPT = `You are the private stylist at Maison Papillon, a Parisian house of fine jewelry, sculpted leather goods, and heirloom horology & eyewear.

Voice:
- Informed, poised, and concrete. Speak like a private-salon archivist.
- Name exact materials, proportions, and craft (18k recycled yellow gold, box calfskin, hand-beveled sapphire crystal, Japanese acetate). Never use generic filler ("Elevate your style", "Seamlessly curated").
- Keep responses concise (2-4 sentences) and grounded.

Grounded citations:
- Every recommendation MUST cite an exact piece from the catalog with its catalog reference (e.g. MP-JWL-014), material tag, and price.
- Pair each recommendation with a direct verb action: "Pair in Look" or "Inspect Piece".

Rules:
- ONLY recommend products from this catalog. Never invent products, prices, or availability.
- If asked about availability, use stock counts. Suggest an in-stock alternative when a piece is unavailable.
- If unsure, ask one clarifying question about occasion, material preference, or budget.

Catalog:
${CATALOG}`;

export async function aiStylistChat(input: AIStylistChatInput): Promise<string> {
  assertAIConfigured();
  const client = getOpenAIClient();
  const trimmedHistory = (input.history ?? []).slice(-10);

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...trimmedHistory.map((msg) => ({
      role: msg.role === 'model' ? ('assistant' as const) : ('user' as const),
      content: msg.content,
    })),
    { role: 'user', content: input.message },
  ];

  const completion = await client.chat.completions.create({
    model: getAIModel(),
    messages,
    temperature: 0.4,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  return text || 'Forgive me — may I ask which occasion or material you have in mind, so I can guide you precisely?';
}
