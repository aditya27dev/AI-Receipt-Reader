import { describe, it, expect } from 'vitest';
import { cn, receiptCategory } from '../utils';

describe('cn', () => {
    it('joins class names', () => {
        expect(cn('a', 'b')).toBe('a b');
    });

    it('handles conditional classes', () => {
        expect(cn('base', false && 'omit', 'keep')).toBe('base keep');
    });

    it('merges conflicting Tailwind classes (last wins)', () => {
        const result = cn('p-2', 'p-4');
        expect(result).toBe('p-4');
    });

    it('merges conflicting text colors', () => {
        const result = cn('text-red-500', 'text-blue-500');
        expect(result).toBe('text-blue-500');
    });

    it('handles undefined and null gracefully', () => {
        expect(cn('a', undefined, null, 'b')).toBe('a b');
    });

    it('handles empty input', () => {
        expect(cn()).toBe('');
    });

    it('handles object syntax', () => {
        expect(cn({ 'text-white': true, 'text-black': false })).toBe('text-white');
    });
});

const item = (category: string, totalPrice: number) => ({
    name: 'x', quantity: 1, unitPrice: totalPrice, totalPrice, category,
}) as never;

describe('receiptCategory', () => {
    it('returns the category with the highest total spend', () => {
        expect(receiptCategory({ items: [item('groceries', 5), item('dining', 3), item('dining', 4)] })).toBe('dining');
    });

    it('normalises case', () => {
        expect(receiptCategory({ items: [item('Healthcare', 10)] })).toBe('healthcare');
    });

    it('falls back to "other" when there are no items', () => {
        expect(receiptCategory({ items: [] })).toBe('other');
    });
});
