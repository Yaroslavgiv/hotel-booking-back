import { normalizeRequestId } from '../../http/requestContext';

describe('normalizeRequestId', () => {
  it('preserves a valid caller request ID', () => {
    expect(normalizeRequestId('mobile-42:retry-1')).toBe('mobile-42:retry-1');
  });

  it.each(['', 'contains spaces', '<script>', 'a'.repeat(129)])(
    'replaces unsafe request ID %p',
    (value) => {
      const requestId = normalizeRequestId(value);

      expect(requestId).not.toBe(value);
      expect(requestId).toMatch(/^[0-9a-f-]{36}$/);
    }
  );
});
