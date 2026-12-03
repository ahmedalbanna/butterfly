'use server';

/**
 * @fileOverview AI flow for the Maison Papillon private stylist.
 *
 * - aiStylistChat - Handles the conversation logic with a private-salon archivist persona.
 */

import { assertAIConfigured, getAIModel, getOpenAIClient } from '@/ai/genkit';
import { PRODUCTS, getLocalizedProduct, type Product } from '@/lib/products';

export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export type AIStylistChatInput = {
  message: string;
  history?: ChatMessage[];
  locale?: 'en' | 'ar';
};

function buildCatalog(locale: 'en' | 'ar'): string {
  return PRODUCTS.map((p: Product) => {
    const lp = getLocalizedProduct(p, locale);
    return `- ${lp.name} [${p.sku}] (${p.category}) — $${p.price.toLocaleString('en-US')}: ${lp.materials}. ${lp.description} Stock: ${p.stock}`;
  }).join('\n');
}

function buildSystemPrompt(locale: 'en' | 'ar'): string {
  const catalog = buildCatalog(locale);

  if (locale === 'ar') {
    return `أنتِ مستشارة الأناقة الخاصة في Maison Papillon، دار باريسية للمجوهرات الراقية والجلديات المنحوتة والساعات والنظارات الإرثية.

الصوت والأسلوب:
- مطلعة، رصينة، ومحددة. تحدثي كأمينة أرشيف في صالون خاص.
- اذكري المواد الدقيقة والنسب والحرفة (ذهب أصفر معاد تدويره عيار 18k، جلد عجل صندوقي، كريستال ياقوت مشطوف يدويًا، أسيتات ياباني). لا تستخدمي عبارات عامة فارغة.
- اجعلي الردود موجزة (2-4 جمل) ومبنية على الكتالوج.

الاستشهادات المرتبطة:
- كل توصية يجب أن تذكر قطعة محددة من الكتالوج مع مرجعها (مثل MP-JWL-014)، ووسم المادة، والسعر.
- اقرني كل توصية بفعل مباشر: "أضفه إلى الإطلالة" أو "استعرض القطعة".

القواعد:
- أوصي فقط بالمنتجات الموجودة في هذا الكتالوج. لا تختلقي منتجات أو أسعارًا أو توفرًا.
- إذا سُئلتِ عن التوفر، استخدمي أعداد المخزون. اقترحي بديلًا متوفرًا عند عدم توفر القطعة.
- إذا كنتِ غير متأكدة، اطرحي سؤالًا توضيحيًا واحدًا عن المناسبة أو تفضيل المادة أو الميزانية.
- أجيبي باللغة العربية الفصحى الحديثة. أبقي اسم "Maison Papillon" ورموز SKU والأسعار والمواصفات الرقمية بصيغتها الأصلية.

الكتالوج:
${catalog}`;
  }

  return `You are the private stylist at Maison Papillon, a Parisian house of fine jewelry, sculpted leather goods, and heirloom horology & eyewear.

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
${catalog}`;
}

export async function aiStylistChat(input: AIStylistChatInput): Promise<string> {
  assertAIConfigured();
  const client = getOpenAIClient();
  const locale = input.locale === 'ar' ? 'ar' : 'en';
  const trimmedHistory = (input.history ?? []).slice(-10);

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: buildSystemPrompt(locale) },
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
  if (text) return text;
  return locale === 'ar'
    ? 'عذرًا — هل تودين إخباري بالمناسبة أو المادة المفضلة لديكِ لأرشدكِ بدقة؟'
    : 'Forgive me — may I ask which occasion or material you have in mind, so I can guide you precisely?';
}
