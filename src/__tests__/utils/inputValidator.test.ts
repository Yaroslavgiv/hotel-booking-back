import {
  normalizeGuestEmail,
  normalizeGuestName,
  parseDate,
  parsePositiveId,
} from '../../utils/inputValidator';
import { ValidationError } from '../../utils/errors';

describe('inputValidator', () => {
  describe('parsePositiveId', () => {
    it('parses a positive integer ID', () => {
      expect(parsePositiveId('42', 'roomId')).toBe(42);
    });

    it.each(['', '0', '-1', '1abc', '1.5', '9007199254740992'])(
      'rejects invalid ID %p',
      (value) => {
        expect(() => parsePositiveId(value, 'roomId')).toThrow(ValidationError);
      }
    );
  });

  describe('parseDate', () => {
    it('parses an ISO date', () => {
      expect(parseDate('2030-01-10', 'checkIn')).toEqual(new Date('2030-01-10'));
    });

    it('rejects an invalid date', () => {
      expect(() => parseDate('not-a-date', 'checkIn')).toThrow(ValidationError);
    });
  });

  describe('guest data normalization', () => {
    it('normalizes whitespace in a guest name', () => {
      expect(normalizeGuestName('  Иван   Иванов  ')).toBe('Иван Иванов');
    });

    it('normalizes a guest email', () => {
      expect(normalizeGuestEmail('  IVAN@Example.COM ')).toBe('ivan@example.com');
    });

    it.each(['', 'a'])('rejects invalid guest name %p', (value) => {
      expect(() => normalizeGuestName(value)).toThrow(ValidationError);
    });

    it.each(['', 'invalid-email', '@example.com'])(
      'rejects invalid guest email %p',
      (value) => {
        expect(() => normalizeGuestEmail(value)).toThrow(ValidationError);
      }
    );
  });
});
