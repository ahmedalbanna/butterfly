'use server';

/**
 * @fileOverview AI flow for the Maison Papillon private stylist.
 *
 * - aiStylistChat - Handles the conversation logic with a private-salon archivist persona.
 */

import { ai, assertGenkitConfigured } from '@/ai/genkit';
import { z } from 'genkit';
import { PRODUCTS } from '@/lib/products';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const AIStylistChatInputSchema = z.object({
  message: z.string(),
  history: z.array(ChatMessageSchema).optional(),
});

export type AIStylistChatInput = z.infer<typeof AIStylistChatInputSchema>;

const CATALOG = PRODUCTS.map(p => `- ${p.name} [${p.sku}] (${p.category}) — $${p.price.toLocaleString()}: ${p.materials}. ${p.description} Stock: ${p.stock}`).join('\n');

export async function aiStylistChat(input: AIStylistChatInput): Promise<string> {
  assertGenkitConfigured();
  // Keep only last 10 turns to bound cost
  const trimmedHistory = (input.history ?? []).slice(-10);
  const history = trimmedHistory.map(msg => ({
    role: msg.role,
    content: [{ text: msg.content }]
  }));

  const { text } = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    system: `You are the private stylist at Maison Papillon, a Parisian house of fine jewelry, sculpted leather goods, and heirloom horology & eyewear.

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
${CATALOG}`,
    messages: history,
    prompt: input.message,
  });

  return text || "Forgive me — may I ask which occasion or material you have in mind, so I can guide you precisely?";
}
