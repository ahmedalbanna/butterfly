import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { CartItemSchema } from '@/lib/cart-schema';
import { CartProvider, useCart } from './cart-context';

describe('CartItemSchema', () => {
  it('validates correct item', () => {
    const result = CartItemSchema.safeParse({ id: 'p1', name: 'Ring', price: 100, image: 'http://img', quantity: 1 });
    expect(result.success).toBe(true);
  });
  it('accepts optional sku and remains backward compatible', () => {
    const withSku = CartItemSchema.safeParse({ id: 'p1', name: 'Ring', price: 100, image: 'http://img', quantity: 1, sku: 'MP-JWL-001' });
    expect(withSku.success).toBe(true);
    const withoutSku = CartItemSchema.safeParse({ id: 'p1', name: 'Ring', price: 100, image: 'http://img', quantity: 1 });
    expect(withoutSku.success).toBe(true);
  });
  it('rejects invalid quantity', () => {
    const result = CartItemSchema.safeParse({ id: 'p1', name: 'Ring', price: 100, image: 'http://img', quantity: 0 });
    expect(result.success).toBe(false);
  });
  it('rejects negative price', () => {
    const result = CartItemSchema.safeParse({ id: 'p1', name: 'Ring', price: -1, image: 'http://img', quantity: 1 });
    expect(result.success).toBe(false);
  });
});

describe('CartProvider stock caps', () => {
  beforeEach(() => localStorage.clear());

  it('caps addToCart at catalog stock', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }: { children: React.ReactNode }) => React.createElement(CartProvider, null, children),
    });
    act(() => {
      for (let i = 0; i < 20; i++) {
        result.current.addToCart({ id: 'p6', name: 'Heirloom Moonphase 36mm', price: 4800, image: 'http://img', sku: 'MP-HRL-011' });
      }
    });
    expect(result.current.cart[0]?.quantity).toBe(2); // p6 stock is 2
  });

  it('clamps updateQuantity to catalog stock', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }: { children: React.ReactNode }) => React.createElement(CartProvider, null, children),
    });
    act(() => {
      result.current.addToCart({ id: 'p6', name: 'Heirloom Moonphase 36mm', price: 4800, image: 'http://img', sku: 'MP-HRL-011' });
    });
    act(() => {
      result.current.updateQuantity('p6', 99);
    });
    expect(result.current.cart[0]?.quantity).toBe(2);
  });
});
