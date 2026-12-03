import { describe, it, expect } from 'vitest';
import {
  PRODUCTS,
  CATEGORIES,
  CATEGORY_LABELS,
  MAX_PRODUCT_PRICE,
  MIN_PRODUCT_PRICE,
  getProductById,
  getLocalizedProduct,
} from './products';

describe('products', () => {
  it('has 8 products with required fields and localized content', () => {
    expect(PRODUCTS).toHaveLength(8);
    for (const p of PRODUCTS) {
      expect(p.id).toBeTruthy();
      expect(p.sku).toMatch(/^MP-/);
      expect(p.price).toBeGreaterThan(0);
      expect(typeof p.stock).toBe('number');
      expect(p.image).toContain('http');
      expect(p.images.length).toBeGreaterThan(0);

      for (const locale of ['en', 'ar'] as const) {
        const t = p.localized[locale];
        expect(t.name).toBeTruthy();
        expect(t.description).toBeTruthy();
        expect(t.materials).toBeTruthy();
        expect(t.care).toBeTruthy();
      }
    }
  });

  it('categories include All and Maison chapters', () => {
    expect(CATEGORIES).toContain('All');
    expect(CATEGORIES).toEqual(['All', 'Jewelry', 'Leather', 'Horology', 'Eyewear']);
  });

  it('category labels cover all product categories in en and ar', () => {
    for (const category of ['Jewelry', 'Leather', 'Horology', 'Eyewear'] as const) {
      expect(CATEGORY_LABELS[category].en).toBeTruthy();
      expect(CATEGORY_LABELS[category].ar).toBeTruthy();
    }
  });

  it('price bounds correct', () => {
    expect(MIN_PRODUCT_PRICE).toBeLessThan(MAX_PRODUCT_PRICE);
    expect(MIN_PRODUCT_PRICE).toBe(420);
    expect(MAX_PRODUCT_PRICE).toBe(4800);
  });

  it('getProductById works', () => {
    expect(getProductById('p1')?.localized.en.name).toBe('Éclat Diamond Pendant');
    expect(getProductById('p1')?.sku).toBe('MP-JWL-001');
    expect(getProductById('not-exist')).toBeUndefined();
  });

  it('getLocalizedProduct returns merged localized fields', () => {
    const product = getProductById('p1');
    expect(product).toBeDefined();
    const localized = getLocalizedProduct(product!, 'ar');
    expect(localized.name).toBe(product!.localized.ar.name);
    expect(localized.description).toBe(product!.localized.ar.description);
    expect(localized.sku).toBe(product!.sku);
  });

  it('no duplicate ids or skus', () => {
    const ids = PRODUCTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const skus = PRODUCTS.map((p) => p.sku);
    expect(new Set(skus).size).toBe(skus.length);
  });
});
